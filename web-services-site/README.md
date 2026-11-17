# Web services site (Angular)

Two Angular 21 apps (standalone components, signals, reactive forms) served by one small dependency-free Node server.

| App | URL | Source | Content |
|---|---|---|---|
| Portfolio and services site | `/` | `src/` | `server/content.json` |
| Circular Green (client site) | `/work/circular-green/` | `projects/circular-green/` | `server/clients/circular-green.json` |

## API

| Endpoint | Purpose |
|---|---|
| `GET /api/content` | Portfolio content |
| `POST /api/quotes` | Quote request from the portfolio site |
| `GET /api/quotes` | List quote requests (needs `ADMIN_TOKEN`) |
| `GET /api/circular-green/content` | Circular Green content |
| `POST /api/circular-green/requests` | Collection or contact request |
| `GET /api/circular-green/requests` | List Circular Green requests (needs `ADMIN_TOKEN`) |

## Run in development

```bash
npm install
npm run api        # API on http://localhost:3000
npm start          # portfolio on http://localhost:4200
npm run start:cg   # Circular Green on http://localhost:4201/work/circular-green/
```

## Run in production

```bash
npm install
ADMIN_TOKEN=choose-a-long-secret npm run serve:prod   # builds both apps, serves everything on :3000
```

Environment variables: `PORT` (default 3000), `ADMIN_TOKEN` (enables reading requests), `DATA_DIR` (where request JSON files are stored).

## Reading requests

```bash
curl -H "Authorization: Bearer $ADMIN_TOKEN" https://<host>/api/quotes
curl -H "Authorization: Bearer $ADMIN_TOKEN" https://<host>/api/circular-green/requests
```

## Editing content

Edit the JSON files in `server/`. They are read on every request, so no rebuild is needed.

Circular Green placeholders to replace in `server/clients/circular-green.json`: phone, WhatsApp, email, address, hours and service areas. The materials, products and services were inferred from the client's internal app and must be confirmed with the client.
