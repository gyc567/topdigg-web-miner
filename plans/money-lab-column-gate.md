# Plan: Gate the whole Money Lab column

## Context
Anonymous visitors can still open `/money-lab` and see the 11-card catalog. Eric decided the whole column requires membership. Article bodies are already locked; the list, prerendered list HTML, and public meta JSON/JS still leak titles and summaries.

## Goals
- [ ] `/money-lab` shows a column teaser unless the visitor has an active subscription or a valid invite 7-day grant
- [ ] Per-article unlock still opens only that slug's body; the list stays the teaser
- [ ] Detail URLs may show that slug's title, summary, and cover; bodies stay locked
- [ ] Catalog titles leave prerendered `/money-lab` HTML and public list JS
- [ ] Nav, sitemap, `llms.txt`, AI Daily, branding, and checkout heading stay unchanged

## Tasks
- [ ] Add `checkMoneyLabColumnAccess` (subscription or invite only) and tests
- [ ] Add gated `GET /api/content/money-lab` list API; keep slug body API
- [ ] Stop importing the full catalog into the public client; load one slug teaser on detail pages
- [ ] Render list teaser vs entitled catalog; prerender `/money-lab` as the teaser
- [ ] Add locale copy, unit/API tests, leak-search `dist/`, browser-check preview

## Verification
- `npm test` and `npm run build` pass
- Built `/money-lab` HTML/JS do not contain the 11 catalog titles
- Preview browser: anonymous `/money-lab` teaser, detail teaser with locked body, AI Daily list still public, checkout heading `Dodo Payments Checkout Test`
- No real payments
