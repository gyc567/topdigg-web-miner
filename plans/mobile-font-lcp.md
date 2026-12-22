# Plan: Measure and reduce mobile homepage font contention

## Context
Production Lighthouse previously simulated ~5 s LCP while observing ~273 ms. Validate the real loading path before choosing an intervention.

## Goals
- [x] Reduce cold mobile font requests without trading away LCP, CLS, branding or language coverage.
- [x] Leave checkout and gates untouched.

## Tasks
- [x] Record production Chrome traces and measure main under controlled throttling.
- [x] Isolate and test the smallest beneficial change.
- [x] Repeat cold traces, inspect desktop/mobile and five locales, test and build.

## Verification
Compare median timings, font bytes, LCP element and layout shifts in the same setup. Retain tests and record results before removing this plan.

Production (3 cold, 150 ms latency / 1.6 Mbps / CPU ×4): median FCP 1872 ms, LCP 3440 ms, CLS 0, 15 fonts / 644761 transfer bytes. Local baseline probes 3188 and 3280 ms LCP, same font set.

Isolated markup pilot: extra Google Fonts `text=` stylesheet reduced requests to 2 fonts and LCP to 2336 / 2292 ms. Implemented via route-scoped Helmet. Added tests for five locales, teardown, special characters and empty products.

Final cold mobile comparison (5 runs each, HTTP/2 + Brotli, Chrome 157): LCP 3300 → 2288 ms, FCP 1880 → 1820 ms, CLS 0 → 0.00025 (small font swap), 15 → 2 fonts, 644679 → 63286 bytes. TopDigg hero LCP area unchanged. Desktop and mobile font/layout comparisons passed across all 5 languages, plus switch, navigation and simulated stylesheet failure.

Desktop (9 runs per build) median LCP 440 → 408 ms, CLS 0.00092 → 0.00073, font requests 16 → 3. Desktop timing varied substantially; no desktop speedup claim.

306/306 passed, 0 failed, including 6 new tests. Index.tsx line/branch coverage 100%/100%. Targeted ESLint clean. Production build succeeded: 460 prerenders, 0 failures. Additional app typecheck reports 58 errors, identical to main's diagnostics.
