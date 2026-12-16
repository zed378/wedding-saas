# Progress Board

Single source of truth for where the project stands. Updated in the same commit as the work it describes (`00-TASK-CONVENTIONS.md` global DoD item 11).

**Last updated**: 2026-12-16

**2026-12-16 Phase 5 complete**: P5-10 to P5-14 are DONE. The full `scripts/verify.sh` passes all 28 steps on Node 24: 1,179 SQL integration tests, real ClamAV and MinIO, service branches at 88.36% (lines 95.52%), zero dependency advisories and zero SAST findings. Work is on branch `claude/phase5-closeout-opencode`, not yet merged to `main`. [Phase summary](../MEMORY/records/2026-12-16-PHASE-5-SUMMARY.md), [close-out evidence](../MEMORY/records/2026-12-16-P5-14-closeout-verify.md). Phase 6 may start; the 2026-11-26 notes below are historical.

**2026-11-26 owner-requested integration**: commit the existing Phase 5 snapshot, merge into main, and push. This operation does not certify full verification: P5-10–13 remain REVIEW, P5-14 remains WIP, and combined coverage/final acceptance remain open. [Integration record](../MEMORY/records/2026-11-26-P5-14-main-integration.md).

**Current phase**: Phase 6 — Hardening and Launch (not started). **Phase 5 is complete** (14 / 14 done, [summary](../MEMORY/records/2026-12-16-PHASE-5-SUMMARY.md)); **Phase 4 is complete** (12 / 12 done, [summary](../MEMORY/records/2026-10-19-PHASE-4-SUMMARY.md)); **Phase 3 is complete** (16 / 16 done, [summary](../MEMORY/records/2026-10-17-PHASE-3-SUMMARY.md)); **Phase 2 is complete** (18 / 18 including the owner-requested `P2-16`, `P2-17` and `P2-18`; [summary](../MEMORY/records/2026-09-13-PHASE-2-SUMMARY.md)); **Phase 1 is complete** (25 / 25, [summary](../MEMORY/records/2026-09-12-PHASE-1-SUMMARY.md)); Phase 0 is 26 / 27 done. **Staging is live** but runs code from before Phase 2's fixes: redeploy, run migrations `0007`–`0014`, start the new `api-jobs` service, `db:seed:regions`, and reseed before showing it to anyone. `https://app.vizunicum.my.id` and `https://invitation.vizunicum.my.id/{slug}`, served from the VM at `10.1.200.13` through a Cloudflare Tunnel — the host has a private address and no inbound port.
The only task left is `P0-17` (CI/CD), deferred by ADR-028. Its **deployment** half was waived by the project owner on 2026-09-11; deploying is `git pull` plus a compose command. Its **verification** half was not waived and is the one Phase 0 exit criterion still unmet — see below. **The database schema is complete** — 28 tables across `P0-06`..`P0-10`, 123 constraint tests. The API runs, validates its configuration and serves the three surfaces, and the local stack comes up with one command. the critical path through `P0-11` is complete; `P0-12`, `P0-13`, `P0-18`, `P0-19` and `P0-22` are all unblocked and can run in parallel.
**Overall**: 111 / 140 tasks done

**2026-11-26 effective local gates continuation**: real root/thirteen workspace lint commands, full integration/coverage/audit/SAST wiring and strict scoped Turbo connection passthrough are implemented. Node 24 forced types/build, seventeen static guards, formatting, 1,263 non-API unit tests and SSR37 pass. Combined API115files/2,174tests pass, including every SQL59files/1,170tests; coverage exits1 because branches69.82%<75% while lines82.73% pass. SAST425files/7rule suites passes with zero findings/errors. Counted admin audit comparison9+8actions now passes. All-dependency audit43 development-tooling advisories (production-only zero) remains blocking; no threshold reduction or waiver. [Evidence](../MEMORY/records/2026-11-26-P5-14-effective-local-gates.md). P5-10–13 remain REVIEW and P5-14 WIP; Phase 6 has not started.

**2026-11-26 latest parallel continuation**: production dependency advisories reduced from 32 to zero and global formatting passes. Fresh dependency regression passed API 1,004/admin 84 tests, workspace types/build, other workspace tests and SSR 37. Actual Node 24 Chromium acceptance passes both admin template/no-deploy and moderation/public-message flows, with screenshot inspection and sidebar-layout regression. SQL harness bootstrap now mirrors compose grants before migration restrictions; final broad SQL results are recorded separately. P5-10–13 stay REVIEW; P5-14 is WIP, with effective lint/SAST/coverage/final release-runtime gates and reviews outstanding. Phase 6 has not started. [Evidence](../MEMORY/records/2026-11-26-P5-14-parallel-gate-remediation.md).

**2026-11-26 focused parallel coverage recheck**: orders/users 24 tests pass with 100% service coverage; moderation/templates 41 tests pass at 97.43%/97.61% branches; MFA/notification 49 tests pass. Workspace lint/types/format, SAST425 files, route/tenant guards and `pnpm audit --audit-level=low` pass. A fresh combined coverage run was interrupted after ~20 minutes before a report; the latest completed aggregate remains 69.82% branches and 82.73% lines. P5-14 remains WIP; no Phase 6 work started. [Evidence](../MEMORY/records/2026-11-26-P5-14-parallel-branch-coverage-review.md).

**Earlier 2026-11-26 parallel continuation**: admin local `/api` proxy and concurrent moderation audit correction implemented. Full API 1,004 tests and admin 82 tests passed; other workspace test tasks, workspace types/build and public SSR 37 tests passed (some Turbo tasks cached). Nine auth/admin SQL files passed 82 tests; final concurrency/count SQL rerun passed 4 tests. At that point browser bootstrap failed and global formatting remained red; the newer evidence above supersedes those blockers. [Earlier evidence](../MEMORY/records/2026-11-26-P5-14-parallel-acceptance-verification.md).

**No automated pipeline**: `P0-17` is deferred (ADR-028). Before merging to `main`, run `scripts/verify.sh`. The `:id`-endpoint gate blocks in `.githooks/pre-push`. Full local verification invokes workspace integration, existing API service-coverage thresholds, all-dependency auditing and checked-in Semgrep rules; fast mode explicitly omits these slow checks. Local execution still does not provide hosted CI or reviewer approval. The latest `pnpm audit --audit-level=low` reports no known vulnerabilities; rerun during final verification. The combined branch-coverage gate passed on 2026-12-16 (branches 88.36%).

