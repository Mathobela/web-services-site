// Zero-dependency API + static file server.
//
// Portfolio site
//   GET  /api/content                    site content (content.json)
//   POST /api/quotes                     store a quote request
//   GET  /api/quotes                     list quote requests (needs ADMIN_TOKEN)
// Circular Green client site
//   GET  /api/circular-green/content     site content (clients/circular-green.json)
//   POST /api/circular-green/requests    store a collection or contact request
//   GET  /api/circular-green/requests    list requests (needs ADMIN_TOKEN)
//
// Static files
//   /work/circular-green/*   dist/circular-green/browser (SPA fallback to its index.html)
//   everything else          dist/web-services/browser   (SPA fallback to its index.html)
import http from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID, timingSafeEqual } from 'node:crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT ?? 3000);
const ADMIN_TOKEN = process.env.ADMIN_TOKEN ?? '';
const DATA_DIR = process.env.DATA_DIR ?? path.join(__dirname, 'data');
const DIST = path.join(__dirname, '..', 'dist');

const CONTENT_FILE = path.join(__dirname, 'content.json');
const CG_CONTENT_FILE = path.join(__dirname, 'clients', 'circular-green.json');
const QUOTES_FILE = path.join(DATA_DIR, 'quotes.json');
const CG_REQUESTS_FILE = path.join(DATA_DIR, 'circular-green-requests.json');

const MAIN_STATIC = process.env.STATIC_DIR ?? path.join(DIST, 'web-services', 'browser');
const CG_PREFIX = '/work/circular-green';
const CG_STATIC = path.join(DIST, 'circular-green', 'browser');

const MAX_BODY = 20 * 1024;
const RATE_LIMIT = 5; // form submissions per IP per hour, per form
const RATE_WINDOW_MS = 60 * 60 * 1000;
const hits = new Map();

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.woff2': 'font/woff2',
};

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
};

// ---------- helpers ----------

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

async function readJsonBody(req, res) {
  try { return JSON.parse(await readBody(req)); } catch (e) {
    sendJson(res, e.status ?? 400, { error: e.status === 413 ? 'Payload too large.' : 'Invalid JSON.' });
    return undefined;
  }
}

function rateLimited(key) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) { hits.set(key, recent); return true; }
  recent.push(now);
  hits.set(key, recent);
  return false;
}

function isAdmin(req) {
  const given = Buffer.from((req.headers.authorization ?? '').replace(/^Bearer\s+/i, ''));
  const expected = Buffer.from(ADMIN_TOKEN);
  return ADMIN_TOKEN !== '' && given.length === expected.length && timingSafeEqual(given, expected);
}

const readJson = async (file, fallback) => {
  try { return JSON.parse(await readFile(file, 'utf8')); } catch { return fallback; }
};

// Serialise writes so concurrent requests don't lose data.
let writeQueue = Promise.resolve();
function appendRecord(file, record) {
  writeQueue = writeQueue.then(async () => {
    await mkdir(DATA_DIR, { recursive: true });
    const list = await readJson(file, []);
    list.push(record);
    await writeFile(file, JSON.stringify(list, null, 2));
  });
  return writeQueue;
}

const str = (v) => (typeof v === 'string' ? v.trim() : '');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isHoneypotHit = (input) => typeof input?.website === 'string' && input.website !== '';

// ---------- validation ----------

export function validateQuote(input, allowedPlans) {
  const errors = {};
  const name = str(input?.name);
  const email = str(input?.email);
  const plan = str(input?.plan);
  const message = str(input?.message);
  if (name.length < 1 || name.length > 100) errors.name = 'Name is required (max 100 characters).';
  if (email.length > 200 || !EMAIL_RE.test(email)) errors.email = 'A valid email is required.';
  if (!allowedPlans.includes(plan)) errors.plan = 'Choose one of the listed packages.';
  if (message.length < 10 || message.length > 3000) errors.message = 'Message must be 10 to 3000 characters.';
  const estimate = Number(input?.estimate);
  const cleanEstimate = Number.isFinite(estimate) && estimate >= 0 && estimate < 1_000_000 ? Math.round(estimate) : null;
  return { errors, value: { name, email, plan, message, estimate: cleanEstimate } };
}

export function validateCgRequest(input, materialIds) {
  const errors = {};
  const type = str(input?.type);
  const name = str(input?.name);
  const email = str(input?.email);
  const phone = str(input?.phone);
  const company = str(input?.company);
  const area = str(input?.area);
  const message = str(input?.message);

  if (!['collection', 'contact'].includes(type)) errors.type = 'Unknown request type.';
  if (name.length < 1 || name.length > 100) errors.name = 'Name is required (max 100 characters).';
  if (email.length > 200 || !EMAIL_RE.test(email)) errors.email = 'A valid email is required.';
  if (phone.length > 30 || (phone && !/^[+\d][\d\s()-]{5,}$/.test(phone))) errors.phone = 'Enter a valid phone number.';
  if (company.length > 150) errors.company = 'Company name is too long.';
  if (area.length > 200) errors.area = 'Address or area is too long.';
  if (message.length > 3000) errors.message = 'Message is too long (max 3000 characters).';

  const value = { type, name, email, phone, company, area, message };

  if (type === 'contact' && message.length < 5) errors.message = 'Please write a short message.';

  if (type === 'collection') {
    const materials = Array.isArray(input?.materials) ? [...new Set(input.materials.map(str))] : [];
    if (materials.length === 0 || materials.length > 20 || !materials.every((m) => materialIds.includes(m))) {
      errors.materials = 'Choose at least one material from the list.';
    }
    const service = str(input?.service);
    if (!['collection', 'delivery'].includes(service)) errors.service = 'Choose collection or drop-off.';
    const condition = str(input?.condition);
    if (!['loose', 'baled', 'not-sure'].includes(condition)) errors.condition = 'Choose how the material is packed.';
    const quantity = Number(input?.quantity);
    if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 1_000_000) errors.quantity = 'Enter an estimated quantity.';
    const unit = str(input?.unit);
    if (!['kg', 'tons'].includes(unit)) errors.unit = 'Choose kg or tons.';
    const preferredDate = str(input?.preferredDate);
    if (preferredDate && !/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) errors.preferredDate = 'Use a valid date.';
    if (service === 'collection' && area.length < 3) errors.area = 'Enter the collection address or area.';
    Object.assign(value, { materials, service, condition, quantity, unit, preferredDate: preferredDate || null });
  }

  return { errors, value };
}

