# Plan: Clean leftover checkout test UI

## Context
Anonymous `/checkout` still shows developer leftovers: heading `Dodo Payments Checkout Test`, environment/status debug, event log, Clear log, and test-card copy. Eric asked to clean that copy without changing real checkout. The earlier constraint to keep the test heading is superseded.

## Goals
- [x] Visitor `/checkout` uses the approved five-locale heading, pay button, loading, error, and return copy
- [x] Test heading, debug block, event log, Clear log, and test-card copy are gone
- [x] `/checkout` lists monthly and yearly only; paywall overlay purchase is unchanged
- [x] Login gate, overlay session, `POST /api/checkout`, and `api/checkout.ts` stay the same
- [x] After Dodo return, show confirming-payment copy and a link to `/account`; membership still comes from the webhook

## Tasks
- [x] Rewrite `src/pages/DodoCheckout.tsx` visitor UI
- [x] Add `auth.checkout*` strings in all five locale files
- [x] Add `src/pages/__tests__/DodoCheckout.test.tsx`
- [ ] Verify with `npm test`, `npm run build`, and anonymous preview browser checks

## Verification
- `npm test`: 42 files, 333 passed, 0 failed
- `DodoCheckout.tsx` coverage: 100% lines, 100% funcs, 95.83% branches
- `npm run build` green
- Preview `/checkout` and `?lang=zh-Hans`: no leftover test copy; login prompt and plans remain; pay button disabled
- No sign-in, overlay open, card submit, or real payment
