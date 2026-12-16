# Phase 5 — Completion Summary

| | |
|---|---|
| **Phase** | Phase 5 — Admin Panel |
| **Started** | 2026-10-19 |
| **Completed** | 2026-12-16 |
| **Tasks completed** | 14 / 14 |
| **Release tag** | none. Nothing is released until Phase 6 (`docs/PLAN/16`) |

---

## What Shipped

The team now has an internal panel on its own host. From it they can add templates without a deploy, support users, process refunds, moderate reported content and answer "who did that and why" from the audit trail. It is also the one place where cross-tenant access is legitimate, so it is bounded as tightly as it is enabled:

- **A separate trust boundary** (P5-01, P5-02). The admin host has its own session with a 4-hour cap and a stricter CSP. TOTP is mandatory, with secrets encrypted at rest and hashed single-use recovery codes. Refund and suspension need a fresh step-up factor, and MFA provenance survives token rotation (ADR-106).
- **One audited bypass path** (P5-03). Every admin write needs a 5–500 character reason and writes an `audit_logs` row with actor, resource and before/after state. No route can edit invitation content.
- **Templates as data, end to end** (P5-04, P5-05). Templates and versions are managed through the API and an editor that picks fields and components from lists, warns on contrast and previews with the production renderer. Published versions are immutable, and deprecation shows the affected invitation count first.
- **Support operations** (P5-06 to P5-10). User search and suspension revoke sessions but keep live invitations reachable. Orders and payments show a timeline, with raw provider logs gated to `super_admin`. Manual refund returns the invitation to draft (ADR-019). One moderation queue takes reports and auto-flags. The invitation overview is read-only, audits every read and is rate limited per admin (ADR-110).
- **Oversight** (P5-11 to P5-13). Dashboard metrics come from live SQL with a labelled revenue basis and conversion funnel. The audit viewer has every documented filter, readable diffs and audited export. The slug blocklist is data with exact and substring rules and leetspeak folding. Changes are audited, the panel reports which existing slugs a new term matches, and a PR check refuses an unreserved public route.

## Acceptance Criteria Verification

The phase exit criteria from `TASKS/PHASE-5-ADMIN-PANEL.md`:

| Criterion | Evidence | Verified |
|---|---|---|
| An admin creates and publishes a template version in the panel and a user builds an invitation on it with no deploy | Node 24 Chromium admin author/publish and user API creation (2026-11-26, `2026-11-26-P5-14-parallel-gate-remediation.md`); `admin-phase5-template-flow.itest.ts` in the 2026-12-16 integration run | Yes |
| Every admin write appears in the audit log with a reason | `admin-phase5-write-audit.itest.ts` and `admin-phase5-template-flow.itest.ts` reconcile 9 + 8 actions against audit rows by actor, action and resource | Yes |
| Admins cannot log in without 2FA | `admin-mfa-session.spec.ts`; `admin-phase5-authorization.spec.ts` rejects a pre-MFA admin token on every mounted admin route | Yes |
| An admin cannot edit a couple's names or photos | `has no invitation content write routes in the real admin module` (`admin-phase5-authorization.spec.ts`); `provides no invitation-content mutation endpoint` (`admin-invitations.spec.ts`) | Yes |
| Phase gate: full local verification (ADR-108, standing in for deferred CI) | `scripts/verify.sh` "all checks passed", 28 / 28 steps, 2026-12-16 (`2026-12-16-P5-14-closeout-verify.md`) | Yes |

## Security Verification

