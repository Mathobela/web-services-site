# Implementation Plan

- [x] 1. Static prototype in `website/` (superseded by the Angular app)

- [x] 2. Backend API (`web-services-site/server/`)
  - [x] 2.1 `GET /api/content` from `content.json` _(Req 1, 2, 3, 6.1)_
  - [x] 2.2 `POST /api/quotes` with validation, honeypot, rate limit, body limit _(Req 4)_
  - [x] 2.3 `GET /api/quotes` behind `ADMIN_TOKEN`
  - [x] 2.4 Static serving with SPA fallback
  - [x] 2.5 Verified with scripted requests

- [x] 3. Angular project files written (config, tsconfig, proxy, `package.json`)
- [x] 4. Angular app code
  - [x] 4.1 `SiteService`, models, app shell with loading and error states
  - [x] 4.2 Header, Hero, Services, Pricing, Process, FAQ, Footer
  - [x] 4.3 Live price Estimator
  - [x] 4.4 Filterable Projects
  - [x] 4.5 Contact form wired to the API
  - [x] 4.6 Responsive styles

- [ ] 5. First build (needs network access to npm)
  - [ ] 5.1 `npm install`
  - [ ] 5.2 `npm run build`; fix any compile or template type errors
  - [ ] 5.3 Run `npm run api` and `npm start`; click through every section

- [ ] 6. Replace placeholder content in `server/content.json`: brand, email, prices, projects, FAQ
  - Also update `<title>` and meta description in `src/index.html`

- [ ] 7. Quality pass: responsive check at 320/768/1280px, keyboard and screen reader check, Lighthouse

- [ ] 8. Email notification when a quote arrives (SMTP or a transactional email service)

- [ ] 9. SEO: add SSR or prerendering, Open Graph tags, sitemap

- [ ] 10. Deploy to a host that runs Node (Render, Railway, Fly.io, a VPS); set `ADMIN_TOKEN` and a persistent `DATA_DIR`; add a custom domain with HTTPS

- [x] 12. Circular Green listed in the portfolio
  - [x] 12.1 Work card with Completed status, preview image, description and highlights
  - [x] 12.2 Card links out to the separately hosted site (`https://circular-green-website.onrender.com`)
  - [ ] 12.3 Confirm the real Render URL after the Circular Green site is deployed and update `server/content.json`
  - [ ] 12.4 Replace the drawn SVG preview with a real screenshot
  - The Circular Green site itself is a separate project and repo (`circular-green-website`).

- [ ] 11. Optional: unit tests for the estimator and form, testimonials, blog, admin page for quotes
