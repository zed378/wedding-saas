# P5-14 — Close-out: verify failures after merging the three lanes

| | |
|---|---|
| **Date** | 2026-12-16 |
| **Task** | `TASKS/PHASE-5-ADMIN-PANEL.md` § P5-14 |
| **Phase** | Phase 5 |
| **Surface** | Backend tests, scripts, dependencies |
| **Author** | Claude Code on the owner's office laptop |
| **Commits / PR** | Branch `claude/phase5-closeout-opencode`, no PR |
| **Status** | Full `pnpm verify` passes. See the final table. |

## What Changed

The first full `scripts/verify.sh` run after merging Lanes A, B and C (records `2026-12-14-lane-*`) failed five steps. This record covers the four commits that fixed them and the runtime that two steps needed.

| Commit | Change |
|---|---|
| `1e73889` | `pnpm-workspace.yaml` overrides raise `archiver-utils>glob` 14.0.2 → 14.0.9 and `glob>minimatch` 11.0.1 → 11.0.13, and add `minimatch@11` 11.0.13, `cross-spawn@7` 7.1.2 and `semver@6` 6.3.2. Every override stays inside the existing major. |
| `4e588bf` | `scripts/check-sast.mjs` names the archive `source.tar` relative to its staging directory and passes the sources with `-C root`. |
| `73d9fd3` | `test/public-route-reservations.spec.ts` starts its two CLI processes together and gives the test a 20 s budget. |
| `41f3aac` | `test/support/phase-one-tenant.ts` calls the now exported `seedMasterData` before it creates orders. |

## Why

`TASKS/00-TASK-CONVENTIONS.md` global DoD item 9 requires lint, types, build, unit and integration tests, dependency audit and SAST to be green. Before this record, `scripts/verify.sh` (ADR-108) stood in for CI and failed five of those steps.

## How

Each failure was diagnosed before it was changed:

1. **IDOR sweep, fixture order dependence.** The verify integration step stopped at the storage failure, before the API suites ran. In the coverage step, `idor-sweep.itest.ts` then ran first, against a database that had just been migrated. That suite connects without `startHarness`, so nothing seeded the `standard` package. The order `INSERT ... SELECT FROM packages` returned no row, and the fixture failed at `phase-one-tenant.ts:129`. To reproduce it, I truncated tenant data and deleted the `standard` row, which failed the same way. After the fix, the same empty database passed all 112 tests. Seven suites use this fixture, and all of them now seed for themselves.
2. **Dependency audit.** `pnpm audit` reported 8 advisories. All were transitive through `testcontainers>archiver`, `argon2>cross-env`, `@nestjs/cli` and Babel under `next`. The older overrides had pinned `glob` and `minimatch` to versions that were later flagged. After the update, `pnpm audit --audit-level=low` found no known vulnerabilities.
3. **SAST.** On Windows, Git Bash resolves `tar` to GNU tar, which reads `C:\...` in `-f C:\...\source.tar` as a remote host. Fixing that path in the script made the scan complete.
4. **Route-guard CLI test.** Two sequential `node` process starts exceeded the 5 s unit default under the parallel Turbo run. The test now runs the two processes at the same time. Its 20 s budget is the integration config's I/O timeout, used because the test does real process I/O. The assertions are unchanged.
5. **Storage integration.** MinIO was not running. Docker Hub still refuses the pinned `minio/minio:RELEASE.2025-01-20T14-49-07Z`, as `2026-11-26-P5-14-storage-runtime-verification.md` records. I reused that record's official Windows binary at `tmp/minio-release20250120.exe` after checking that its SHA-256 still matches the recorded `ec1bf8de…5d85`. It ran on `127.0.0.1:9000` with the compose development credentials, and I created the three buckets `minio-init` would create.

The second full run then failed two other steps. ClamAV was not started, so the worker `clamav.itest.ts` failed. The `public-invite` vitest workers also timed out while starting under full parallel load. I started ClamAV with `docker compose --profile media up -d clamav`. Run alone, `public-invite` passed 133 tests and the worker integration passed 48. I then ran the third full verify.

## Files and Components Touched

