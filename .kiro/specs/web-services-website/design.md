# Design: Web Services Business Website (Angular)

## Overview

An Angular 21 single-page app backed by a small Node API. Content and prices come from the API, visitors can compute a live price estimate, and quote requests are stored on the server. The site is responsive and data-driven, not a static page.

## Architecture

```
Browser (Angular SPA)  <--HTTP/JSON-->  Node API (server/server.mjs)  -->  content.json, data/quotes.json
```

- **Frontend:** standalone components, signals for state, reactive forms, `HttpClient` with fetch. No zone.js, no router (single page with anchor sections).
- **Backend:** Node's built-in `http` module, no dependencies. It also serves the built Angular files with an SPA fallback, so one process hosts everything.
- **Dev:** `ng serve` proxies `/api` to the API on port 3000 (`proxy.conf.json`).

## API

| Endpoint | Purpose |
|---|---|
| `GET /api/content` | Brand, services, packages, estimator rules, process, projects, FAQ |
| `POST /api/quotes` | Validate and store a quote request. Returns 201, 422 with field errors, or 429 |
| `GET /api/quotes` | List stored requests. Requires `Authorization: Bearer ADMIN_TOKEN`; disabled if the variable is unset |

Quote validation (server side, authoritative): name 1-100 chars, valid email, plan must be a known package or `Not sure yet`/`Custom`, message 10-3000 chars. Extra protections: 20 KB body limit, 5 requests per IP per hour, hidden honeypot field, serialised file writes, constant-time token comparison, path traversal check for static files, security headers.

## Frontend structure

| Component | Behavior |
|---|---|
| `App` | Loads content on init; shows loading, error-with-retry, or the page |
| `SiteService` | `content`, `selectedPlan`, `selectedEstimate` signals; `load()`, `choosePlan()`, `submitQuote()` |
| `Header` | Sticky nav, mobile menu toggled by a signal |
| `Hero`, `Services`, `Process`, `FaqSection`, `Footer` | Render API content |
| `Pricing` | Package cards; a button preselects the plan and scrolls to the form |
| `Estimator` | Type, page count slider, extras and rush toggle. Total is a `computed` signal using rules from the API. "Request this quote" sends the estimate to the form |
| `Projects` | Tag filter chips; visible list is a `computed` signal |
| `Contact` | Reactive form with client validation, server error mapping, sending/sent/error states, honeypot |

## Responsiveness

CSS Grid `auto-fit` card layouts, fluid type via `clamp()`, and a 760px breakpoint that collapses the nav into a menu. The page works from 320px upward.

## Decisions

| Decision | Alternative | Reason |
|---|---|---|
| Dependency-free Node API | Express, NestJS, serverless | Nothing to install or patch for three endpoints. Revisit if auth, a database or email sending grows. |
| JSON files for storage | SQLite/Postgres | Fits low volume of quote requests. Move to a database if volume or querying needs grow. |
| Content in `content.json` | Hard-coded in components, headless CMS | Owner edits prices and text without rebuilding the frontend. |
| No SSR | Angular SSR | Content loads client-side, so crawlers that skip JavaScript see little. Add SSR or prerendering if SEO becomes important. |

## Security and privacy

Server-side validation of all input, no HTML injection (Angular escapes bindings), no cookies or trackers. Quote data contains personal data (name, email), so restrict file access and set a strong `ADMIN_TOKEN`.

## Testing approach

API: scripted requests for valid, invalid, bot, oversized, rate-limited and unauthorized cases (done). Frontend: build, then manual checks at 320, 768 and 1280px, keyboard-only use, and a Lighthouse run.
