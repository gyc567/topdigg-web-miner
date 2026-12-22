# Plan: Measure and reduce mobile homepage font contention

## Context
Production Lighthouse previously simulated ~5 s LCP while observing ~273 ms. Validate the real loading path before choosing an intervention.

## Goals
- [ ] Reduce cold mobile font requests without trading away LCP, CLS, branding or language coverage.
- [ ] Leave checkout and gates untouched.

## Tasks
- [x] Record production Chrome traces and measure main under controlled throttling.
- [x] Isolate and test the smallest beneficial change.
- [ ] Repeat cold traces, inspect desktop/mobile and five locales, test and build.

## Verification
Compare median timings, font bytes, LCP element and layout shifts in the same setup. Retain tests and record results before removing this plan.

Production (3 cold, 150 ms latency / 1.6 Mbps / CPU ×4): median FCP 1872 ms, LCP 3440 ms, CLS 0, 15 fonts / 644761 transfer bytes. Local baseline probes 3188 and 3280 ms LCP, same font set.

Isolated markup pilot: extra Google Fonts `text=` stylesheet reduced requests to 2 fonts and LCP to 2336 / 2292 ms. Implemented via route-scoped Helmet. Added tests for five locales, teardown, special characters and empty products.