| Category | Method | Result |
|---|---|---|
| Multi-tenancy / IDOR (`docs/SECURITY/05`) | `idor-sweep.itest.ts` (112 cases), the `:id` endpoint gate, the tenant-scope guard; admin bypasses audited in one transaction (`P5-10` records) | Pass. The sweep no longer depends on suite order (`2026-12-16-P5-14-closeout-verify.md`) |
| Privilege escalation | `admin-phase5-authorization.spec.ts` sends anonymous, ordinary-user (with a forged `super_admin` claim) and pre-MFA tokens to every mounted admin route | Pass |
| Payment (`docs/SECURITY/07`) | Refund is server-side only, behind step-up; raw logs gated and audited (P5-07, P5-08) | Pass |
| File upload (`docs/SECURITY/06`) | Template assets go through the existing pipeline; worker ClamAV integration against real clamd | Pass |
| Input handling / XSS (`docs/SECURITY/08`) | Sanitized-field guard across 32 controllers; reasons sanitized before storage; stored HTML escaped in the audit diff | Pass |
| Abuse prevention (`docs/SECURITY/10`) | Admin search limited to 60 per minute per admin (ADR-110); slug blocklist tested both ways, including legitimate Indonesian names | Pass |
| SAST and dependencies | Semgrep, 426 files, 0 findings; `pnpm audit --audit-level=low` clean | Pass |

## Performance Results

| Surface | Target | Measured | Conditions | Met |
|---|---|---|---|---|
| Admin dashboard SQL | Loads quickly on realistic volume (P5-11) | Under the 2 s warm budget on 10,000 orders | `keeps a 10,000-order operational dataset below a two-second warm query budget`, local Postgres 18 | Yes, warm SQL only. Browser load time not measured. |
| Service-layer coverage | Branches 75%, the others 80% (`docs/BACKEND/09`) | Branches 88.36%, lines 95.52%, statements 94.31%, functions 97% | Full combined unit and SQL run, Node 24.18.0 | Yes |

## Deviations from `docs/`

| Deviation | ADR | Document amended |
|---|---|---|
| Refund returns the invitation to `draft` | ADR-019 | Yes, four documents |
| Admin search limited to 60 per minute per admin, shared by the invitation and user controllers | ADR-110 | Yes, `docs/SECURITY/10` |
| Local `scripts/verify.sh` gates stand in for CI | ADR-028, ADR-108 | P0-17 still deferred |

ADR-096 to ADR-110 record Phase 5's decisions.

## Deferred Out of This Phase

- Admin detail for a soft-deleted invitation: the audited lookup finds it, while completeness excludes it. Recorded in `TASKS/BACKLOG.md`; it needs a product decision before archive support.
- `EmailWebhookService` exists but is not wired into the application. Ownership review is in `TASKS/BACKLOG.md`.
- The pinned MinIO image can no longer be pulled from Docker Hub. Local storage integration ran on the checksum-verified official binary. A reproducible distribution is needed before relying on a clean checkout.
- Hosted CI (P0-17) remains deferred.

## What Was Harder Than Expected

Getting verification to be true. In November, several reports covered only part of the suite and looked green. The combined coverage figure of 69.82% was taken before the focused suites landed. Five gates then failed together after the three December lanes merged, and two of those failures were environmental (MinIO, ClamAV). The IDOR sweep also depended on suite order and only failed when it happened to run first.

## What Was Easier Than Expected

Templates without a deploy. Because P0-20 and P2 made templates pure data, P5-04 and P5-05 added no rendering code.

## Risks Identified

- A compromised admin account remains rated very high impact (`docs/SECURITY/01`). It is mitigated by mandatory TOTP, step-up and the per-admin search limit; Phase 6 penetration testing should target it.
- Single-machine verification: on this laptop, workers under full Turbo parallelism can time out (two untouched tests in the third run). That is a reason to complete P0-17 in Phase 6.

## Readiness for the Next Phase

The Phase 6 entry gate is "Phase 5 exit", and it is met. Before shipping, Phase 6 should resolve the MinIO distribution question, add the admin panel to the penetration scope (P6-05 and P6-06) and re-run verification on Linux CI once P0-17 lands. Staging still runs code from before Phase 2 and needs a redeploy (see `TASKS/PROGRESS.md`).