**Specification status**: all 17 gaps resolved and `docs/` amended (ADR-018 through ADR-022). Pricing, the publishing address and the gift account data question are decided (ADR-023 through ADR-025). **No task on this board is blocked** — five open questions remain in [`BACKLOG.md`](./BACKLOG.md) and all of them shape work rather than stopping it.

**Product decisions now fixed**: one package at **Rp 139,000 for 12 months**, free tier of **one draft**; invitations published at **`invitation.vizunicum.my.id/{slug}`** (path-based, no wildcard DNS), with per-invitation subdomains deferred to `P7-01`.

Status values: `TODO` · `BLOCKED` · `SPEC` · `WIP` · `REVIEW` · `DONE` · `DROPPED`
Sizes: `S` under half a day · `M` one to two days · `L` several days · `XL` must be split

---

## Phase Summary

| Phase | Tasks | Done | Status | Gate to enter |
|---|---|---|---|---|
| [Phase 0 — Foundation](./PHASE-0-FOUNDATION.md) | 27 | 26 | **ACTIVE** | — |
| [Phase 1 — Auth and Invitation Core](./PHASE-1-AUTH-AND-INVITATION-CORE.md) | 25 | 25 | **COMPLETE** — 2026-09-12 | Phase 0 exit criteria |
| [Phase 2 — Template Rendering and Preview](./PHASE-2-TEMPLATE-RENDERING-AND-PREVIEW.md) | 18 | 18 | **COMPLETE** — including three owner-requested cards added after the phase summary | Phase 1 exit + `P1-25` — **met** |
| [Phase 3 — Order, Payment and Publishing](./PHASE-3-ORDER-PAYMENT-PUBLISHING.md) | 16 | 16 | **COMPLETE** — 2026-10-17 | Phase 2 exit — **met** (LCP qualified by `OQ-26`) |
| [Phase 4 — Engagement](./PHASE-4-ENGAGEMENT.md) | 12 | 12 | **COMPLETE** — 2026-10-19 | Phase 3 exit — **met** |
| [Phase 5 — Admin Panel](./PHASE-5-ADMIN-PANEL.md) | 14 | 14 | **COMPLETE** — 2026-12-16 | Phase 4 exit — **met** |
| [Phase 6 — Hardening and Launch](./PHASE-6-HARDENING-AND-LAUNCH.md) | 17 | 0 | **ACTIVE** — not started | Phase 5 exit — **met** |
| [Phase 7 — Post-Launch](./PHASE-7-POST-LAUNCH.md) | 11 | 0 | Not started | MVP launched, `P6-17` signed off |

> **The phase rule** (`docs/PLAN/16-IMPLEMENTATION-ROADMAP.md`, `TASKS/README.md`): never build a Phase N+1 feature while Phase N is incomplete. The two deliberate exceptions — the reference template and the frontend foundation both landing in Phase 0 — are encoded as `P0-21` and `P0-22`, and nowhere else.
>
> **Two hard dependencies** from `docs/PLAN/16` § Critical Dependencies, both encoded as task dependencies rather than left to memory: the template system (`P0-20`, `P0-21`) is finalized before editor work (`P1-22`, `P1-23`); the payment security review (`P3-16`) happens before payment code reaches production.

---

## Phase 0 — Foundation

Roadmap: Week 1-2. Exit criteria in the phase file.

| ID | Task | Surface | Size | Status | Depends on |
|---|---|---|---|---|---|
| P0-01 | Confirm and freeze the tech stack | docs | S | **DONE** — ADR-004…ADR-017 | — |
| P0-02 | Initialize the monorepo structure | infra | S | **DONE** | P0-01 |
| P0-03 | Git conventions, PR template, CODEOWNERS | infra | S | **DONE** — branch protection still to enable in GitHub settings | P0-02 |
| P0-04 | Backend service skeleton | backend | M | **DONE** | P0-02 |
| P0-05 | Local environment via Docker Compose | infra | M | **DONE** | P0-04 |
| P0-06 | Migration tooling and baseline migration | backend | S | **DONE** | P0-05 |
| P0-07 | Schema 1/4 — users and auth tables | backend | M | **DONE** — 6 tables; ADR-031 resolved a spec contradiction | P0-06 |
| P0-08 | Schema 2/4 — templates, versions, media | backend | M | **DONE** — `media.invitation_id` FK deferred to `P0-09` (ADR-032) | P0-07 |
| P0-09 | Schema 3/4 — invitations and children | backend | L | **DONE** — 13 tables; ADR-033 resolved a second UNIQUE/soft-delete contradiction | P0-08 |
| P0-10 | Schema 4/4 — orders, payments, audit logs | backend | M | **DONE** — `audit_logs` append-only by permission; webhook idempotency index in place | P0-09 |
| P0-11 | Tenant-scoped repository layer | backend | L | **DONE** — branded scope, guard blocking on push, 4 mutation checks | P0-09 |
| P0-12 | Structured logging with redaction | backend | M | **DONE** — redaction in the logger, request id ambient via AsyncLocalStorage | P0-04 |
| P0-13 | Response envelope, errors, health | backend | M | **DONE** — allowlist error mapper; readiness separate from liveness | P0-04 |
| P0-14 | Audit log and status history writers | backend | M | **DONE** — status writable only through the service, guard blocking on push | P0-10, P0-12 |
| P0-15 | Queue and worker skeleton | worker | M | **DONE** — atomic idempotency, DLQ, cron leader election | P0-05, P0-12 |
| P0-16 | Object storage abstraction | backend | M | **DONE** — `@wi/storage`; branded keys; buckets private, verified 403 | P0-05 |
| P0-17 | CI pipeline | infra | M | **DEFERRED** — ADR-028; gates moved to `scripts/verify.sh` + pre-push hook | P0-04 |
| P0-18 | Secrets and configuration conventions | infra | S | **DONE** — the service refuses to boot on a mixed-environment configuration | P0-04 |
| P0-19 | Test harness | backend, web-app | M | **DONE** — four layers; found a container startup crash and a stale-image bug | P0-05 |
| P0-19.1 | Shared logging package | backend, packages | S | **DONE** — the worker redacts at last; a guard now refuses a `pino()` call outside `@wi/logging` | P0-12, P0-15, P0-19 |
| P0-20 | Template schema definition and validator | backend, web-app | L | **DONE** — 39 canonical field paths, a closed component registry, and one resolver both surfaces share | P0-08 |
| P0-21 | Reference template and demo seed data | backend, web-app | L | **DONE** — one template as JSON, and a demo invitation proven publishable against it | P0-20 |
| P0-22 | Frontend skeletons and design system | frontend | L | **DONE** — three apps, 13 components, and a browser axe pass that found a contrast bug the unit tests could not | P0-02 |
| P0-23 | Staging, hosts and TLS | infra | L | **DONE** — live at `app.` and `invitation.vizunicum.my.id` over HTTPS through a Cloudflare Tunnel; automated deploy waived by the project owner 2026-09-11 | P0-04 |
| P0-24 | Adopt the TASKS/MEMORY discipline | docs | S | **DONE** | — |
| P0-25 | Separate surfaces into backend/frontend/admin | infra | S | **DONE** | P0-02 |
| P0-26 | Helm charts for the Kubernetes path | infra | M | **DONE** — K8s schema validation deferred to `P0-23`, no cluster reachable | P0-05 |

