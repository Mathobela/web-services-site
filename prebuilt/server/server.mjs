// Zero-dependency API + static file server.
//   GET  /api/content   site content (from content.json)
//   POST /api/quotes    store a quote request
//   GET  /api/quotes    list quote requests (needs ADMIN_TOKEN)
// Any other path serves the built Angular app from dist/web-services/browser.
import http from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID, timingSafeEqual } from 'node:crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT ?? 3000);
const ADMIN_TOKEN = process.env.ADMIN_TOKEN ?? '';
const DATA_DIR = process.env.DATA_DIR ?? path.join(__dirname, 'data');
const QUOTES_FILE = path.join(DATA_DIR, 'quotes.json');
const CONTENT_FILE = path.join(__dirname, 'content.json');
const STATIC_DIR = process.env.STATIC_DIR ?? path.join(__dirname, '..', 'dist', 'web-services', 'browser');

const MAX_BODY = 20 * 1024;
const RATE_LIMIT = 5; // quote requests per IP per hour
const RATE_WINDOW_MS = 60 * 60 * 1000;
const hits = new Map();

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.woff2': 'font/woff2',
};

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, { ...SECURITY_HEADERS, ...headers });
  res.end(body);
}

function sendJson(res, status, data) {
  send(res, status, JSON.stringify(data), { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) { reject(Object.assign(new Error('Payload too large'), { status: 413 })); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) { hits.set(ip, recent); return true; }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

async function loadContent() {
  return JSON.parse(await readFile(CONTENT_FILE, 'utf8'));
}

async function loadQuotes() {
  try { return JSON.parse(await readFile(QUOTES_FILE, 'utf8')); } catch { return []; }
}

// Serialise writes so concurrent requests don't lose data.
let writeQueue = Promise.resolve();
function appendQuote(quote) {
  writeQueue = writeQueue.then(async () => {
    await mkdir(DATA_DIR, { recursive: true });
    const quotes = await loadQuotes();
    quotes.push(quote);
    await writeFile(QUOTES_FILE, JSON.stringify(quotes, null, 2));
  });
  return writeQueue;
}

export function validateQuote(input, allowedPlans) {
  const errors = {};
  const str = (v) => (typeof v === 'string' ? v.trim() : '');
  const name = str(input?.name);
  const email = str(input?.email);
  const plan = str(input?.plan);
  const message = str(input?.message);
  if (name.length < 1 || name.length > 100) errors.name = 'Name is required (max 100 characters).';
  if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'A valid email is required.';
  if (!allowedPlans.includes(plan)) errors.plan = 'Choose one of the listed packages.';
  if (message.length < 10 || message.length > 3000) errors.message = 'Message must be 10 to 3000 characters.';
  const estimate = Number(input?.estimate);
  const cleanEstimate = Number.isFinite(estimate) && estimate >= 0 && estimate < 1_000_000 ? Math.round(estimate) : null;
  return { errors, value: { name, email, plan, message, estimate: cleanEstimate } };
}

async function handleApi(req, res, url) {
  if (url.pathname === '/api/content' && req.method === 'GET') {
    return sendJson(res, 200, await loadContent());
  }

  if (url.pathname === '/api/quotes' && req.method === 'POST') {
    const ip = req.socket.remoteAddress ?? 'unknown';
    if (rateLimited(ip)) return sendJson(res, 429, { error: 'Too many requests. Please try again later.' });
    let input;
    try { input = JSON.parse(await readBody(req)); } catch (e) {
      return sendJson(res, e.status ?? 400, { error: e.status === 413 ? 'Payload too large.' : 'Invalid JSON.' });
    }
    // Honeypot: real users never fill this hidden field. Pretend success to bots.
    if (typeof input?.website === 'string' && input.website !== '') return sendJson(res, 201, { ok: true });
    const content = await loadContent();
    const allowedPlans = ['Not sure yet', 'Custom', ...content.packages.map((p) => p.name)];
    const { errors, value } = validateQuote(input, allowedPlans);
    if (Object.keys(errors).length) return sendJson(res, 422, { error: 'Validation failed.', errors });
    const quote = { id: randomUUID(), receivedAt: new Date().toISOString(), ...value };
    await appendQuote(quote);
    return sendJson(res, 201, { ok: true, id: quote.id });
  }

  if (url.pathname === '/api/quotes' && req.method === 'GET') {
    const given = Buffer.from((req.headers.authorization ?? '').replace(/^Bearer\s+/i, ''));
    const expected = Buffer.from(ADMIN_TOKEN);
    const ok = ADMIN_TOKEN !== '' && given.length === expected.length && timingSafeEqual(given, expected);
    if (!ok) return sendJson(res, 401, { error: 'Unauthorized.' });
    return sendJson(res, 200, await loadQuotes());
  }

  return sendJson(res, 404, { error: 'Not found.' });
}

async function handleStatic(req, res, url) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed');
  let rel;
  try { rel = decodeURIComponent(url.pathname); } catch { return send(res, 400, 'Bad request'); }
  let file = path.normalize(path.join(STATIC_DIR, rel));
  if (!file.startsWith(STATIC_DIR)) return send(res, 403, 'Forbidden');
  if (!existsSync(file) || !path.extname(file)) file = path.join(STATIC_DIR, 'index.html'); // SPA fallback
  try {
    const data = await readFile(file);
    const ext = path.extname(file).toLowerCase();
    // Only Angular's content-hashed build files (e.g. main-7HOLQXS4.js) can be cached forever.
    // robots.txt, sitemap.xml, images and other public files keep their names, so cache them briefly.
    const hashed = /-[A-Za-z0-9]{8,}\.(js|css|woff2?)$/.test(path.basename(file));
    const cache = ext === '.html' ? 'no-cache' : hashed ? 'public, max-age=31536000, immutable' : 'public, max-age=3600';
    send(res, 200, req.method === 'HEAD' ? undefined : data, { 'Content-Type': MIME[ext] ?? 'application/octet-stream', 'Cache-Control': cache });
  } catch {
    send(res, 404, 'Not found. Build the Angular app first: npm run build');
  }
}

export const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', 'http://localhost');
    if (url.pathname.startsWith('/api/')) return await handleApi(req, res, url);
    return await handleStatic(req, res, url);
  } catch (err) {
    console.error(err);
    if (!res.headersSent) sendJson(res, 500, { error: 'Server error.' });
  }
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  server.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
}