// ---------- API ----------

async function handleApi(req, res, url) {
  const ip = req.socket.remoteAddress ?? 'unknown';

  if (url.pathname === '/api/content' && req.method === 'GET') {
    return sendJson(res, 200, await readJson(CONTENT_FILE, {}));
  }

  if (url.pathname === '/api/quotes' && req.method === 'POST') {
    if (rateLimited(`quotes:${ip}`)) return sendJson(res, 429, { error: 'Too many requests. Please try again later.' });
    const input = await readJsonBody(req, res);
    if (input === undefined) return;
    if (isHoneypotHit(input)) return sendJson(res, 201, { ok: true }); // pretend success to bots
    const content = await readJson(CONTENT_FILE, { packages: [] });
    const allowedPlans = ['Not sure yet', 'Custom', ...content.packages.map((p) => p.name)];
    const { errors, value } = validateQuote(input, allowedPlans);
    if (Object.keys(errors).length) return sendJson(res, 422, { error: 'Validation failed.', errors });
    const record = { id: randomUUID(), receivedAt: new Date().toISOString(), ...value };
    await appendRecord(QUOTES_FILE, record);
    return sendJson(res, 201, { ok: true, id: record.id });
  }

  if (url.pathname === '/api/quotes' && req.method === 'GET') {
    if (!isAdmin(req)) return sendJson(res, 401, { error: 'Unauthorized.' });
    return sendJson(res, 200, await readJson(QUOTES_FILE, []));
  }

  if (url.pathname === '/api/circular-green/content' && req.method === 'GET') {
    return sendJson(res, 200, await readJson(CG_CONTENT_FILE, {}));
  }

  if (url.pathname === '/api/circular-green/requests' && req.method === 'POST') {
    if (rateLimited(`cg:${ip}`)) return sendJson(res, 429, { error: 'Too many requests. Please try again later.' });
    const input = await readJsonBody(req, res);
    if (input === undefined) return;
    if (isHoneypotHit(input)) return sendJson(res, 201, { ok: true });
    const content = await readJson(CG_CONTENT_FILE, { materials: [] });
    const { errors, value } = validateCgRequest(input, content.materials.map((m) => m.id));
    if (Object.keys(errors).length) return sendJson(res, 422, { error: 'Validation failed.', errors });
    const record = { id: randomUUID(), receivedAt: new Date().toISOString(), ...value };
    await appendRecord(CG_REQUESTS_FILE, record);
    return sendJson(res, 201, { ok: true, id: record.id });
  }

  if (url.pathname === '/api/circular-green/requests' && req.method === 'GET') {
    if (!isAdmin(req)) return sendJson(res, 401, { error: 'Unauthorized.' });
    return sendJson(res, 200, await readJson(CG_REQUESTS_FILE, []));
  }

  return sendJson(res, 404, { error: 'Not found.' });
}

// ---------- static files ----------

async function serveFrom(root, relPath, req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed');
  let rel;
  try { rel = decodeURIComponent(relPath); } catch { return send(res, 400, 'Bad request'); }
  let file = path.normalize(path.join(root, rel));
  if (file !== root && !file.startsWith(root + path.sep)) return send(res, 403, 'Forbidden');
  const isFile = existsSync(file) && statSync(file).isFile();
  if (!isFile) {
    // Missing asset files are real 404s; anything else is an app route.
    if (path.extname(file)) return send(res, 404, 'Not found');
    file = path.join(root, 'index.html');
  }
  try {
    const data = await readFile(file);
    const ext = path.extname(file).toLowerCase();
    const cache = ext === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable';
    send(res, 200, req.method === 'HEAD' ? undefined : data, { 'Content-Type': MIME[ext] ?? 'application/octet-stream', 'Cache-Control': cache });
  } catch {
    send(res, 404, 'Not found. Build the Angular apps first: npm run build');
  }
}

async function handleStatic(req, res, url) {
  if (url.pathname === CG_PREFIX) return send(res, 301, undefined, { Location: `${CG_PREFIX}/` });
  if (url.pathname.startsWith(`${CG_PREFIX}/`)) {
    return serveFrom(CG_STATIC, url.pathname.slice(CG_PREFIX.length), req, res);
  }
  return serveFrom(MAIN_STATIC, url.pathname, req, res);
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