**Critical path**: `P0-02` → `P0-04` → `P0-05` → `P0-06` → `P0-07`…`P0-11` — **all done**. `P0-11` got the extra review attention the board asked for: four mutation checks, two-user fixtures throughout, and a build guard that blocks direct table access.

**Parallel tracks** once `P0-02` lands: backend schema (`P0-04`…`P0-11`), platform (`P0-17`, `P0-18`, `P0-23`), frontend (`P0-22`), template (`P0-20`, `P0-21` — needs only `P0-08`).

---

## Phase 1 — Auth and Invitation Core

Roadmap: Week 3-5.

| ID | Task | Surface | Size | Status | Depends on |
|---|---|---|---|---|---|
| P1-01 | Password hashing and policy | backend | M | **DONE** — argon2id measured on the deploy host; the breach check fails open and says so | P0-07, P0-19 |
| P1-02 | Registration and email verification | backend | M | **DONE** — uniform response for a duplicate address; DoD item 3: checkout gate proven by P3-02; publish gate owed by P3-09 | P1-01, P0-15 |
| P1-03 | Login, access tokens, refresh rotation | backend | L | **DONE** — reuse of a spent refresh token revokes every session; role and status re-read from the database on every request | P1-01 |
| P1-04 | Google OAuth | backend | M | **DONE** — the body has no email to trust; an unverified Google address cannot claim an account. Answers OQ-15 (migration 0005) | P1-03 |
| P1-05 | Forgot and reset password | backend | M | **DONE** — every session dies in the same transaction as the password write; step 4 (rate limit) owed by P1-07 | P1-03, P0-15 |
| P1-06 | Auth, role and ownership middleware | backend | L | **DONE** — `requireOwnership` is a service-layer function, not a guard; the reusable IDOR helper has three tests that pass only when an assertion fails | P1-03, P0-11 |
| P1-07 | Rate limiting | backend | M | **DONE** — sliding window in Redis; fail closed on credential endpoints, open elsewhere (ADR-050); tunable from Redis with no deploy | P1-03 |
| P1-08 | User profile and account deletion | backend | M | **DONE** — no route has a parameter and no service method takes a user id; ADR-051 answers OQ-11 | P1-06 |
| P1-09 | Create an invitation | backend | M | **DONE** — five-row aggregate in one transaction; BR-3.1 locks a concrete version; the free-draft quota counts never-paid, not drafts | P1-06, P0-20 |
| P1-10 | Invitation list, detail, update, delete | backend | L | **DONE** — owner filter in SQL, explicit DTOs, first real use of `expectIdorSafe` | P1-09 |
| P1-11 | Couple sub-resource | backend | M | **DONE** — `photo_media_id` is a second tenancy boundary; a photo from another invitation of the *same* user is also refused | P1-10 |
| P1-12 | Events sub-resource | backend | M | **DONE** — `:event_id` scoped by `:id` in one query; five repository-level tests added because a mutation showed the two layers were masking each other | P1-10 |
| P1-13 | Bank accounts and quote | backend | M | **DONE** — the threat is substitution, not disclosure (R16): every change is audited inside its own transaction, and a change to a published invitation notifies the owner | P1-10 |
| P1-14 | Settings and slug rules | backend | M | **DONE** — the boundary rejects rather than silently ignoring; theme override **values** are validated too, because they become CSS custom properties on a public page | P1-10 |
| P1-15 | Change template without data loss | backend | M | **DONE** — nothing is deleted, proven three ways: row counts, an A→B→A round trip, and a source check that the path contains no `delete` | P1-10, P0-20 |
| P1-16 | Free-text sanitization pipeline | backend | M | **DONE** — built early: `P1-11`–`P1-15` all have it as a DoD item. A build guard refuses an unregistered text field | P0-13 |
| P1-17 | Media upload — sync validation | backend | L | **DONE** — the bytes decide, not the name or the header; the quota holds under a row lock, proved by a lock probe after the race test passed without one | P1-10, P0-16 |
| P1-18 | Media processing worker | worker | L | **DONE** — and it found that **no job the API enqueued could ever have been consumed**: the producer addressed the pool, the runner consumes the job name (ADR-056) | P1-17, P0-15 |
| P1-19 | Gallery, reorder, cover, quota | backend | M | **DONE** — a gallery entry is a *placement*, not a photo; only `ready` media may be attached, and "not this invitation's" is a 404 | P1-18 |
| P1-20 | Frontend — auth screens | web-app | M | **DONE** — the token is in memory only; `safeNext` is an allowlist, not a sanitiser; the query string travels with the path so a chosen template survives | P0-22, P1-03 |
| P1-21 | Frontend — dashboard and wizard | web-app | L | **DONE** — and it needed a backend endpoint the card's surface label did not anticipate: `slug-available`, advisory, with the create call still authoritative (ADR-057) | P1-20, P1-09 |
| P1-22 | Frontend — editor shell and autosave | web-app | L | **DONE** — a failed save keeps everything; `markSaved` clears only the fields that were in flight, so a keystroke typed mid-request is not marked saved and lost | P1-21, P1-10 |
| P1-23 | Frontend — schema-driven properties panel | web-app | L | **DONE** — a new build guard refuses a section key or field path in any component, and it found one of mine on its first run | P1-22, P0-20 |
| P1-24 | Frontend — media manager and map picker | web-app | L | **DONE** — keyboard reorder is the only mechanism, not a fallback; the map degrades to two coordinate inputs because MapLibre needs WebGL. Drag and the delete-undo are **not** built, and are named as deviations | P1-23, P1-19 |
| P1-25 | Phase 1 test suite and acceptance | all | L | **DONE** — 24 endpoints swept over HTTP against the real app, four cases each, matrix generated by the run and clean. The first mutation proved the sweep could not see the bug it was aimed at: the parent constraint is only observable through the caller's OWN second invitation | all above |

**Critical path**: `P1-03` → `P1-06` → `P1-09` → `P1-10` → the sub-resources and the editor.

