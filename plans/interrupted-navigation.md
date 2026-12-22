# Plan: Keep route metadata across Back during lazy loading

## Context
Production and Preview lost `lang` and canonical on interrupted Home → Blog → Back. The homepage subset also disappeared on Preview.

## Goals
- [ ] Preserve active locale, canonical and homepage font on return with one host-independent mechanism.
- [ ] Validate completed navigation still transfers metadata to Blog.

## Tasks
- [ ] Reproduce using a held Blog import and real router.
- [ ] Resolve the Suspense/Helmet lifecycle and keep the regression test.
- [ ] Verify locally, then on the updated PR's Preview. Compare five cold mobile pairs and five locales at two sizes.

## Verification
Run tests with coverage, lint touched files and production build. Verify head values before/after Back and after completion, then measure LCP, CLS, stylesheet latency and font transfer on both deployments. No merge or production change.
