# Web services site (Angular)

Live site: https://div-eloper.mpmacademiccentre.co.za

Angular 21 frontend (standalone components, signals, reactive forms) plus a small dependency-free Node API.

```
server/server.mjs     API and static file server (GET /api/content, POST /api/quotes, GET /api/quotes)
server/content.json   all editable content: brand, services, packages, estimator prices, projects, FAQ
src/app/              Angular app (one component per page section in sections/)
```

## Run in development (two terminals)

```bash
npm install
npm run api      # API on http://localhost:3000
npm run dev      # Angular dev server on http://localhost:4200, proxies /api to :3000
```

## Run in production

```bash
npm install
ADMIN_TOKEN=choose-a-long-secret npm run serve:prod   # builds, then serves app + API on :3000
```

Environment variables: `PORT` (default 3000), `ADMIN_TOKEN` (enables reading quotes), `DATA_DIR` (where `quotes.json` is stored).

## Reading quote requests

```bash
curl -H "Authorization: Bearer $ADMIN_TOKEN" http://localhost:3000/api/quotes
```

## Customising

Edit `server/content.json` (no rebuild needed, restart not needed either; it is read on each request). Change the brand name in `src/index.html` for the static page title.

## Deploying on a host that builds from `main` (e.g. CyberCircuit)

| Setting | Value |
|---|---|
| Application path | `web-services-site` |
| Build command | `npm ci --include=dev && npm run build` |
| Startup command | `node server.js` (or `npm start`) |
| Output directory | `dist/web-services/browser` |

Requires Node 20.19+ or 22.12+ for the build. `--include=dev` is needed because the Angular build tools are dev dependencies.