---

## Phase 2 — Template Rendering and Preview

Roadmap: Week 6-7.

| ID | Task | Surface | Size | Status | Depends on |
|---|---|---|---|---|---|
| P2-01 | Template catalog API | backend | M | **DONE** — published-only at both levels; cache invalidation is a generation counter rather than a key sweep, and every cache operation fails open. Anonymous by ADR-059 | P0-20, P1-06 |
| P2-02 | Generic renderer core | frontend | L | **DONE** — a new guard forbids a template *identifier* anywhere in the package, not just a branch on one; closes the parity test ADR-037 owed since P0-20 | P0-20, P0-21 |
| P2-03 | Section component library v1 | frontend | L | **DONE** — every visual value from the theme, now a build failure otherwise. Visual snapshots deferred to P2-13, which already needs a browser | P2-02 |
| P2-04 | Per-section error boundaries | frontend | M | **DONE** — all three levels plus the editor preview. Reports carry no section data, because the props behind a render error are sometimes account numbers. Nothing forwards them to Sentry yet — a seam, named | P2-03 |
| P2-05 | Live preview in the editor | web-app | M | **DONE** — and DF-11 found a real bug: the editor's three-column desktop layout never worked, because Tailwind v4's preflight gives `[hidden]` `display:none!important`. Also closed PG-19 (ADR-060): the editor could not reach its locked template version | P2-03, P1-22 |
| P2-06 | Publish-check and editor checklist | backend, web-app | M | **DONE** — one resolver serves the endpoint, the editor button and the change-template guard, so client and server cannot disagree about what is complete. Answered OQ-23 (ADR-061): a published invitation may change template, but the required-field check re-runs first | P0-20, P1-14 |
| P2-07 | Public invitation API | backend | L | **DONE** — the only unauthenticated read of user data in the product. `status = 'published' AND deleted_at IS NULL` in SQL *is* the authorization model, and everything unpublished answers a byte-identical 404. A disabled section's data is omitted by field path rather than a section table (ADR-062) | P1-14, P2-01 |
| P2-08 | Public SSR app and host routing | public-invite | L | **DONE** — the whole invitation is in the HTML before any JS runs, checked against a real production server. Found that P2-07's payload was in a shape the renderer could not read (ADR-063). One DoD item **not met**: per-template chunk loading does not happen under Turbopack, measured and left to P2-13 | P2-07, P2-03, P0-23 |
| P2-09 | SEO metadata and robots | public-invite | M | **DONE** — `noindex` by default and read as *exactly* true, so a missing setting cannot start indexing somebody's wedding (ADR-064). Structured data is a whitelist with an argued absence: no `offers`, no `attendee`. **One step is not done and cannot be**: the real WhatsApp/Facebook/Telegram check needs a published staging invitation, which needs `P3-09` | P2-08 |
| P2-10 | Public page interactions | public-invite | M | **DONE** — and it found two defects with passing tests over them: `P2-03`'s cover gate hid only its own button, and its copy button's “announcement” wrote to an element that did not exist. Step 6 (music) is **not applicable** — there is no music section. One DoD item needs a real device and goes to `P2-13` | P2-08 |
| P2-11 | Catalog and detail UI, demo mode | web-app | L | **DONE** — server-rendered and indexable; the URL is the filter state; "View Live Demo" is the seeded invitation, found by ownership (ADR-065) so a customer's page can never be offered as a demo. Also found that **staging never gave the public invitation app its API address** and that the create wizard still offered no templates. "Most Popular" deferred as `DF-12` | P2-01, P2-03 |
| P2-12 | Share-preview links | backend, public-invite | M | **DONE** — the token is a credential: 256 bits, SHA-256 at rest, 7-day expiry compared in SQL, revocable, and every dead token answers exactly like an invented one. Previews are forced watermarked, `noindex`, `no-store` and submission-off in the payload itself (ADR-066). A minimal editor dialog ships with it, because nothing else could create a link | P2-08 |
| P2-13 | Performance budget and CWV baseline | public-invite | M | **DONE** — first real-browser measurement was LCP 5.2s on Slow 4G; now 0.8–1.0s on Fast 4G and ~2.8–3.3s on Slow 4G, CLS 0 (ADR-067). Which "4G" the target means is raised as `OQ-26`, not decided. Found the reference template's cover had **never rendered publicly**, the scrim failed AA, portraits were 1600w files, and **every guest shared one rate-limit bucket** because the page's API fetch dropped their address. RUM, a CI budget job and 20 visual baselines added | P2-10 |
| P2-15 | Editor document in canonical shape; event and gift lists | backend, web-app | L | **DONE** — added during `P2-14`, whose full-stack E2E found the editor had **never saved anything in a real browser** (autosave called `setTimeout` unbound: Chrome throws, Node does not), that event and gift fields were bound to wildcard patterns no data has, that the preview drew no dates or accounts, that section toggles showed template defaults, and that times did not round-trip. The store now holds the canonical document, rows are addressed by id, and the full-stack E2E proves edits reach the database (ADR-068) | P2-05, P1-23 |
| P2-16 | Event timezone (WIB/WITA/WIT) | all | M | **DONE** — added after Phase 2 closed, from the owner's answer to `OQ-27`: the zone is detected from the map pin and can be chosen in the form. Every event was previously labelled and counted down as WIB (ADR-070) | P2-15 |
| P2-17 | Indonesian administrative regions (province to village) | backend, web-app | L | **DONE** — at the owner's request: all 38 provinces, 514 regencies/cities, 7,285 districts and 83,762 villages (Kepmendagri 300.2.2-2138/2025 via `cahyadsn/wilayah`, MIT), with boundaries. Public cached API; an event's region picker; the region's province now decides the zone exactly, and a pin is checked against real province boundaries (ADR-071) | P2-16 |
| P2-18 | Event date format: 15 Mei 2027 | schema, renderer, public-invite, web-app | S | **DONE** — the owner's answer to `OQ-27`'s format half; one table-based formatter replaces raw ISO dates everywhere guests and couples read them (ADR-072) | P2-16 |
| P2-14 | Phase 2 test suite and acceptance | all | M | **DONE** — driving the product end to end found: switching back to a template lost the couple's section choices (fixed with `section_memory`, ADR-069), no screen existed to change template (built), the no-photo hero was unreadable, and the migration snapshot chain had been broken since `P1-09` (repaired). All 256 `enabled_sections` combinations proven absent in DOM and payload; every parameterised route now mechanically required in the IDOR sweep. Real-scraper check waits on `P3-09`; raised `OQ-27` | all above |

