# Lane A — API service branch coverage

| | |
|---|---|
| Date | 2026-12-14 |
| Task | `TASKS/PHASE-5-ADMIN-PANEL.md` § P5-14, owner-assigned coverage work |
| Phase | Phase 5 |
| Surface | Backend API |
| Author | OpenCode, Lane A |
| Commits / PR | Uncommitted by request |
| Status | Lane A completed. Phase acceptance remains separate. |

## What Changed

Added two Postgres integration tests for BR-5.3 order expiry. They check retry after lock contention and preservation of invitation history when an invitation is already in draft.

## Why

The last recorded aggregate was 69.82%. The first complete local run already exceeded the requested 76% at 87.82% (1,464/1,667). The new tests covered three additional branches.

## How

Ranked `src/modules/**/*.service.ts` in `backend/api/coverage/coverage-summary.json` by branches.total minus branches.covered. Order led with 29 misses, followed by events, invitation retention and RSVP with 13 each, then guestbook with 12. OrderService rose from 75.83% to 78.33% branches.

A separate connection holds a row lock through one sweep and rolls back before the retry. The second case uses the status service to return the invitation to draft and compares its complete history before and after expiry.

## Files and Components Touched

- `backend/api/test/integration/order-expiry.itest.ts` contains both cases.
- `MEMORY/records/2026-12-14-lane-a-branch-coverage.md` records the results.

## Decisions Made

Used the existing expiry harness for the largest gap. The private database needed the repository migrations. Both tests passed against existing production code.

## Deviations from `docs/`

None. Coverage settings and service wiring are unchanged.

## Tests Added

Integration tests in the order expiry suite

- `BR-5.3 skips a locked order and expires it on the next sweep`
- `BR-5.3 expires the order without repeating a return to draft`

Unit, E2E and dedicated security tests added — none.

## Security Verification

`BR-5.3 expires the order without repeating a return to draft` verifies that the expiry job preserves the existing transition history. Neither case establishes payment authenticity. Payment verification, ownership, field whitelisting, sanitization and upload validation are outside the changed paths. No new control claims.

## Abuse Cases Covered

The locked-order test covers overlapping processing. The return-to-draft test checks for spurious history entries after a prior transition. No new admin abuse cases were assigned to Lane A.

## Definition of Done Verification

| Command | Result |
|---|---|
| `rtk proxy pnpm --filter @wi/api test:coverage > tmp/baseline.log 2>&1` | Exit 1, 120 files passed, one suite failed setup, 2,164 tests passed and 112 skipped by the runner. No report. |
| `rtk proxy pnpm --filter @wi/api db:migrate > tmp/migrate.log 2>&1` | Exit 0, 19 migrations recorded as applied. |
| `rtk proxy pnpm --filter @wi/api test:coverage > tmp/measured.log 2>&1` | Exit 0, 121 files and 2,276 tests passed. Statements 94.07%, branches 87.82%, functions 96.78%, lines 95.26%. |
| `rtk proxy pnpm --filter @wi/api test:integration test/integration/order-expiry.itest.ts > tmp/expiry.log 2>&1` | Exit 0, all 10 passed. |
| `rtk proxy pnpm --filter @wi/api typecheck > tmp/types.log 2>&1` | Exit 0. |
| `rtk pnpm exec prettier --check backend/api/test/integration/order-expiry.itest.ts` | Passed. |
| `rtk proxy pnpm --filter @wi/api test:coverage > tmp/final.log 2>&1` | Exit 0, all 121 files and 2,278 tests passed. Statements 94.15% (2,353/2,499), branches 88.00% (1,467/1,667), functions 96.78% (452/467), lines 95.35% (2,217/2,325). |

The integration layer covers the assigned cases and the final run cleared both the 75% gate and 76% target. No new routes, inputs, response contracts, production logging or state transitions. Full workspace lint, build, dependency audit and SAST were outside this run. The owner excluded task boards, index, changelog and ADR updates. No phase closure or CI waiver claimed.

## What Did Not Work

The initial IDOR suite setup found five missing tables. Migrating the supplied private database resolved the failure. The suite regenerated an older matrix timestamp, which was restored. JevGraph and cgc were unavailable on PATH, so targeted searches supplied the references.

## Follow-Ups and Open Questions

No Lane A blocker remains. The difference between the historical result and the measured baseline was not traced to a specific change.

## What to Watch

The lock test requires separate pool connections. If it stalls, check pool capacity and whether the sweep still skips locked rows. No production rollout is needed.
