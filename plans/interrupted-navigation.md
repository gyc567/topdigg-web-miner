# Plan: Keep route metadata across Back during lazy loading

## Context
Production and Preview lost `lang` and canonical on interrupted Home → Blog → Back. The homepage subset also disappeared on Preview.

## Goals
- [x] Preserve active locale, canonical and homepage font on return with one host-independent mechanism.
- [x] Validate completed navigation still transfers metadata to Blog.

## Tasks
- [x] Reproduce using a held Blog import and real router.
- [x] Resolve the Suspense/Helmet lifecycle and keep the regression test.
- [x] Verify locally. Post-push checks on the final SHA are tracked in PR #10: five cold mobile pairs and five locales at two sizes.

## Verification
Run tests with coverage, lint touched files and production build. Verify head values before/after Back and after completion, then measure LCP, CLS, stylesheet latency and font transfer on both deployments. No merge or production change.

Before fix: the test reproduces empty `html.lang` after popstate. React Suspense hides the old route, Helmet deregisters its instance, and revealing that same instance does not register it again.

After enabling router transitions: 307 tests passed, 0 failed (36 files). V8 reported 100% lines/branches for App and Index. Targeted ESLint clean; 58 existing app type errors identical to main. Full build: 460 routes, no failures. Chrome mobile/desktop held the Blog chunk until after Back, verified exact English head and font both before and after release, then confirmed Forward and Back replace and restore them.