**Critical path**: `P2-02` → `P2-03` → everything. The renderer is the phase.

---

## Phase 3 — Order, Payment and Publishing

Roadmap: Week 8-9. **Entry needs `OQ-02` and `OQ-05` answered.**

| ID | Task | Surface | Size | Status | Depends on |
|---|---|---|---|---|---|
| P3-01 | Packages, addons, pricing service | backend | M | **DONE** — `PricingService` from the rows at request time; `EntitlementsService` replaces the quota constant and the watermark query; price-literal guard; raised `OQ-28` (ADR-073) | P0-10 |
| P3-02 | Order creation | backend | L | **DONE** — row lock + partial unique index (answers `OQ-18`); order type from status; Redis idempotency; found and fixed a pool-starvation deadlock, a log redaction that hid every status change's `to`, and 500s for malformed ids on 26 routes (ADR-074) | P3-01, P1-06 |
| P3-03 | Payment gateway port and adapter | backend | L | **DONE** — port with no unverified event type; Midtrans Snap adapter from Midtrans's docs; fake adapter; production requires a server key; the unused webhook secret removed (ADR-075) | P3-02, P0-18 |
| P3-04 | Payment initiation | backend | M | **DONE** — payment row committed before the provider call; provider called unlocked; repeated initiation reuses the page (migration `0011`); 503 leaves order and invitation untouched (ADR-076) | P3-03 |
| P3-05 | Payment webhook | backend | L | **DONE** — every arrival logged in `payment_notifications` (migration `0012`); one transaction for payment, order, invitation; three idempotency guards; late payment applied and flagged; metrics + alert rules; fixed a rate-limit exemption for a path that did not exist (ADR-077) | P3-04, P0-14 |
| P3-06 | Status polling and reconciliation | backend | M | **DONE** — display-only status endpoint with a throttled provider query through the webhook's transition path; daily reconciliation flags disagreements; domain jobs run in a new API jobs process scheduled by worker-cron; empty env vars treated as unset (ADR-078) | P3-05 |
| P3-07 | Order expiry and late payment | worker | M | **DONE** — `order_expire_check` in the API jobs process (order → invitation lock order, `SKIP LOCKED`); checkout expires an overdue order inline instead of 409; late success proven against the real sweep | P3-05, P0-15 |
| P3-08 | Invoice and order history | backend | M | **DONE** — `GET /orders`, `/orders/:id`, `/orders/:id/invoice`; dependency-free PDF stored once in `invoices` (migration `0014`), generated by a job after payment or on first download; raised `OQ-29` (seller identity) (ADR-079) | P3-05 |
| P3-09 | Publish endpoint | backend | L | **DONE** — paid publish and BR-2.8 trial (new `draft → published` edge, history-checked); trial notice on the public page; E2E live < 5 s; **fixed: completeness checks read the editor DTO instead of the canonical document, so nothing on the reference template could ever be published** (ADR-080) | P2-06, P3-05 |
| P3-10 | Unpublish, republish, slug change | backend | M | **DONE** — unpublish to `paid`, or `draft` for a never-paid trial (new edge); **fixed: unpublish + republish renewed validity for free** — republish keeps `expiry_date` unless a newer paid order exists; a trial resumes only inside its window; `slug_change` in the settings response; the through-the-cache 404 test is carried to `P3-12` (ADR-081) | P3-09 |
| P3-11 | Production subdomain routing and TLS | infra | M | **DONE** — [record](../MEMORY/records/2026-10-08-P3-11-subdomain-routing-tls.md); `Caddyfile.production` with three hostnames, ACME TLS, rate limiting, webhook bypass, media body cap, security headers | P3-09, P0-23 |
| P3-12 | Public page caching and invalidation | backend, infra | L | **DONE** — [record](../MEMORY/records/2026-10-17-P3-12-public-caching.md); Redis two-level cache (slug pointer + versioned payload); singleflight collapses 100 concurrent cold misses into 1 DB query; fail-open on Redis errors; immediate in-process and worker cache invalidation; 404 immediately through cache on unpublish (P3-10 obligation met); metrics and alert (ADR-082) | P3-09, P2-08 |
| P3-13 | Invitation expiry job and renewal | worker, backend | L | **DONE** — [record](../MEMORY/records/2026-10-17-P3-13-invitation-expiry-and-renewal.md); scheduled 00:05 WIB sweep moves overdue published to expired; renewal validity extension via GREATEST restores published; public API returns undifferentiated 404; 01:00 WIB retention sweep soft-deletes after 90 days, hard-deletes after 30 days purging R2/MinIO storage objects; 7-day gallery media purge (P1-19 obligation met); order financial integrity preserved (ADR-083) | P3-09, P3-07 |
| P3-14 | Frontend — checkout and payment status | web-app | L | **DONE** — [record](../MEMORY/records/2026-10-17-P3-14-checkout-and-payment-status.md); single package (Rp 139k/12mo); URL status ignored (`?status=success` tampering resistance, ADR-084); accessible `PaymentStatusBanner`; 60s timeout fallback; WhatsApp/IG WebView detection and escape | P3-04, P0-22 |
| P3-15 | Frontend — publish flow and share | web-app | M | **DONE** — [record](../MEMORY/records/2026-10-17-P3-15-publish-flow-and-share.md); server `publish-check`; navigable missing-field modal switching active section & focusing field; slug confirm modal with inline 409 `SLUG_TAKEN` recovery & suggestions (ADR-085); checkout routing; working public link + WhatsApp share; consequence-first unpublish | P3-09, P2-06 |
| P3-16 | Payment security review and acceptance | all | L | **DONE** — [record](../MEMORY/records/2026-10-17-P3-16-payment-security-review.md); payment tampering suite passing; clause-by-clause audit of docs/SECURITY/07; PCI scope minimal (SAQ-A); log redaction verified; publish SLA < 5s; security sign-off recorded; Phase 3 complete (16/16) | all above |

**Critical path**: `P3-01` → `P3-02` → `P3-03` → `P3-05` → `P3-09`. `P3-05` is the most security-critical task in the project; `P3-16` gates production.

---

## Phase 4 — Engagement

Roadmap: Week 10-11.