| Path | Change |
|---|---|
| `pnpm-workspace.yaml`, `pnpm-lock.yaml` | Same-major overrides |
| `scripts/check-sast.mjs` | Relative archive path |
| `backend/api/test/public-route-reservations.spec.ts` | Concurrent processes, I/O budget |
| `backend/api/test/support/harness.ts` | Export `seedMasterData` |
| `backend/api/test/support/phase-one-tenant.ts` | Seed master data first |
| `backend/api/test/admin-phase5-authorization.spec.ts` | Earlier in this close-out (`a331a27`): supplies the limiter that ADR-110 made mandatory |

## Decisions Made

| Decision | Rationale | ADR |
|---|---|---|
| Fix advisories with same-major overrides | Same approach as ADR-107 and ADR-109, with no waiver | Not applicable, existing policy |
| Seed in the fixture, not in each suite | One fix covers all seven callers | Not applicable |

## Deviations from `docs/`

None.

## Tests Added

No new test cases. `public-route-reservations.spec.ts` was restructured without changing what it asserts. The fixture fix is proven by the red-then-green IDOR run described above.

## Security Verification

| Control | Test that proves it |
|---|---|
| Cross-tenant isolation | `idor-sweep.itest.ts`, 112 cases, now independent of order |
| Dependency advisories | `pnpm audit --audit-level=low`: none |
| SAST | `scripts/check-sast.mjs`: 7/7 rule tests and 426 files, 0 findings, 0 analysis errors |
| Upload scanning | `clamav.itest.ts` against real clamd |

## Abuse Cases Covered

Not applicable. No behaviour changed.

## Definition of Done Verification

Third full run: 27 of 28 steps passed. `test` failed only on two untouched tests that timed out under full parallel load (`password.spec.ts` "preserves leading and trailing spaces rather than trimming" at 5 s, and the `http-contract.spec.ts` `beforeAll` hook at 10 s). Both passed in the second and fourth runs. The fourth full run, with no code change after the third, is the result reported here:

| Step | Result |
|---|---|
| 17 static guards (`:id` tests, tenant scope, status writer, storage paths, token storage, design tokens, text sources, hard-coded fields, generic renderer, public routes, sanitized fields, price literals, template writes, logger construction, secrets, migration pairs, destructive migrations) | ok |
| format, lint, typecheck | ok |
| test | ok: api 1,110, web-app 410, schema 190, ui 149, public-invite 133, template-renderer 125, admin 85, logging 49, storage 47, worker 44, api-client 33 |
| helm chart | ok |
| integration against Postgres and Redis | ok: api 59 files, 1,179 tests; worker 48 with real ClamAV; storage 9 with real MinIO |
| service-layer coverage thresholds | ok: 122 files, 2,289 tests. Statements 94.31% (2,357/2,499), branches 88.36% (1,473/1,667), functions 97% (453/467), lines 95.52% (2,221/2,325) |
| dependency audit | ok: no known vulnerabilities |
| SAST | ok: 426 files, 0 findings, 0 analysis errors |
| build, public SSR (37) | ok |

`scripts/verify.sh` printed "all checks passed" and exited 0. Environment: Node 24.18.0, Postgres 18 compose on `54432`, Redis on `46279` (`56279` had moved into a Windows reserved port range), MinIO native binary on `9000`, ClamAV compose `media` profile.

Global DoD 9 is satisfied locally. Hosted CI remains deferred under ADR-028 / P0-17. Global DoD 10 and 11 are satisfied by this commit.

## What Did Not Work

The first full verify failed five steps and the second failed two (ClamAV and worker start-up). Both runs are described above. Docker Hub still refuses the pinned MinIO image.

## Follow-Ups and Open Questions

- The pinned MinIO image cannot be pulled, so a clean checkout cannot run the storage integration suite. Decide on a reproducible distribution (already raised in the 2026-11-26 storage record).
- Under full Turbo parallelism on this laptop, `public-invite` worker start-up can time out. If it recurs, give that workspace a bounded worker count.

## What to Watch

Overrides pin exact versions. Remove them when `testcontainers`, `argon2` and `next` ship fixed ranges.
