# Plan: Measure and reduce mobile homepage font contention

## Context
Production Lighthouse previously simulated ~5 s LCP while observing ~273 ms. Validate the real loading path before choosing an intervention.

## Goals
- [ ] Reduce cold mobile font requests without trading away LCP, CLS, branding or language coverage.
- [ ] Leave checkout and gates untouched.

## Tasks
- [ ] Record production Chrome traces and measure main under controlled throttling.
- [ ] Isolate and test the smallest beneficial change.
- [ ] Repeat cold traces, inspect desktop/mobile and five locales, test and build.

## Verification
Compare median timings, font bytes, LCP element and layout shifts in the same setup. Retain tests and record results before removing this plan.