| ID | Task | Surface | Size | Status | Depends on |
|---|---|---|---|---|---|
| P4-01 | Public RSVP submission | backend | M | **DONE** — [record](../MEMORY/records/2026-10-17-P4-01-public-rsvp-submission.md) | P2-07, P1-07 |
| P4-02 | Owner RSVP management and export | backend | M | **DONE** — [record](../MEMORY/records/2026-10-17-P4-02-owner-rsvp-management.md) | P4-01 |
| P4-03 | Public guestbook | backend | M | **DONE** — [record](../MEMORY/records/2026-10-17-P4-03-public-guestbook.md); public submit and approved list; moderation toggle respected; duplicate spam detector flags to pending in 5m; XSS sanitization; SHA-256 IP hash (ADR-087) | P2-07, P1-07 |
| P4-04 | Owner guestbook moderation | backend | M | **DONE** — [record](../MEMORY/records/2026-10-17-P4-04-owner-guestbook-moderation.md); owner endpoints GET/PATCH/DELETE; query-level tenant scoping (404); public cache invalidation on approved changes; IDOR sweep covered (ADR-088) | P4-03 |
| P4-05 | Abuse controls and adaptive CAPTCHA | backend | M | **DONE** — [record](../MEMORY/records/2026-10-17-P4-05-abuse-controls-and-adaptive-captcha.md); Cloudflare Turnstile; adaptive trigger (20 req / 10m window triggers 30m CAPTCHA challenge, OQ-14); GET /public/i/:slug/captcha-status; rate-limit block escalation + admin unblock; optional profanity filter to pending; abuse metrics & Prometheus alerts (ADR-089) | P4-01, P4-03 |
| P4-06 | Notification module and email port | backend, worker | L | **DONE** — [record](../MEMORY/records/2026-10-17-P4-06-notification-module-and-email-port.md); EmailPort with ResendEmailAdapter & MemoryEmailAdapter; 11 localized templates in @wi/ui; BullMQ notification.send handler on pool general; preference gating with strictly non-opt-outable security notices; preview CLI tool; deliverability docs in DEVOPS/09 (ADR-090) | P0-15 |
| P4-07 | Transactional email wiring | worker, backend | L | **DONE** — [record](../MEMORY/records/2026-10-17-P4-07-transactional-email-wiring.md); all 14 transactional email templates in @wi/ui; subpath export @wi/ui/email (ADR-091); PDF invoice attachment on order_paid; reminder_email_h7_h1 daily sweep at 08:00 WIB with idempotency keys; 3-stage retention warnings at Days 30, 60, 83 per BR-9.1 | P4-06 |
| P4-08 | Preferences and delivery monitoring | backend, worker | M | **DONE** — [record](../MEMORY/records/2026-10-19-P4-08-preferences-and-delivery-monitoring.md); `user_notification_preferences` with `rsvp_digest` (migration 0016); 09:00 WIB daily RSVP digest (`RsvpDigestService`); `email_bounces` bounce suppression table with provider webhook; DLQ monitoring (`DlqMonitorService`) & alert `CriticalEmailDeadLettered`; strict preference gating with mandatory security alert bypass (ADR-092) | P4-07 |
| P4-09 | Page view counter | backend, worker | M | **DONE** — [record](../MEMORY/records/2026-10-19-P4-09-page-view-counter.md); in-memory Redis pending hash increment (`POST /public/i/:slug/view`) with fail-open; 1-minute write-behind flush `analytics_counter_flush` upserting to `invitation_view_counts` at daily grain (`Asia/Jakarta`); client beacon `<PageViewTracker />` and same-origin proxy in `public-invite`; tenant-scoped `AnalyticsRepository` with zero PII (ADR-093) | P2-07, P0-15 |
| P4-10 | Owner analytics summary | backend, web-app | M | **DONE** — [record](../MEMORY/records/2026-10-19-P4-10-owner-analytics-summary.md); `GET /api/v1/invitations/:id/analytics` with 30s Redis cache TTL; parallel aggregation of view counts + in-memory pending, RSVP breakdown + attending headcount, and guestbook moderation counts; web-app dashboard with honest labeling (ADR-094) | P4-09, P4-02 |
| P4-11 | Frontend — engagement screens | frontend | L | **DONE** — [record](../MEMORY/records/2026-10-19-P4-11-frontend-engagement-screens.md); owner RSVP dashboard `/dashboard/[invitationId]/rsvps` with summary, filters, expandable messages, CSV export, mobile cards; owner guestbook `/dashboard/[invitationId]/guestbook` with status tabs & 1-click actions; editor settings toggles; public proxy routes; live public interactive sections preserving input on failure (ADR-095) | P4-02, P4-04 |
| P4-12 | Phase 4 test suite and acceptance | all | M | **DONE** — [record](../MEMORY/records/2026-10-19-P4-12-phase-4-acceptance.md); automated suite `phase-4-acceptance.spec.ts` proving critical E2E engagement flow, XSS sweep across public fields, rate limits per policy, zero raw IP storage, notification preference gating, in-memory page view counter; Phase 4 complete (12/12) | all above |

---

## Phase 5 — Admin Panel

Roadmap: Week 12-13.

| ID | Task | Surface | Size | Status | Depends on |
|---|---|---|---|---|---|
| P5-01 | Admin shell and session isolation | admin, infra | M | **DONE** — dedicated shell on admin.vizunicum.my.id (port 3300); host-scoped session isolation from user app (Trust Boundary 3→4); 4-hour session lifetime cap; in-memory access tokens; desktop-first sidebar with all 6 modules; explicit 403 UnauthorizedPage; hardened CSP without user embeds; network restriction strategy documented (ADR-096) | P0-22, P0-23 |
| P5-02 | Admin 2FA and step-up re-auth | backend, admin | L | **DONE** — mandatory RFC 6238 TOTP with ±1 drift; AES-256-GCM secret encryption at rest; 8 hashed single-use recovery codes; login challenge interception; StepUpGuard & 10-min step-up token; frontend enrollment & verification screens (ADR-097) | P1-03, P5-01 |
| P5-03 | Admin authorization and audit middleware | backend | M | **DONE** — unified requireRole('admin', 'super_admin'); mandatory reason (5-500 chars); audit log queries with filtering; super_admin restriction on raw payment logs; invitation content modification boundary enforced (ADR-098) | P0-14, P1-06 |
| P5-04 | Template and version management API | backend | L | **DONE** — full CRUD on templates & versions without redeploy; strict @wi/schema section/theme validation; immutable published versions (BR-3.1); in-use deletion protection (409); cache invalidation on publish & deprecate; audit logging (ADR-099) | P0-20, P5-03 |
| P5-05 | Template editor UI and preview | admin | L | **DONE** — template authoring interface in @wi/admin; constrained section & canonical field selection; theme editor with WCAG AA luminance/contrast alerts (< 4.5:1); live preview mounting production @wi/template-renderer in demo mode; purpose-tagged asset uploader; deprecation flow surfacing affected invitation count (ADR-100) | P5-04, P2-03 |
| P5-06 | User management | backend, admin | M | **DONE** — user list with search/filter & DTO minimization; detail with invitations & orders; audited suspend/unsuspend with min 5 chars reason; dual suspension invariants: immediate session revocation & login block with live invitation continuity (BR-Admin.6) (ADR-101) | P5-03 |
| P5-07 | Order and payment management | backend, admin | M | **DONE** — order list with status filter/search; detail with payment attempts & notification timeline; default redaction of raw callbacks; raw log gated to super_admin; fraud signal surfaced on signature mismatch (ADR-102) | P5-03, P3-05 |
| P5-08 | Manual refund | backend, admin | M | **DONE** — administrative manual refund with 2FA step-up (StepUpGuard); atomic order refunded and invitation draft reset (ADR-019); invitation_status_history & audit_logs; public cache purge; UI modal with ADR-019 unpublish and manual gateway money movement notices (ADR-103) | P5-07 |
| P5-09 | Moderation queue | backend, admin | M | **DONE** — platform moderation queue in @wi/admin and backend API; migration 0017 guestbook_reports; public guest report endpoint (POST /public/i/:slug/guestbook/:entry_id/report) with rate limit & IP hash; moderation list with search/filter by status and source; report inspection modal; audited approve/reject/delete with immediate public edge/Redis cache invalidation (ADR-104) | P5-03, P4-04 |
| P5-10 | Invitation overview, read-only | backend, admin | M | **DONE** — audited read-only search and detail, per-admin `admin-search` limit (ADR-110), DoD evidence in the [Lane C review](../MEMORY/records/2026-12-14-lane-c-p5-10-p5-11-review.md) | P5-03 |
| P5-11 | Dashboard metrics | backend, admin | M | **DONE** — live SQL aggregates matched against direct queries, labelled revenue basis and funnel, 10,000-order budget, [Lane C review](../MEMORY/records/2026-12-14-lane-c-p5-10-p5-11-review.md) | P5-03 |
| P5-12 | Audit log viewer | backend, admin | M | **DONE** — filters with pagination, readable diffs, append-only by grant and route, audited export, [Lane B review](../MEMORY/records/2026-12-14-lane-b-p5-12-p5-13-review.md) | P5-03 |
| P5-13 | Slug blocklist management | backend, admin | M | **DONE** — data-driven blocklist tested both ways, audited changes, existing-slug report, PR route guard, [Lane B review](../MEMORY/records/2026-12-14-lane-b-p5-12-p5-13-review.md) | P5-03, P1-09 |
| P5-14 | Phase 5 test suite and acceptance | all | M | **DONE** — full `scripts/verify.sh` 28 / 28, branches 88.36%, [summary](../MEMORY/records/2026-12-16-PHASE-5-SUMMARY.md) | all above |

**Note**: `PG-14` (the refund status contradiction) is resolved — a refund returns the invitation to `draft` (ADR-019), and all four affected documents are amended. `P5-08` is unblocked.

---

## Phase 6 — Hardening and Launch

Roadmap: Week 14-15. Every task here is release-relevant; `P6-01`, `P6-02`, `P6-03`, `P6-07` and `P6-12` are release blockers.

| ID | Task | Surface | Size | Status | Depends on |
|---|---|---|---|---|---|
| P6-01 | Full IDOR and multi-tenancy sweep | backend | L | TODO | Phases 1-5 |
| P6-02 | Payment tampering suite | backend | M | TODO | P3-16 |
| P6-03 | File upload attack suite | backend, worker | M | TODO | P1-18 |
| P6-04 | Injection, XSS, mass-assignment sweep | backend | M | TODO | P1-16 |
| P6-05 | Auth and session abuse suite | backend | M | TODO | P1-03, P5-02 |
| P6-06 | SAST, DAST, dependency policy | infra | M | TODO | P0-17 |
| P6-07 | External penetration test | all | L | TODO | P6-01…P6-06 |
| P6-08 | Load and performance testing | infra, backend | L | TODO | P3-12 |
| P6-09 | Cache tuning and hit-ratio validation | backend, infra | M | TODO | P6-08 |
| P6-10 | Monitoring dashboards and alerts | infra | L | TODO | P0-12, P3-05 |
| P6-11 | Logging and retention audit | backend, infra | M | TODO | P0-12 |
| P6-12 | Backup verification and DR drill | infra | L | TODO | P0-23 |
| P6-13 | Rollback drill and feature flags | infra | M | TODO | P0-17 |
| P6-14 | Cross-browser and device matrix | frontend | M | TODO | Phases 2-4 |
| P6-15 | Accessibility audit | frontend | L | TODO | Phases 2-5 |
| P6-16 | Privacy, legal pages, incident readiness | docs, web-app | M | TODO | — |
| P6-17 | UAT and release gate sign-off | all | L | TODO | all above |

**Note**: `P6-16` has no dependencies and should start early in the phase — writing a privacy policy does not need the pentest to finish, and the tabletop exercise is more useful before the release scramble than during it.

---

## Phase 7 — Post-Launch

Not scheduled. Sequenced by real usage data rather than by the order below.

| ID | Task | Surface | Size | Status | Depends on |
|---|---|---|---|---|---|
| P7-01 | Custom domain support | backend, infra | L | TODO | P3-11 |
| P7-02 | Advanced analytics | backend, web-app | L | TODO | P4-09 |
| P7-03 | WhatsApp notifications | backend, worker | L | TODO | P4-06 |
| P7-04 | In-app notifications | backend, web-app | M | TODO | P4-06 |
| P7-05 | Template marketplace | backend, admin | XL | TODO | P5-04 |
| P7-06 | Multi-language invitations | backend, public-invite | L | TODO | P2-02 |
| P7-07 | Organizer features and Pro plan | backend, web-app | L | TODO | P1-21 |
| P7-08 | Presigned upload migration | backend | M | TODO | P1-17 |
| P7-09 | Read replica and scaling | infra | L | TODO | P6-08 |
| P7-10 | Data export and portability | backend | M | TODO | P1-08 |
| P7-11 | Fine-grained admin permissions | backend, admin | M | TODO | P5-03 |

**`P7-05` is `XL`** and must be split before it enters `WIP`, per `00-TASK-CONVENTIONS.md`.

---

## Blocked Tasks

**None.** Every task on this board can start once its dependencies are `DONE`.

The blockers cleared in sequence on 2026-09-09: the stack decision (ADR-004 through ADR-017) answered `OQ-01`, `OQ-02`, `OQ-03`, `OQ-04`, `OQ-06` and `OQ-09`; the specification amendments (ADR-018 through ADR-022) closed `PG-14`; pricing (ADR-023) cleared `P3-01`; and the publishing address (ADR-024) cleared `P0-23`.

Six open questions remain and none of them stops work. Three were answered during Phase 1 and are listed below them, because "answered" here means *decided and recorded*, not *confirmed by whoever owns the call*:

| Question | Affects | Why it still matters |
|---|---|---|
| `OQ-12` | Every phase | Team size. `docs/PLAN/16`'s 15 weeks only hold if the parallel tracks are actually staffed |
| `OQ-13` | `P2-03`, `P2-12` | What the preview watermark looks like, and whether published invitations carry a credit link |
| `OQ-14` | `P4-05` | The traffic threshold that turns the CAPTCHA on. Best set from observed traffic, but needs an initial value |
| `OQ-17` – `OQ-20` | `P0-20`, `P1-17`, Phase 2 | Schema and vocabulary questions, each decided provisionally with an ADR |
| **`OQ-21`** | `P1-03` | **Should refresh rotation have a grace window?** Two legitimate concurrent refreshes are indistinguishable from theft and log the user out everywhere. Implemented strictly as `docs/SECURITY/03` states; a grace window weakens a control the document states without qualification |
| **`OQ-22`** | `P1-07` | **Is the (email, IP) login key right against a distributed attacker?** It gives a botnet a fresh budget per IP. The obvious fix lets a stranger lock a victim out of their own account |
| `OQ-24` | `P3-15` | Whether changing a published invitation's template needs a confirmation field |
| **`OQ-25`** | `P2-14`, `P5-*` | **How are a template's web fonts delivered?** They are named as data and never loaded; Google Fonts sends guests' IPs to Google, self-hosting makes fonts something the platform licenses |
| **`OQ-26`** | `P2-13`, `P2-14`, `P6-*` | **Which "simulated 4G" does the LCP target mean?** The page meets 2.5s on DevTools Fast 4G and misses it on Slow 4G (Lighthouse's default); closing the gap is framework-level |

Answered during Phase 1, each needing confirmation rather than further work:

| Question | Answer | Who should confirm |
|---|---|---|
| ~~`OQ-11`~~ | **ADR-051** — deleting an account does not take its published invitations down; they serve until their own expiry | Legal, before launch |
| ~~`OQ-15`~~ | **ADR-049** — a Google identity is unique across active accounts (migration `0005`) | Nobody; forced by `P1-04`'s matching order |

---

## Business Rule Changes — After the Plan Was Written

| Date | Rule | Change | Recorded |
|---|---|---|---|
| 2026-09-12 | BR-1.4, **new** BR-2.8 | **The free tier may publish, once, for three days.** ADR-023 set the free tier at one unpaid draft and said nothing about publishing; the project owner settled it, choosing the strictest of three options. After three days the invitation expires and stops being served. No new status and no new column: a `needs_upgrade` flag beside `published` would give the renderer two fields to consult before deciding a page is visible. | ADR-052, `docs/PLAN/02`, `docs/PLAN/09`, `P3-09`, `P3-10` |

Nothing built so far needed changing. `P1-09`'s quota already counts invitations that never reached `paid`, and a trial publish does not reach `paid` — so a user who trials and lets it lapse still holds their one free invitation and cannot start a second.

---

## Specification Amendments — Completed

All 17 gaps are resolved and every owed amendment has been made (2026-09-09, ADR-018 through ADR-022). `docs/` now describes the system the plan builds, so no task starts by having to decide something two documents disagreed about.

| Amended | Change |
|---|---|
| `docs/API/00` | 403 versus 404 rule, with the reasoning |
| `docs/API/04` | Owner-side RSVP and guestbook endpoints, version upgrade, preview link list/revoke |
| `docs/API/05` | `GET /media/:media_id`, 404 correction |
| `docs/API/06` | Who transitions the invitation to `pending_payment` |
| `docs/API/08` | `display.watermark`, preview token route, guest report endpoint |
| `docs/API/09` | Owner versus platform moderation boundary |
| `docs/ARCHITECTURE/04` | Table list corrected; three phantom tables removed |
| `docs/BACKEND/05`, `docs/BACKEND/09` | Refund returns the invitation to `draft` |
| `docs/DATABASE/00`, `01` | Table groups and ERD updated for five new tables |
| `docs/DATABASE/02` | `user_tokens`, `user_mfa_factors`, `user_recovery_codes` |
| `docs/DATABASE/04` | `invitation_preview_tokens` |
| `docs/DATABASE/07` | Addon availability gating |
| `docs/DATABASE/11-ANALYTICS.md` | **New** — `invitation_view_counts` |
| `docs/DATABASE/12-PLATFORM-CONFIG.md` | **New** — `slug_blocklist` |
| `docs/DEVOPS/03` | Caddy named as the origin proxy; routing rewritten for three fixed hosts, no wildcard |
| `docs/PLAN/10` | Publishing address is path-based at MVP, with hostnames, collision safety and the migration path |
| `docs/BACKEND/06` | Slug resolution by configured strategy — path today, subdomain later, one implementation |
| `docs/PLAN/09`, `11`, `00`, `02` | One package at Rp 139,000 for 12 months; uniform media limits; free-draft quota as BR-1.4 |
| `docs/UI-UX/13`, `14` | Checkout without tier comparison; watermark narrowed to previews only |
| `docs/SECURITY/00`, `09`, `DATABASE/06`, `08` | Gift account numbers reclassified: personal data the couple publishes, not a payment credential. No column encryption; integrity controls instead |
| `docs/PLAN/13`, `18` | Gift account change notification; R16 (gift account tampering) added |
| `docs/API/00`, `FRONTEND/01`, `07`, `UI-UX/02`, `ARCHITECTURE/08`, `PLAN/15`, `SECURITY/02`, `10` | Real hostnames, path-based addresses, origin-separation rationale |
| `docs/PLAN/02`, `docs/PLAN/06` | BR-5.4 and the lifecycle transition rules |
| `docs/PLAN/07` | Demo data lives as a seeded system-owned invitation |
| `docs/PLAN/08` | Where settings fields physically live |
| `docs/PLAN/09` | Addon availability at MVP |
| `docs/PLAN/12` | Moderation queue sources |
| `docs/PLAN/14` | Pointer to the analytics table |
| `docs/PLAN/18` | R13 (single-vendor edge) and R14 (single-host deployment) added |
| `docs/README.md` | File counts |
| `docs/SECURITY/01`, `10`, `11` | 404 wording, blocklist table pointer, IDOR sweep criterion |
