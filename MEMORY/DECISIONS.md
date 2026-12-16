# Decision Log (ADRs)

Every architectural decision `docs/` left open, and every deviation from what `docs/` decided.

**When to write one**: a decision the specification does not contain; a deviation from the specification (mandatory, per the deviation protocol in `TASKS/00-TASK-CONVENTIONS.md`); a choice that will be questioned later; or a decision **not** to build something.

**When not to**: an implementation detail that is obvious from the code and would not be questioned.

## Format

```
## ADR-NNN — <Title>

| | |
|---|---|
| Date | YYYY-MM-DD |
| Status | Proposed / Accepted / Superseded by ADR-NNN / Rejected |
| Task | <task id> |
| Deciders | |

Context — the situation forcing a choice, and the constraints on it.

Decision — what was chosen, stated plainly.

Alternatives considered — each option, and the specific reason it was not chosen.
This is the section that makes an ADR worth keeping: it tells a future reader
whether their idea was already evaluated or genuinely never considered.

Consequences — what this makes easier, what it makes harder, and what it
forecloses. Include the drawbacks. An ADR listing only benefits will not be
trusted when someone needs to decide whether to revisit it.

Specification impact — none, or: which docs/ file should be amended, and whether it has been.
```

Numbers are sequential and permanent. A superseded ADR stays in place with its status updated and a pointer forward; deleting it destroys the reasoning trail that is the entire point.

---

## Decisions Pending

Decisions `TASKS/` has identified as needing an ADR, listed here so they are not discovered late. Each moves into the log below when made.

| Task | Decision needed | Why it matters |
|---|---|---|
| ~~P0-01~~ | ~~Backend, ORM, frontend, monorepo, queue, storage, image library, payment provider~~ — **decided 2026-09-09**, ADR-004 through ADR-017 | `OQ-01`, `OQ-02`, `OQ-03`, `OQ-04`, `OQ-06`, `OQ-09` answered. Supersedes ADR-002 |
| ~~P0-13~~ | ~~403 versus 404 for another user's resource~~ — **decided 2026-09-09**, ADR-018: 404 | `PG-01` resolved; four documents amended |
| ~~P5-08~~ | ~~Refund target status~~ — **decided 2026-09-09**, ADR-019: `draft` | `PG-14` resolved; four documents amended |
| ~~P3-01~~ | ~~Is the `custom_domain` addon sellable before the feature exists~~ — **decided 2026-09-09**, ADR-022: seeded inactive | `PG-05` resolved |
| ~~P1-15 / P5-04~~ | ~~Template version upgrade as a distinct endpoint~~ — **decided 2026-09-09**, ADR-021: yes, separate endpoint | `PG-16` resolved |
| ~~P5-09~~ | ~~How content gets reported for moderation~~ — **decided 2026-09-09**, ADR-021: a rate-limited public report endpoint that flags rather than hides | Gives the admin queue a real source |
| P0-18 | Where secrets live per environment | Narrowed by ADR-015 (single VPS): the practical choice is a file-based store on the host versus a managed secrets service |
| P1-01 | Breached-password check: fail open or fail closed | Failing closed blocks legitimate registration during a third-party outage; failing open weakens the control silently |
| P1-07 | Rate limiting behaviour when Redis is unavailable | Fail open means no limiting at all; fail closed means no logins at all. The answer may differ per policy. Sharpened by ADR-009: Redis now also carries the job queue |
| P1-08 | Account deletion while an invitation is published | `OQ-11`. A legal question as much as a product one |
| ~~P1-13~~ | ~~Encryption at rest for `invitation_bank_accounts.account_number`~~ — **decided 2026-09-09**, ADR-025: no column encryption; storage-level encryption plus integrity controls | `OQ-10` resolved. The reframing added R16 and a mandatory owner notification |
| P3-01 | Package and addon pricing; free draft quota | `OQ-05`. Nothing can launch on placeholders |
| P4-05 | CAPTCHA activation threshold | Vendor decided (ADR-011: Turnstile); the traffic threshold that switches it on is still open |
| P6-13 | Which kill-switches exist as feature flags | `docs/SECURITY/12` § Containment assumes they exist |
| P7-01 | Custom domain TLS: Caddy on-demand TLS at the origin, or Cloudflare SSL for SaaS | ADR-015 chose Caddy partly to keep this option free; revisit when the feature is scheduled |

---

## Log

### ADR-001 — Single canonical documentation language: English

| | |
|---|---|
| **Date** | 2026-09-09 |
| **Status** | Accepted |
| **Task** | — (pre-implementation) |
| **Deciders** | Project owner |

**Context** — The specification was originally written in Bahasa Indonesia (`docs/`), then fully translated into English (`docs-en/`), producing two parallel, structurally identical sets.

**Decision** — The Indonesian `docs/` directory was deleted and `docs-en/` was renamed to `docs/`. There is now exactly one canonical documentation set, in English.

**Alternatives considered** — Maintaining both sets in parallel: rejected because every future edit would need to land twice, and the two would drift in exactly the places where precision matters most (schema, contracts, security rules). Keeping only Indonesian: rejected because the wider tooling and library ecosystem the implementation will draw on is English-language, and mixed-language cross-references are harder to follow than a single language either way.

**Consequences** — One source of truth, no synchronization cost. Application code, comments and engineering documentation are English going forward. This does **not** change the product's end-user language: user-facing copy — buttons, error messages, emails, the invitation itself — remains Bahasa Indonesian per `docs/UI-UX/00-DESIGN-DIRECTION.md` § Tone of Voice. A contributor who reads only Indonesian now needs help with the specification, which is a real cost accepted deliberately.

**Specification impact** — None; this describes `docs/` itself.

---

### ADR-002 — Stack not yet chosen

| | |
|---|---|
| **Date** | 2026-09-09 |
| **Status** | **Superseded by ADR-004 through ADR-017** (2026-09-09) |
| **Task** | — (pre-implementation) |
| **Deciders** | Project owner |

**Context** — `docs/ARCHITECTURE/00` through `03` describe the system shape — modular monolith, layered `Controller → Service → Repository`, PostgreSQL, Redis — in a framework-agnostic way, giving illustrative examples (NestJS, Laravel, FastAPI; React, Next.js) without committing.

**Decision** — No concrete framework or library choice has been made. This is deliberately left open pending confirmation before Phase 0 implementation begins.

**Alternatives considered** — Choosing during specification authoring: rejected because the specification's value is that it constrains the shape of the system without constraining the team's tooling, and a stack chosen without the person who will maintain it is a stack that gets rewritten.

**Consequences** — `P0-01` could not start until this was answered, and `P0-01` blocked the rest of Phase 0. Answered on 2026-09-09 by ADR-004 through ADR-017, which record the full stack. This entry stays in place because the reasoning for *deferring* the choice — that a stack chosen without the person who will maintain it gets rewritten — remains the reason the decision was made deliberately rather than during specification authoring.

**Specification impact** — `CLAUDE.md` and `AGENTS.md` § Dev environment still carry placeholder guidance and must be filled in with real commands as part of `P0-01`.

---

### ADR-003 — Establish `TASKS/` and `MEMORY/` as the execution and record layers

| | |
|---|---|
| **Date** | 2026-09-09 |
| **Status** | Accepted |
| **Task** | `P0-24` |
| **Deciders** | Project owner |

**Context** — `docs/` contains 121 documents describing what to build and why, and `docs/PLAN/16-IMPLEMENTATION-ROADMAP.md` gives a 48-line phase outline. Between "here is the complete specification" and "here is the phase list" there was nothing that said what to do first, what blocks what, or how a piece of work is judged finished. `MEMORY/` existed with a `STATE.md` snapshot and an append-only `LOG/`, which recorded history but had no forward-looking counterpart and no per-task discipline.

**Decision** — Add `TASKS/` as the execution layer: task conventions with a global Definition of Done, eight phase files covering 133 tasks, a progress board, and a backlog of open questions and specification gaps. Restructure `MEMORY/` into the record format used by the project owner's `zed-auth` repository: an index, a changelog, this decision log, `records/` (one file per completed task), `specs/` (feature specs written before implementation), and `templates/`.

Two structural consequences of the restructure:

- `MEMORY/LOG/` becomes `MEMORY/records/`, with the existing entry migrated unchanged.
- `MEMORY/STATE.md` is **removed**, and `TASKS/PROGRESS.md` becomes the single status board.

**Alternatives considered** — Keeping the roadmap as the only plan: rejected because a 48-line outline cannot express dependencies, and the two hard ordering constraints in `docs/PLAN/16` § Critical Dependencies were stated in prose where they are easy to skip. Keeping `MEMORY/STATE.md` alongside `TASKS/PROGRESS.md`: rejected because two status snapshots drift, and then neither is trusted; the reference repository does not have one either. Putting feature specs in `TASKS/specs/`: rejected in favour of `MEMORY/specs/`, so that everything written *about* a task lives in one folder.

**Consequences** — Every task now carries its specification references, its Definition of Done, and its abuse cases, which makes the security requirements in `docs/SECURITY/` checkable per task rather than only at the pre-launch sweep. The cost is real: `TASKS/` and `MEMORY/` must be updated in the same commit as the work, and a plan that goes stale is worse than none. `CLAUDE.md` and `AGENTS.md` were amended to describe the new structure, since they previously instructed agents to write to `MEMORY/STATE.md` and `MEMORY/LOG/`.

Writing the plan against the specification surfaced 17 specification gaps and 13 open questions, recorded in `TASKS/BACKLOG.md`. Two of them are contradictions between documents that would have become bugs: `PG-01` (403 versus 404 for another user's resource, where `docs/API/00` contradicts itself and `docs/SECURITY/04`, `05`, `CLAUDE.md` and `docs/TESTING/04` all say 404) and `PG-14` (a refund sends the invitation to `draft` per `docs/PLAN/02` and to `paid` per `docs/BACKEND/05` — the difference being whether a refunded customer keeps the ability to republish for free).

**Specification impact** — None to `docs/` yet. Fourteen amendments are owed by the tasks that resolve the gaps; they are tracked in `TASKS/PROGRESS.md` § Specification Amendments Owed so the debt is visible rather than buried in phase files.

### ADR-004 — Backend: TypeScript on Node.js with NestJS

| | |
|---|---|
| **Date** | 2026-09-09 |
| **Status** | Accepted |
| **Task** | `P0-01` |
| **Deciders** | Project owner |

**Context** — `docs/ARCHITECTURE/03` and `docs/BACKEND/00` name NestJS, Laravel and Django-DRF as acceptable, and require: a DI/service layer, schema validation that rejects unknown fields, a queue with retry and a dead-letter queue, and a safe image pipeline. `docs/PLAN/00` § Constraints assumes 1-3 engineers.

**Decision** — TypeScript on Node.js LTS, with **NestJS 12** as the backend framework, in one monorepo with the frontends.

*Version correction (2026-09-09, `P0-02`)*: this ADR originally named Node 22 LTS. Node 24 is the active LTS and 22 is in maintenance, so the pin is **Node 24 LTS** (`.nvmrc`, `engines`). A version correction inside an accepted decision, not a change of decision.

**Alternatives considered**

- **Go** — the project owner's `zed-auth` repository is a substantial Go service, so the skill is demonstrated, and Go's resource profile per instance is better. Rejected for one specific reason: this product's architectural centre is the template system, where the canonical field-path registry and the dot-notation resolver must behave **identically** in the backend's publish validation (`docs/BACKEND/03` § Validating Completeness) and in the frontend's editor checklist and renderer (`docs/FRONTEND/03`, `docs/FRONTEND/04`). `docs/FRONTEND/03` says outright that the schema should be "shared/generated from a single source if the stack allows it". In a Go backend that logic is written twice and kept in step by discipline; in one language it is a single package that cannot drift. For a 1-3 person team that is worth more than the runtime efficiency.
- **Laravel / Django-DRF** — both fit the layered architecture, but the frontend is React under any reading of `docs/FRONTEND/07`, so these add a second language without removing the first.
- **Fastify or plain Express instead of NestJS** — lighter, but `docs/ARCHITECTURE/01` prescribes twelve domain modules with strict `Controller → Service → Repository` layering and constructor injection (`docs/BACKEND/02` § Dependency Injection). NestJS supplies exactly that structure; hand-rolling it is work with no product output.

**Consequences** — One language across API, workers, three frontends and the shared packages. `packages/schema` becomes literally shared code rather than a convention. NestJS brings decorators and module metadata, which `docs/BACKEND/00` cautions against relying on in security-critical paths — so authorization stays explicit in the service layer (`P0-11`, `P1-06`) rather than being expressed as a decorator that is easy to omit. Node's single-threaded runtime makes CPU-bound image work a real risk, which is why `docs/BACKEND/04` § Resource Isolation already puts media processing in a separate, resource-capped worker pool (ADR-010).

**Specification impact** — None. `docs/BACKEND/00` lists NestJS first among its examples. `CLAUDE.md` and `AGENTS.md` § Dev environment updated with the real toolchain.

---

### ADR-005 — Monorepo with pnpm workspaces and Turborepo

| | |
|---|---|
| **Date** | 2026-09-09 |
| **Status** | Accepted |
| **Task** | `P0-01`, `P0-02` |
| **Deciders** | Project owner |

**Context** — `docs/FRONTEND/00` § Project Structure assumes shared packages (`ui`, `template-renderer`, `api-client`, `schema`). `docs/FRONTEND/04` requires one renderer used by the editor preview, the public page and the catalogue demo. `docs/ARCHITECTURE/02` allows one repository or three.

**Decision** — A single repository, pnpm workspaces for dependencies, Turborepo for task orchestration and caching.

```
apps/       api  worker  web-app  public-invite  admin
packages/   schema  template-renderer  ui  api-client  config
```

**Alternatives considered** — Separate repositories per surface: rejected because the renderer and the field-path schema would become published packages with a version-bump cycle between "change the schema" and "the editor sees it", which is friction paid on every template change. npm or yarn workspaces: pnpm chosen for strict `node_modules` isolation, which prevents a package importing a dependency it never declared — a real source of "works locally, fails in the container".

**Consequences** — One lockfile, one CI pipeline, atomic changes across API and frontend. The repository grows large and a naive CI runs everything on every change; Turborepo's affected-package filtering is what keeps that in check, and it has to be configured correctly from the start or it becomes a slow pipeline nobody trusts.

**Specification impact** — None; matches `docs/FRONTEND/00` § Project Structure.

---

### ADR-006 — Frontends: Next.js for the app and public invitation, Vite SPA for admin

| | |
|---|---|
| **Date** | 2026-09-09 |
| **Status** | Accepted |
| **Task** | `P0-01`, `P0-22` |
| **Deciders** | Project owner |

**Context** — `docs/FRONTEND/07` rules out a pure client-side SPA for the public invitation: sharing bots scrape `og:*` without executing JavaScript, so the page must be server-rendered with per-invitation metadata and on-demand cache invalidation. `docs/ARCHITECTURE/02` requires three logically separate surfaces. `docs/SECURITY/02` puts the admin panel behind its own trust boundary, and `docs/UI-UX/15` makes it desktop-first with no SEO requirement.

**Decision** — **Next.js 16** (App Router) with **React 19** for `web-app` and `public-invite`. **Vite 8 + React** for `admin`.

**Alternatives considered**

- Next.js for all three: simpler, one toolchain. Rejected narrowly — the admin panel needs no server rendering, and shipping it as static files served by the reverse proxy means the admin host runs no Node process at all. That is a smaller attack surface on the surface `docs/SECURITY/01` rates highest-impact if compromised, and a faster build for the surface iterated on most during Phase 5.
- Nuxt/Vue: equivalent capability. React chosen because `docs/UI-UX/06` names shadcn/ui and `docs/FRONTEND/05` names `@dnd-kit`, both React, and the specification's examples are React throughout.
- Astro for the public invitation: excellent for content pages, but the invitation needs client-side interactivity (countdown, RSVP, gallery, personalization) and shares the renderer with the editor, so the island model buys little here.

**Consequences** — Two frontend toolchains instead of one, a real cost for a small team. The shared packages absorb most of it: `ui` and `template-renderer` are plain React and build once. The public invitation's JavaScript budget (`docs/FRONTEND/09`, about 150KB gzip) is reachable only with per-template code splitting, which constrains how `P2-03`'s section components are imported.

**Specification impact** — None.

---

### ADR-007 — Database access: Drizzle ORM with drizzle-kit migrations

| | |
|---|---|
| **Date** | 2026-09-09 |
| **Status** | Accepted |
| **Task** | `P0-01`, `P0-06` |
| **Deciders** | Project owner |

**Context** — `docs/DATABASE/` contains literal `CREATE TABLE` statements that migrations must match "exactly unless there's a documented reason to deviate" (`CLAUDE.md`). Those statements use partial unique indexes (`WHERE deleted_at IS NULL`), typed array columns (`VARCHAR(40)[]`), `CHECK` constraints, `JSONB`, and an `INET` column on `audit_logs`. `docs/ARCHITECTURE/04` requires migrations to run as a separate pre-rollout step supporting expand-contract.

**Decision** — **Drizzle ORM 0.45.x** with **drizzle-kit** for schema definition and migration generation.

**Alternatives considered**

- **Prisma** — better tooling, larger community, the obvious default. Rejected on schema fidelity: partial unique indexes and `CHECK` constraints are not expressible in the Prisma schema and must be hand-written into migration SQL the schema file then does not describe; `String[]` maps to `text[]` rather than `varchar(40)[]`; `INET` requires `Unsupported()`, which makes the column unselectable through the client. Every one of those is a place where the code stops matching `docs/DATABASE/`, which is the one thing these migrations are supposed to guarantee.
- **TypeORM** — expressive enough, but its migration generation is less predictable and its query builder makes an unscoped find easy to write, which works against `P0-11`'s goal of making the un-tenanted query hard to write.
- **Raw SQL with a thin query layer** — maximum fidelity, no type safety across twenty-plus tables. Too costly for a small team at this schema size.

**Consequences** — The schema file reads close to the SQL in `docs/DATABASE/`, and `drizzle-kit generate` emits reviewable SQL, so "migrations match the documents" is checkable by eye. Drizzle's ecosystem is smaller than Prisma's and it has no equally mature Studio; `drizzle-kit studio` plus a normal SQL client covers it. Drizzle keeps `where(eq(invitations.ownerId, userId))` visible at the call site, which suits `P0-11`.

**Specification impact** — None.

---

### ADR-008 — Zod as the single validation vocabulary

| | |
|---|---|
| **Date** | 2026-09-09 |
| **Status** | Accepted |
| **Task** | `P0-01`, `P0-20` |
| **Deciders** | Project owner |

**Context** — `docs/BACKEND/03` shows Zod schemas and requires the validation schema to double as the accepted-field whitelist, rejecting unknown fields. `docs/FRONTEND/03` wants client validation aligned with the server's, ideally from one source. `docs/DATABASE/03` requires `template_versions.sections` to be validated against a fixed schema before any write.

**Decision** — **Zod 4.5.x** (minor version advanced to 4.6.x for security remediation by ADR-107), living in `packages/schema`, as the single vocabulary for HTTP request validation in NestJS (through a Zod validation pipe), the template section and theme schema, the canonical field-path registry, and client-side form validation.

**Alternatives considered** — `class-validator` (the NestJS default): rejected because its decorators are not shareable with the frontend and its whitelist behaviour is configuration rather than the schema itself. JSON Schema with a validator: portable across languages, but that portability only pays if the backend is not TypeScript, which ADR-004 settled.

**Consequences** — One definition of every request shape, imported by both sides, so the editor's inline validation and the API's rejection cannot drift. Strict mode everywhere makes mass-assignment protection the default rather than a rule to remember (global DoD item 4). The risk is a package that becomes a dumping ground: it holds schemas and the field registry only, never business logic.

**Specification impact** — None; `docs/BACKEND/03`'s examples are already Zod.

---

### ADR-009 — Queue and workers: BullMQ on Redis

| | |
|---|---|
| **Date** | 2026-09-09 |
| **Status** | Accepted |
| **Task** | `P0-01`, `P0-15` |
| **Deciders** | Project owner |

**Context** — `docs/ARCHITECTURE/07` names "a Redis-based BullMQ/Sidekiq-equivalent, or a managed SQS", and requires per-job retry policies, exponential backoff, a dead-letter queue, scheduled cron jobs, and separate worker pools by load category (`docs/BACKEND/08`).

**Decision** — **BullMQ 6.3.x** on the same Redis used for cache and rate limiting, with three worker pools — `worker-media`, `worker-general`, `worker-cron` — as separate processes from one `apps/worker` codebase.

**Alternatives considered** — Managed SQS: better durability guarantees, but adds a cloud dependency the single-VPS deployment (ADR-015) does not otherwise need, and its delayed-job and cron support is weaker. pg-boss (jobs in PostgreSQL): attractive because it removes a moving part and gives transactional enqueue, but it puts queue polling load on the primary database — the exact resource the caching architecture exists to protect during a spike.

**Consequences** — Redis becomes load-bearing for cache, rate limiting and jobs, so its persistence configuration and memory limit matter more than a pure cache's would, and its failure mode needs a decision per subsystem (`P1-07`). Job payloads carry the `request_id` for the correlation `docs/DEVOPS/05` wants. BullMQ's repeatable jobs cover the cron schedule in `docs/BACKEND/08`, with a leader lock so a second worker instance does not double-run the daily expiry job.

**Specification impact** — None.

---

### ADR-010 — Media pipeline: sharp with ClamAV in an isolated worker

| | |
|---|---|
| **Date** | 2026-09-09 |
| **Status** | Accepted |
| **Task** | `P0-01`, `P1-18` |
| **Deciders** | Project owner |

**Context** — `docs/SECURITY/06` requires magic-byte validation, dimension limits, decompression-bomb protection with strict memory and time limits, complete EXIF stripping, and malware scanning, with transformation running in an isolated process (`docs/BACKEND/04` § Resource Isolation).

**Decision** — **sharp 0.35.x** (libvips) for decode, resize and WebP variant generation, with `limitInputPixels` and explicit concurrency and cache caps; **ClamAV** as a sidecar container for scanning; magic-byte inspection at the synchronous stage; all of it in the `worker-media` pool under hard container CPU and memory limits.

**Alternatives considered** — ImageMagick: broader format support, a correspondingly broader CVE history, and slower. Cloud image services (Cloudinary, imgix): they would remove this task entirely, but the uploaded file must be scanned and EXIF-stripped before it leaves the trust boundary, and `docs/PLAN/11` § CDN & Delivery specifies pre-generated variants at upload rather than on-the-fly transformation — so the service's main advantage does not apply here.

**Consequences** — `docs/SECURITY/06`'s eleven layers map onto concrete library calls, and `limitInputPixels` plus the container memory cap is the decompression-bomb defence rather than a hope. ClamAV costs roughly a gigabyte of RAM for its signature database, a real line item on a single VPS, accounted for in ADR-015. sharp ships platform-specific binaries, so the Docker build must not copy `node_modules` across architectures.

**Specification impact** — None.

---

### ADR-011 — Storage, CDN and edge: Cloudflare R2 with Cloudflare in front

| | |
|---|---|
| **Date** | 2026-09-09 |
| **Status** | Accepted |
| **Task** | `P0-01`, `P0-16`, `P3-12` |
| **Deciders** | Project owner |

**Context** — `docs/ARCHITECTURE/05` requires S3-compatible private buckets served through a CDN with origin access control, immutable long-TTL media, and cross-region backup. `docs/ARCHITECTURE/06` makes CDN caching of the public page central to surviving the wedding-day spike (R3). `docs/PLAN/00` § Constraints demands cheap-when-idle infrastructure. `docs/SECURITY/10` wants an adaptive CAPTCHA.

**Decision** — **Cloudflare R2** for `user-media` and `template-assets`, **Cloudflare CDN** in front of the public invitation and media, **Cloudflare Turnstile** for the adaptive CAPTCHA, and Cloudflare DNS for the wildcard record. **MinIO** locally for parity.

**Alternatives considered** — AWS S3 with CloudFront, the default, rejected on one number: this product's traffic is hundreds of guests each loading a photo gallery, concentrated into a few days — egress-heavy, unpredictable, and the least budgetable line on S3. R2 charges no egress fee, which turns the scariest cost in the model into a fixed one. Self-hosted MinIO in production: cheapest, but media durability becomes the operator's problem, and `docs/ARCHITECTURE/09` requires backups in a different account or region, which self-hosting on the same VPS structurally cannot provide.

**Consequences** — One vendor covers object storage, CDN, DNS, WAF and CAPTCHA. That reduces moving parts and concentrates risk: a Cloudflare outage takes out media, edge cache and the challenge at once, which belongs in `docs/PLAN/18` as a new entry. R2 is S3-compatible, so the `StoragePort` in `P0-16` keeps a move to S3 a configuration change. R2 also gives database backups a home at a different provider entirely, satisfying `docs/ARCHITECTURE/09` § Backup more strongly than a second AWS region would.

**Specification impact** — `docs/PLAN/18-RISK-REGISTER.md` gains R13 (single-vendor edge dependency).

---

### ADR-012 — Payment provider: Midtrans for the MVP

| | |
|---|---|
| **Date** | 2026-09-09 |
| **Status** | Accepted — commercial terms to be confirmed by the project owner |
| **Task** | `P0-01`, `P3-03` |
| **Deciders** | Project owner |

**Context** — `docs/PLAN/00` § MVP Scope requires at least one local gateway, naming Midtrans and Xendit. `docs/PLAN/01` FR-5.3 requires virtual account, e-wallet and QRIS. `docs/SECURITY/07` requires signature-verified webhooks and minimal PCI scope.

**Decision** — **Midtrans**, integrated through the Snap redirect or embedded widget, behind the `PaymentGatewayPort` from `P3-03`.

**Alternatives considered** — **Xendit**: comparable coverage, arguably better developer documentation and a cleaner API surface. The two are close enough that the decision is commercial — settlement period, MDR per method, onboarding requirements for the business entity — and those are the project owner's numbers, not an engineering judgement. Midtrans is chosen as the default because `docs/SECURITY/07` already documents its signature algorithm (SHA-512 over `order_id + status_code + gross_amount + server_key`), so the specification and the implementation start aligned, and because Snap's payment-method coverage for Indonesian consumers is the broadest at MVP scale.

**Consequences** — All card entry happens on Midtrans's surface, keeping PCI scope at its lightest (`docs/SECURITY/07` § PCI-DSS Scope). The webhook signature implementation follows Midtrans's official documentation, not the illustration in the specification. Because the provider sits behind a port (`docs/BACKEND/01`, mitigation for R9), switching to Xendit later is an adapter plus a webhook route, not a redesign — which is what makes accepting a commercial decision under uncertainty safe here.

**Specification impact** — None.

---

### ADR-013 — Transactional email: Resend with React Email templates

| | |
|---|---|
| **Date** | 2026-09-09 |
| **Status** | Accepted |
| **Task** | `P0-01`, `P4-06` |
| **Deciders** | Project owner |

**Context** — `docs/PLAN/13` names SES, SendGrid and Mailgun as examples and requires centrally stored templates changeable without a deploy. `docs/BACKEND/07` requires a swappable `EmailPort`. Account verification and password reset both depend on delivery, and a password reset email is a phishing target, so SPF, DKIM and DMARC matter.

**Decision** — **Resend** as the MVP provider behind `EmailPort`, with templates authored as **React Email** components in `packages/ui`.

**Alternatives considered** — **Amazon SES**: materially cheaper at volume and the right answer later, but it starts in a sandbox requiring a production-access request, and its templating and deliverability tooling are thinner. At MVP volumes the cost difference is a few dollars a month and the setup difference is a day. **MJML** for templates, as `docs/BACKEND/07` illustrates: a fine choice, but React Email keeps templates in the same language and component library as the rest of the product and renders in tests without a separate toolchain.

**Consequences** — Email templates live in the monorepo and ship with a deploy, which is a partial deviation from `docs/PLAN/13`'s "changeable without a deploy" intent — accepted because the deploy is a container rebuild on the same VPS, not a release process, and typed templates catch a missing variable at build time rather than in a customer's inbox. The `EmailPort` keeps the SES migration cheap when volume justifies it. SPF, DKIM and DMARC are configured on the sending domain as part of `P4-06`, and verified from staging before any real user receives a verification email.

**Specification impact** — `docs/BACKEND/07` § Email Templates mentions `templates/email/*.mjml` as an example; the intent (centralized, not inline HTML) is preserved. No amendment needed, since the document presents it as an example rather than a requirement.

---

### ADR-014 — Maps: MapLibre in the editor, static image and deep link on the public page

| | |
|---|---|
| **Date** | 2026-09-09 |
| **Status** | Accepted |
| **Task** | `P0-01`, `P1-24`, `P2-03` |
| **Deciders** | Project owner |

**Context** — `docs/PLAN/04` § F5 requires an address input with an interactive pin producing coordinates. `docs/UI-UX/14` requires the public page to show a map and an "Open in Google Maps" button. `docs/FRONTEND/09` sets a public-page JavaScript budget of roughly 150KB gzip and an LCP target under 2.5s on 4G.

**Decision** — Two different treatments for two different surfaces:

- **Editor** (authenticated, low volume): **MapLibre GL JS 6.x** with an OpenStreetMap-based tile source for the pin picker, optionally with a paid geocoding autocomplete for address search.
- **Public invitation** (unauthenticated, high volume): **no map SDK at all**. A lazily-loaded static map image plus an "Open in Google Maps" deep link built from the stored coordinates.

**Alternatives considered** — Google Maps JS API on both surfaces: the best place data in Indonesia by a wide margin, which matters when a user is searching for a venue by name — hence keeping a Google-quality autocomplete as an option in the editor. Rejected for the public page on two grounds that point the same way: an embedded map SDK is one of the heaviest things a page can load, against a 150KB budget on a mid-range Android over 4G; and it bills per map load on the one surface whose traffic is unpredictable and unbounded. Leaflet instead of MapLibre: lighter, but MapLibre's vector tiles give a better pin-picking experience for the same integration effort.

**Consequences** — Guests get a fast page and a button that opens the map application they already have, which is what they were going to do anyway. The editor keeps a real interactive picker where its cost is bounded by the number of couples, not the number of guests. Two map integrations exist instead of one, and the static-image provider is a small extra dependency.

**Specification impact** — None; `docs/UI-UX/14` asks for a map section and an "Open in Google Maps" button, both of which this satisfies.

---

### ADR-015 — Hosting: a single VPS with Docker Compose and Caddy

| | |
|---|---|
| **Date** | 2026-09-09 |
| **Status** | Accepted |
| **Task** | `P0-01`, `P0-23`, `P3-11` |
| **Deciders** | Project owner |

**Context** — `docs/ARCHITECTURE/08` describes the production topology without naming a provider. `docs/PLAN/00` § Constraints requires infrastructure that is cheap when idle and cheap to scale during spikes, with a 1-3 person team. `docs/PLAN/10` requires wildcard subdomain routing under a wildcard certificate, and Phase 7 requires per-domain certificates for custom domains.

**Decision** — A **single VPS** in Singapore or Jakarta running the whole stack under **Docker Compose** — API, worker pools, `web-app`, `public-invite`, PostgreSQL 16, Redis 7, ClamAV — behind **Caddy** as the origin reverse proxy, with Cloudflare in front (ADR-011). The `admin` SPA is served as static files by Caddy. Deployment is pull-based: the host fetches and restarts its own services, so nothing outside the network holds a credential to the machine.

**Alternatives considered**

- **Managed container platform** (Cloud Run, ECS, Fly): better autoscaling, but the load profile here is a spiky read path already absorbed by the CDN, and the write path is small. Paying platform complexity for autoscaling the cache does not fit the budget constraint.
- **Kubernetes**: rejected outright at this team size, which `docs/ARCHITECTURE/00` § Non-Goals anticipates by choosing a modular monolith.
- **Managed PostgreSQL**: genuinely tempting, because it makes point-in-time recovery someone else's job — and `docs/ARCHITECTURE/09` requires PITR with a 4-hour RTO. Self-hosting means WAL archiving to R2 and a restore drill that must actually be performed (`P6-12`). Revisit if the drill proves painful; the cost difference is small next to a failed restore.
- **nginx** instead of Caddy: `docs/DEVOPS/03`'s example config is nginx-flavoured but explicitly indicative. Caddy is chosen for automatic certificate management, including **on-demand TLS** — which is what makes Phase 7's per-domain custom-domain certificates a configuration rather than a project, and keeps that path free rather than requiring a paid Cloudflare tier.

**Consequences** — One machine is a single point of failure, which does not meet `docs/ARCHITECTURE/08`'s implied redundancy or `docs/ARCHITECTURE/09`'s RTO in the worst case. That is an accepted, recorded risk for the MVP, mitigated by: the CDN continuing to serve cached invitation pages through an origin outage (which is the failure that would hurt most, on a wedding day), nightly backups plus WAL archiving to R2 at a different provider, and a documented rebuild runbook. It must be re-evaluated before the product carries weddings it cannot afford to disappoint. PgBouncer is deferred until there is more than one API instance — `docs/ARCHITECTURE/04` recommends it for connection spikes from serverless or many workers, which this topology does not have.

**Specification impact** — `docs/PLAN/18-RISK-REGISTER.md` gains R14 (single-host deployment, no redundancy at MVP).

---

### ADR-016 — Testing and CI toolchain

| | |
|---|---|
| **Date** | 2026-09-09 |
| **Status** | Accepted |
| **Task** | `P0-01`, `P0-17`, `P0-19` |
| **Deciders** | Project owner |

**Context** — `docs/TESTING/00` sets the pyramid and names Jest/Vitest, Supertest, Playwright, k6 and ZAP as indicative tools. `docs/TESTING/02` requires integration tests against real PostgreSQL and Redis containers rather than mocks. `docs/BACKEND/09` sets an 80% service-layer coverage gate. `docs/SECURITY/11` sets the SAST, dependency and DAST cadence.

**Decision** — **Vitest 5.x** for unit and integration tests across every package, **Testcontainers** for real PostgreSQL and Redis, **Supertest** for HTTP-level integration, **Playwright 1.63.x** for E2E, **MSW** for mocking external services, **axe-core** for accessibility assertions, **k6** for load testing. CI on **GitHub Actions**, with **Semgrep** for SAST, **Renovate** for dependency updates, and **OWASP ZAP** against staging.

**Alternatives considered** — Jest: the NestJS default, but the frontend packages are Vite-based and one runner across the monorepo is worth more than the framework default. A shared PostgreSQL service container instead of Testcontainers: faster, but tests then share state, and `docs/TESTING/02` requires per-test isolation.

**Consequences** — One test runner and one configuration style across the monorepo. Testcontainers makes integration tests slower and requires Docker in CI; that cost buys tests that exercise the actual constraints — the partial unique index, the `CHECK`, the cascade — which `P0-07` through `P0-10` explicitly test for rather than assume. The harness must fail loudly when no database is reachable rather than skipping, which `P0-19` names as a Definition of Done item because a green suite that ran nothing is a false statement everyone acts on.

**Specification impact** — None.

---

### ADR-017 — Observability toolchain

| | |
|---|---|
| **Date** | 2026-09-09 |
| **Status** | Accepted |
| **Task** | `P0-01`, `P0-12`, `P6-10` |
| **Deciders** | Project owner |

**Context** — `docs/DEVOPS/06` requires structured JSON logs with `request_id` correlation and redaction enforced by the logger rather than by developer discipline. `docs/DEVOPS/05` lists the metrics to dashboard, and `docs/DEVOPS/07` the alerts. `docs/FRONTEND/08` requires client error tracking with context and without sensitive fields.

**Decision** — **Pino 10.x** for structured logging, using its `redact` paths for the field list in `docs/DEVOPS/06`; **OpenTelemetry** for trace context propagated into job payloads; **Prometheus + Grafana** on the same host for metrics and dashboards; **Sentry** for backend and frontend error tracking; an external uptime service for the synthetic checks `docs/DEVOPS/05` requires from outside the infrastructure.

**Alternatives considered** — A hosted observability platform (Datadog, Better Stack, Grafana Cloud): less to operate, but the cost model does not suit a budget-constrained MVP, and self-hosted Prometheus and Grafana on an existing host is close to free. Winston instead of Pino: Pino's declarative redaction is the deciding feature — `docs/DEVOPS/06` is explicit that redaction cannot depend on each developer remembering, and a logger that redacts by configuration is the only way to make that true.

**Consequences** — Redaction is enforced at the logger, so `P6-11`'s audit is a verification rather than a search. Self-hosted Prometheus and Grafana on the same VPS means monitoring dies with the host it monitors — which is exactly why the external synthetic checks are not optional. Sentry's client SDK must be configured to scrub the fields `docs/FRONTEND/08` names, since a client error payload can otherwise carry the invitation content that caused it.

**Specification impact** — None.

---

### ADR-018 — A non-owner's request returns 404, never 403

| | |
|---|---|
| **Date** | 2026-09-09 |
| **Status** | Accepted |
| **Task** | `P0-13` — resolves `PG-01` |
| **Deciders** | Project owner |

**Context** — `docs/API/00-API-STANDARDS.md` documented **both** answers for the same case. Its 403 row read "including the IDOR-prevention case: the resource exists but isn't the user's", while its 404 row read "also used to hide the existence of another user's resource". Everything else in the specification said 404: `docs/SECURITY/04` § Example Pseudocode, `docs/SECURITY/05` § Mandatory Checklist, `docs/TESTING/04` ("not a 403 that confirms the resource's existence"), and `CLAUDE.md`'s non-negotiable rules. `docs/API/05` § Error Cases then specified 403 for uploading to another user's invitation, and `docs/SECURITY/11` hedged with "a consistent 403/404".

Left unresolved, this would have been decided endpoint by endpoint by whoever wrote each one, which is how a system ends up with an oracle: any endpoint answering 403 tells an attacker the identifier they guessed is real.

**Decision** — **404 for any resource that exists but does not belong to the current user.** 403 is reserved for cases where the resource identity is not the question: a role the caller does not have (`/admin/*`), or an action gated on `email_verified`.

**Alternatives considered** — 403 with a generic body, on the argument that it is semantically honest and that the resource identifier was usually guessed rather than discovered. Rejected because semantic honesty here is precisely the leak: `docs/SECURITY/05` is the project's stated zero-tolerance area, `docs/PLAN/00` § Success Metrics sets zero cross-tenant incidents as a launch metric, and a status code that differentiates is a slow enumeration channel that no rate limit fully closes. The cost is a slightly less informative error for a legitimate user who somehow reaches another user's URL — a case that does not occur in normal use.

**Consequences** — The repository layer returns null rather than a row for a non-owner (`P0-11`), so the service cannot accidentally return 403: the information needed to do so never reaches it. `P6-01`'s IDOR sweep treats any 403 as a finding. Debugging a genuine permission problem is marginally harder, mitigated by logging the distinction server-side where only operators can see it.

**Specification impact** — Amended: `docs/API/00` (status table plus a new "403 vs 404" section), `docs/API/05` (error cases), `docs/SECURITY/01` (threat model wording), `docs/SECURITY/11` (sweep criterion now names 404 and calls a 403 a finding).

---

### ADR-019 — A refund returns the invitation to `draft`

| | |
|---|---|
| **Date** | 2026-09-09 |
| **Status** | Accepted |
| **Task** | `P5-08` — resolves `PG-14` |
| **Deciders** | Project owner |

**Context** — Three documents disagreed about the state an invitation lands in after an admin refund. `docs/PLAN/02` BR-5.4 said `paid → draft`, with a published invitation unpublished. `docs/BACKEND/05` § Refund set a published invitation to `paid`. `docs/BACKEND/09` hedged with "reverts to `draft`/the correct status". The difference is not cosmetic: an invitation left at `paid` can be republished at any time without paying again, so under that reading the platform returns the customer's money and leaves them the product.

**Decision** — A refund sets the invitation to **`draft`**, from whatever state it held, including directly from `published`. The public page stops being served immediately, with the cache invalidated rather than left to expire. All invitation data is preserved, and the user may create a new order whenever they want.

**Alternatives considered**

- **`paid`** (the `docs/BACKEND/05` reading): defensible only if refunds were expected to be goodwill gestures where the customer keeps access. Nothing in `docs/PLAN/09` or `docs/API/09` suggests that; a refund there is an admin correction, and `docs/PLAN/06`'s lifecycle diagram draws the refund arrow into `draft`.
- **A dedicated `refunded` invitation state**: cleaner in principle — the history would be visible in the status itself. Rejected because `docs/DATABASE/04`'s `CHECK` constraint enumerates the valid statuses and every consumer of that enum would need updating for a state that behaves identically to `draft`. The refund is already legible in `orders.status`, `invitation_status_history` and `audit_logs`.

**Consequences** — The rule is now one sentence with no exceptions, which is what makes it testable (`P5-08`, `docs/BACKEND/09` § E2E). Cache invalidation on refund becomes mandatory rather than incidental: a refunded invitation still being served from cache is both a product failure and a privacy one. An admin refunding a live invitation on a wedding day takes that invitation offline immediately, so the confirmation dialogue in `P5-08` must state the effect in those words before the button is pressed.

**Specification impact** — Amended: `docs/BACKEND/05` (refund pseudocode plus the reasoning), `docs/BACKEND/09` (E2E expectation), `docs/PLAN/02` BR-5.4 (expanded), `docs/PLAN/06` (transition rules).

---

### ADR-020 — Schema completions: tokens, MFA, preview links, view counts, slug blocklist

| | |
|---|---|
| **Date** | 2026-09-09 |
| **Status** | Accepted |
| **Task** | `P0-07`, `P0-09` — resolves `PG-04`, `PG-06`, `PG-12`, `PG-13`, `PG-15` |
| **Deciders** | Project owner |

**Context** — Five capabilities the specification required functionally had no table to store them: email verification and password reset tokens (`docs/API/01`, `docs/SECURITY/03`), admin TOTP factors and recovery codes (`docs/SECURITY/03`, `docs/PLAN/12`), share-preview tokens (`docs/API/04`, `docs/PLAN/04` § F6), page-view counts (`docs/API/08`, `docs/PLAN/14`), and the slug blocklist that `docs/SECURITY/10` requires to be admin-editable without a deploy. Each would have been invented at implementation time by whichever task hit it first.

**Decision** — Five tables added to `docs/DATABASE/`, following the conventions already in force there (UUID keys, `snake_case`, timestamps, explicit indexes):

| Table | Home | Notes |
|---|---|---|
| `user_tokens` | `docs/DATABASE/02` | Verification and reset, one row per issued token, `token_hash` only, single-use via `used_at` |
| `user_mfa_factors`, `user_recovery_codes` | `docs/DATABASE/02` | TOTP secret encrypted at the application layer, codes hashed, factor inactive until `confirmed_at` |
| `invitation_preview_tokens` | `docs/DATABASE/04` | Hashed, expiring, revocable, with `last_accessed_at` |
| `invitation_view_counts` | `docs/DATABASE/11` (new) | Daily grain, upserted by the flush job, no per-visitor data |
| `slug_blocklist` | `docs/DATABASE/12` (new) | `exact` versus `substring` match types, admin-managed, audited |

Three choices inside those tables are worth naming. **Everything credential-shaped is stored hashed or encrypted** — verification tokens, reset tokens, preview tokens, recovery codes hashed; TOTP secrets encrypted — so that a database dump yields nothing directly usable, which is the same reasoning `docs/DATABASE/02` already applied to refresh tokens. **View counts are daily rather than a single total**, because the question an owner actually asks in the week before the wedding is "is anyone opening the link I sent yesterday", and because a daily row can be pruned without losing the total. **The blocklist distinguishes exact from substring matching**, because blocking reserved words as substrings would reject legitimate Indonesian names — a couple named Aprilia should not lose their slug to a routing concern.

**Alternatives considered** — Reusing `refresh_tokens` for verification and reset tokens: rejected, different lifetimes, different semantics, and overloading a table that already has a security-critical rotation rule invites a mistake. Storing view counts in Redis only: rejected because the owner dashboard needs history that survives a Redis restart. Keeping the blocklist in code: rejected, `docs/SECURITY/10` explicitly requires it to be updatable without a deploy.

**Consequences** — `P0-07` and `P0-09` grow by five tables. The MFA secret column commits the project to an application-layer encryption mechanism, which also settles half of `OQ-10`: the key management for encrypting bank account numbers will already exist. `docs/DATABASE/` grows from 11 files to 13.

**Specification impact** — Amended: `docs/DATABASE/00` (table groups), `docs/DATABASE/01` (ERD), `docs/DATABASE/02`, `docs/DATABASE/04`. Added: `docs/DATABASE/11-ANALYTICS.md`, `docs/DATABASE/12-PLATFORM-CONFIG.md`. Cross-referenced from `docs/PLAN/14` and `docs/SECURITY/10`.

---

### ADR-021 — API completions: media read, owner-side RSVP and guestbook, version upgrade, watermark, reporting

| | |
|---|---|
| **Date** | 2026-09-09 |
| **Status** | Accepted |
| **Task** | `P1-17`, `P4-02`, `P4-04`, `P1-15`, `P3-09`, `P5-09` — resolves `PG-03`, `PG-09`, `PG-10`, `PG-11`, `PG-16` |
| **Deciders** | Project owner |

**Context** — Five features the product documents describe in detail had no endpoint in the API contract. `docs/FRONTEND/05` polls `GET /media/:id`, which `docs/API/05` never defined. `docs/PLAN/04` § F10 and § F11 specify owner-side RSVP management and guestbook moderation, and `docs/UI-UX/10` specifies their tables and buttons, but `docs/API/04` had neither. BR-3.2 promises users an explicit template version upgrade with no endpoint to perform it. `packages.has_watermark` distinguishes the Basic and Premium packages but never reached the public renderer. `docs/PLAN/12` describes a moderation queue fed by "user reports" with no way for a user to report.

**Decision** — Six additions to the contract:

- `GET /api/v1/media/:media_id` — ownership-scoped, the endpoint the upload flow polls.
- `GET/DELETE /api/v1/invitations/:id/rsvps`, `/rsvps/summary`, `/rsvps/export` — owner-side RSVP management, with the summary computed in SQL and the CSV export escaping cells that would otherwise execute as spreadsheet formulas.
- `GET/PATCH/DELETE /api/v1/invitations/:id/guestbook[/:entry_id]` — owner-side moderation, distinct from the admin queue.
- `POST /api/v1/invitations/:id/upgrade-template-version` — separate from `change-template`.
- `display.watermark` in the `GET /public/i/:slug` response, derived server-side from the paid package.
- `POST /public/i/:slug/guestbook/:entry_id/report` — rate-limited, flags rather than hides.

Two of these deserve their reasoning stated. **Version upgrade is a separate endpoint from template change** even though both write `template_version_id`, because they are different user intentions carrying different warnings: changing templates may hide sections (BR-4.1), while upgrading a version keeps the design and is the conscious act BR-3.2 describes. One endpoint would force one confirmation dialogue to explain both. **Reporting flags rather than hides**, because a public endpoint that could remove a message from a stranger's wedding page is a denial-of-service tool with a friendly name.

**Alternatives considered** — Putting owner-side RSVP and guestbook management under the admin API: rejected, they are the owner's own data and admin routes carry cross-tenant audit semantics they should not need. Returning the watermark flag as a package identifier rather than a boolean: rejected, it would leak the customer's purchase tier to every guest for no rendering benefit.

**Consequences** — `docs/API/04` grows by two sub-resource sections, and Phase 4 gains real endpoints rather than a gap discovered mid-sprint. The CSV formula-injection guard is now a documented requirement rather than something a reviewer might notice. The report endpoint gives Phase 5's moderation queue an actual source.

**Specification impact** — Amended: `docs/API/04`, `docs/API/05`, `docs/API/08`, `docs/API/09` (owner versus platform moderation), `docs/PLAN/12`.

---

### ADR-022 — Documentation corrections: settings mapping, addon availability, checkout transition, demo data, phantom tables

| | |
|---|---|
| **Date** | 2026-09-09 |
| **Status** | Accepted |
| **Task** | `P0-09`, `P1-14`, `P3-01`, `P3-02`, `P0-21` — resolves `PG-02`, `PG-05`, `PG-07`, `PG-08`, `PG-17` |
| **Deciders** | Project owner |

**Context** — Five smaller inconsistencies, each individually minor and each capable of costing an implementer an hour or a wrong turn.

**Decision**

- **`PG-02` — where settings fields live.** `docs/PLAN/08` models `slug` and `expiry_date` inside `Settings`; `docs/DATABASE/04` stores them on `invitations`. The physical schema stays as it is: they are identity and lifecycle fields on the hottest query in the product (`WHERE slug = ? AND status = 'published'`), and moving them behind a second table would add a join to the public page request. `docs/PLAN/08` gains a mapping table making the domain-to-table relationship explicit, and the API keeps the domain grouping so users need not know the schema to change a setting.
- **`PG-05` — the custom domain addon.** Seeded `is_active = false` until `P7-01` ships the feature. Selling access to something that does not exist is a support problem first and a consumer-protection problem second.
- **`PG-07` — who sets `pending_payment`.** The order service, inside the order-creation transaction. The invitation is awaiting payment from the moment an order exists, and a status written in a later step could be lost if the user abandons the flow between the two. Renewal orders perform no transition.
- **`PG-08` — where demo data lives.** A seeded invitation owned by a system account, rendered through the production renderer and the production API shape. A demo rendered by a demo-only path drifts from the product the moment either side changes, and `docs/UI-UX/11` requires the demo to set accurate expectations before a user commits to a template.
- **`PG-17` — phantom tables.** `docs/ARCHITECTURE/04`'s schema summary listed `invitation_locations`, `invitation_sections` and `template_sections`, none of which exist: location fields are on `invitation_events`, enabled sections are an array on `invitation_settings`, and template sections are JSONB on `template_versions`. The summary now matches `docs/DATABASE/00`, which is authoritative, and says so.

**Consequences** — Nothing changes in the intended system; five places where an implementer would have had to stop and choose are now decided. The `docs/ARCHITECTURE/04` correction matters most in practice, because it would have been read by whoever wrote the migrations in `P0-09`.

**Specification impact** — Amended: `docs/PLAN/07`, `docs/PLAN/08`, `docs/PLAN/09`, `docs/API/06`, `docs/ARCHITECTURE/04`, `docs/DATABASE/07`.

---

### ADR-023 — Pricing: one package at Rp 139,000 for 12 months, one free draft

| | |
|---|---|
| **Date** | 2026-09-09 |
| **Status** | Accepted |
| **Task** | `P3-01` — resolves `OQ-05` |
| **Deciders** | Project owner |

**Context** — `docs/PLAN/09` § Packages described a two-tier model (Basic and Premium) with different photo caps, watermark behaviour, custom-domain access and validity periods, and explicitly left final pricing out of scope. `docs/DATABASE/07` makes `packages.price` the source of truth for every calculation, so nothing in Phase 3 is real until the numbers exist. `docs/PLAN/00` § Business Model also left the free tier's boundary unstated: it says "1 free invitation" while FR-1.4 requires the architecture to support many invitations per account.

**Decision** — A **single paid package**, priced at **Rp 139,000**, valid for **12 months**, with a **200 photo** cap at 10 MB per file and **no watermark**. The **free tier is one draft**: an account may hold at most one invitation that has never been paid for.

The project owner's reasoning, recorded because it explains the shape and not only the number: the effort in producing a wedding invitation belongs to the couple, not to the platform, so the platform should be cheap.

Concretely:

| | |
|---|---|
| `packages` | one active row: `standard`, Rp 139,000, `duration_months = 12`, `max_photos = 200`, `has_watermark = false` |
| `addons` | `custom_domain` inactive until `P7-01`; `extended_validity` inactive at MVP — redundant beside a 12-month package plus renewal orders |
| Free tier | at most **one** invitation per account that has never reached `paid`. Draft only, watermarked preview, cannot publish |
| Renewal | an `order_type = 'renewal'` order at the same Rp 139,000 for another 12 months |

**Two interpretations were made and are flagged rather than buried.** "Subscription 1 tahun" is implemented as a **12-month validity period with manual renewal**, not recurring billing — `docs/PLAN/00` says the MVP is not subscription-based, the renewal flow in `docs/PLAN/10` already exists, and recurring billing is a materially different payment flow that would need its own security review (`P7-07`). And a single price is read as a **single tier**: with the two-tier table gone, Basic and Premium disappear rather than Basic being priced separately.

**Alternatives considered**

- **Keeping Basic and Premium** with 139,000 as one of them: rejected because only one price was given, and because a second tier at this level would have to sit around Rp 89,000 for a difference the customer would struggle to care about. `docs/UI-UX/13`'s comparison cards exist to help a user choose between tiers; with one tier there is nothing to compare, and the checkout gets simpler rather than poorer.
- **A lower price with a photo cap around 20** (the old Basic shape): rejected on arithmetic. The marginal cost of the 200-photo cap is roughly Rp 900 a year in R2 storage, against a Rp 139,000 price. Capping photos low would save nothing worth the support conversation it creates.
- **Free tier of zero drafts** (pay before editing): rejected because `docs/UI-UX/04` describes a journey where confidence is built by seeing the real preview before paying, and `docs/PLAN/00` targets a 15% draft-to-paid conversion — which requires drafts to exist.

**Consequences**

The free-draft rule is stated as "at most one invitation that has never reached `paid`", which is what keeps the wedding-organizer persona working: an organizer with five paid invitations can still start a sixth draft. Counting all drafts regardless of history would have made the product unusable for `docs/UI-UX/03`'s secondary persona.

Unit economics at Rp 139,000 (about US$8.50): payment gateway fees run roughly Rp 1,000–4,000 depending on method; storage for a fully-loaded invitation is on the order of Rp 900 a year; egress is free on R2 (ADR-011). Gross margin is comfortable, which is the point — the model is volume at a price that does not make a couple hesitate.

The watermark's role narrows sharply. With no paid tier carrying one, it appears only on **free drafts and share-previews**, not on any published invitation. That simplifies `PG-09`'s `display.watermark` flag — for now it is always false for a published invitation — and it retires most of `OQ-13`: what remains is what the preview watermark looks like, not a decision about which customers see one. It also removes the watermark as an acquisition channel, which was a stated secondary benefit in `docs/UI-UX/14`; a footer credit link is the obvious replacement if that channel is wanted, and is a separate decision.

`extended_validity` going inactive means the `addons` table ships at MVP with no active rows. That is fine — the table and the `addon_ids` array stay, so the first active addon is a seed row rather than a schema change.

**Specification impact** — Amended: `docs/PLAN/00` (business model), `docs/PLAN/02` (BR-8.1 and a new BR-1.4 free-draft rule), `docs/PLAN/09` (packages), `docs/PLAN/11` (media limits), `docs/DATABASE/07` (seed note), `docs/UI-UX/13` (checkout without tier comparison), `docs/UI-UX/14` (watermark scope).

---

### ADR-024 — Publishing addresses: path-based on fixed hostnames, no wildcard DNS

| | |
|---|---|
| **Date** | 2026-09-09 |
| **Status** | Accepted — **hostnames superseded by ADR-042**; the structure (path-based, three fixed hosts, no wildcard) stands unchanged |
| **Task** | `P0-23`, `P3-11` — resolves `OQ-08` |
| **Deciders** | Project owner |

**Context** — `docs/PLAN/10` § Subdomain specified `{slug}.maindomain.com` resolved from the `Host` header against a wildcard DNS record and a wildcard TLS certificate. `docs/DEVOPS/03`, `docs/BACKEND/06`, `docs/FRONTEND/01`, `docs/FRONTEND/07` and `docs/ARCHITECTURE/08` all build on that.

The project owner's domain is `zedth.my.id`, with `invitation.zedth.my.id` already in service, and the infrastructure is not yet in a position to manage DNS records programmatically. The stated direction is to add a Cloudflare API token later so records can be created against a Cloudflare Tunnel — which is also, not coincidentally, the mechanism the Phase 7 custom-domain feature would need.

**Decision** — For the MVP, an invitation is published at a **path on a fixed hostname**: `https://invitation.zedth.my.id/{slug}`. No wildcard DNS record and no wildcard certificate.

Three fixed hostnames, added one at a time as each surface is built, with **no wildcard anywhere**:

| Host | Serves | Added at |
|---|---|---|
| `invitation.zedth.my.id` | Public invitations at `/{slug}`, previews at `/preview/{token}`, and `/public/*` proxied to the API so guest submissions stay same-origin | Exists today |
| `app.zedth.my.id` | Marketing, catalogue, auth, dashboard, editor, checkout, plus `/api/v1/*` and `/api/webhooks/*` | `P0-23` |
| `admin.zedth.my.id` | The admin SPA and the admin API paths it proxies | `P5-01` |

The slug remains globally unique and remains the invitation's identity, so this is a change of address format, not of data model.

**Why not one single host for everything.** Serving guest-submitted content and the authenticated application from the same origin would create an escalation path that the wildcard design did not have. RSVP names and guestbook messages are attacker-controlled text rendered on the public page; a stored XSS that survives sanitization would then run on the **same origin** as the dashboard and the authenticated API, and could act as any logged-in user who opens that invitation — including the couple who own it. Under the original wildcard scheme each invitation had its own origin, so the browser's same-origin policy contained that failure for free. Splitting the public surface onto its own hostname costs exactly one static DNS record and restores that containment. `docs/SECURITY/02`'s trust boundaries survive this change; a single-host layout would have quietly removed one.

**Alternatives considered**

- **Wildcard `*.invitation.zedth.my.id` now**: the specified design, and still the target. Rejected for the MVP because it requires a wildcard DNS record and a wildcard certificate, which is precisely the automation that does not exist yet.
- **`/i/{slug}` prefix instead of a bare slug**: eliminates any chance of an application route shadowing an invitation. Rejected because this URL is forwarded by hand to hundreds of guests over WhatsApp, and `invitation.zedth.my.id/andi-sarah` is the product's public face. The collision risk is handled structurally instead — see Consequences.
- **A path prefix on one host for everything** (`/app`, `/admin`, `/{slug}`): fewest records, and rejected for the same-origin reason above.

**Consequences**

*The collision hazard is real and is closed by construction.* With invitations at the root of their host, any application route on that host could shadow a published invitation — a marketing page deployed at `/pricing` would take an invitation named `pricing` offline silently. The public host therefore serves **only** invitations, previews and the proxied `/public/*` API, and `slug_blocklist` (`docs/DATABASE/12`) reserves every path segment used on it. `P5-13` gains a CI check asserting that every reserved path is in the blocklist, so adding a route without reserving it fails the build rather than breaking a wedding.

*Migration is a configuration change, not a rewrite.* Slug resolution is implemented once, reading the slug from **either** a path segment or a `Host` header according to configuration (`docs/BACKEND/06`). When the Cloudflare token and tunnel automation land, `{slug}.invitation.zedth.my.id` becomes the canonical form by flipping that configuration and creating records; the path form must then **301 permanently** to the subdomain form and keep doing so indefinitely. Links to a wedding invitation are forwarded through family WhatsApp groups and never expire in practice, so a published URL is a promise.

*Canonical URLs and SEO.* `docs/PLAN/15`'s canonical URL becomes the path form. Since `seo_indexable` defaults to false, almost no invitation is indexed and the eventual canonical change carries little SEO cost — which is a good reason to migrate before that default is commonly overridden rather than after.

*This unblocks Phase 7 rather than complicating it.* The custom-domain feature (`P7-01`) needs exactly the same capability the project owner intends to build: programmatic DNS records against a tunnel. The work is now shared, and `P7-01` should be re-read as "per-invitation subdomains **and** custom domains", since both fall out of the same automation.

*Cost.* Nothing here is free of downside: three hostnames mean three certificate lifecycles instead of one wildcard, and a per-surface proxy configuration instead of one host rule. Caddy (ADR-015) automates certificates per hostname, so the operational cost is small.

**Specification impact** — Amended: `docs/PLAN/10` (publishing addresses and the migration path), `docs/PLAN/00`, `docs/PLAN/15`, `docs/PLAN/18` (R15), `docs/ARCHITECTURE/08`, `docs/API/08`, `docs/BACKEND/06`, `docs/DEVOPS/03`, `docs/FRONTEND/01`, `docs/FRONTEND/07`, `docs/SECURITY/02`, `docs/SECURITY/10`, `docs/UI-UX/02`.

---

### ADR-025 — Gift account numbers: no column encryption; protect integrity instead

| | |
|---|---|
| **Date** | 2026-09-09 |
| **Status** | Accepted |
| **Task** | `P1-13` — resolves `OQ-10` |
| **Deciders** | Project owner |

**Context** — `docs/SECURITY/09` § Encryption suggested "considering" application-level column encryption for `invitation_bank_accounts.account_number`, and `docs/SECURITY/00`'s data classification table listed the field as **Critical**, in the same row as password hashes, refresh tokens and payment payloads. That grouping invited a wrong instinct, and the project owner corrected it: the account number exists so that a guest who cannot attend can send a gift. It is entered by the couple to be **printed on their invitation**. The platform never uses it for any payment it processes — money moves between a guest and the couple's own bank, outside the system entirely.

That changes the threat model, so the decision has to be re-derived rather than inherited.

**What the field actually is.** For a published invitation with the gift section enabled, the account number is served to every guest who opens the link — publication is the entire purpose. The database additionally holds account numbers that are **not** public: drafts, invitations with the gift section toggled off (`docs/API/08` omits them, BR-4.1), expired invitations, and soft-deleted ones.

**Decision** — **No column-level encryption for `invitation_bank_accounts.account_number`.** Protect it with storage-level encryption covering the whole database, the existing access controls, and — the part that actually matters here — **integrity controls**, because for a number published in order to receive money, tampering is a worse outcome than disclosure.

Concretely:

1. **Storage-level encryption at rest for the entire database**, plus encrypted backups (already required by `docs/DEVOPS/04`).
2. **Object-level authorization** on every bank-account endpoint, already the project's first priority (`docs/SECURITY/05`).
3. **Omission from the public payload** whenever the gift section is disabled — specified, and tested per-section in `P2-07`.
4. **Log masking** to the last four digits, enforced by the logger (`P0-12`), never by developer discipline.
5. **New: every change to a bank account on a `published` invitation notifies the owner by email**, in the manner of a bank confirming a payee change.
6. **New: bank account writes are recorded** with actor and timestamp, so "when did this number change, and who changed it" is answerable.

**Alternatives considered**

- **Column-level encryption**, the option `docs/SECURITY/09` floated. Rejected on proportionality. The threat it addresses is a stolen database dump — but that same dump contains full names, home and venue addresses, coordinates, phone numbers, photographs and complete guest lists, all in plaintext. Encrypting one column does not change what a breach is or how it must be disclosed under the PDP law; it narrows a hole in a wall that is open beside it. If the concern is a stolen dump, the proportionate control is encryption of the whole store, which is item 1.

  It also costs more here than it looks: the value is decrypted on every render of the page it appears on, and the field stops being queryable — which forecloses the one query worth having, "is this account number reused across many unrelated invitations", a genuine fraud signal.

- **Encrypting only the non-public subset** (drafts and gift-disabled invitations): coherent in principle, since that subset is the only part encryption protects. Rejected as unimplementable in practice — the same row moves in and out of that subset every time an owner toggles a section or publishes, so it would mean re-encrypting on state changes and a schema that stores the same column two ways.

- **Not storing the account number at all** (asking the couple to re-enter it, or accepting an image): rejected. It defeats the feature, and an image is worse in every respect.

**Consequences**

The security effort moves to where the loss actually is. If an attacker can change the account number on a live invitation — through an authorization bug, or a compromised owner account — then every guest who scans that page sends their gift to the attacker. The couple learns about it after the wedding, from relatives asking why the money never arrived. That is direct financial harm to third parties who have no relationship with the platform, and column encryption does nothing about it. Ownership checks, an audit trail and a change notification do.

Items 5 and 6 are additions to the specification rather than restatements of it, and they carry a small cost: an extra email and an extra write on a rarely-changed field.

`payments.raw_callback_payload` is deliberately **not** covered by this ADR. It is a different field with a different profile — never displayed, provider-supplied, and retained specifically so a signature can be re-verified during an investigation, which redaction would destroy. It stays unencrypted at the column level under the same storage-level protection, with access restricted and access logged (`docs/API/09`). If a provider is ever observed sending card-like data, that is a PCI scope change and `P3-16` is where it must be caught.

Nothing here is expensive to revisit. Column encryption can be added later at the cost of a migration, and while there is no production data that migration is free — which is why the decision was worth making now rather than at `P1-13`.

**Specification impact** — Amended: `docs/SECURITY/00` (data classification now separates credentials from sensitive personal data the owner deliberately publishes), `docs/SECURITY/09` (§ Encryption states the decision and its reasoning), `docs/DATABASE/06` (the column note), `docs/DATABASE/08` (raw payload scoped separately), `docs/PLAN/13` (gift account change notification), `docs/PLAN/18` (R16 — gift account tampering).

---

### ADR-026 — One branch per task, named for its task ID; `main` carries no in-progress code

| | |
|---|---|
| **Date** | 2026-09-09 |
| **Status** | Accepted |
| **Task** | `P0-03` |
| **Deciders** | Project owner |

**Context** — `TASKS/00-TASK-CONVENTIONS.md` originally specified a branch per task (`feat/P1-09-invitation-create`) without saying anything about what `main` should contain. The project owner asked for two things, in two steps: first that development work happen off `main` so it stays free of in-progress code, and then — after a first pass used phase-wide branches — that branch names carry the phase and task number rather than a generic phase label.

The repository's history at that point was four commits, all specification, plan and record. `P0-02` had just produced the first 70 code files.

**Decision** — One branch per task, named `<type>/P<phase>-<nn>-<slug>`, merged to `main` only when that task's Definition of Done — including its MEMORY record — is satisfied. Changes confined to `docs/`, `TASKS/` and `MEMORY/` may land on `main` directly; they are reference, plan and record, and are not the in-progress code `main` is being kept clean of.

**Alternatives considered**

- **A branch per phase** (`feat/phase-0-foundation`), which this ADR proposed in its first form and the project owner rejected. It keeps `main` equally clean, but the name hides every task in the phase behind one label, so it answers neither "which task is this" nor "is it finished". It also produces a branch living for weeks — Phase 1 is 25 tasks — which delays integration problems rather than preventing them.
- **Trunk-based, straight onto `main`**: fastest, and exactly what the owner asked to avoid.

**Consequences** — The task ID now appears in the branch, every commit subject, the PR, the MEMORY record and `PROGRESS.md`: one chain, five links, and the branch is its first. `main` only ever gains a task that is genuinely finished, so "what is on main" and "what is done" are the same question.

The cost is more branches and more merges than a phase branch would produce, and a merge per task means the board and the record must be updated per task rather than per phase — which the global Definition of Done already required anyway.

The commit convention is unchanged and remains strict: subjects start with the task ID.

**Specification impact** — `TASKS/00-TASK-CONVENTIONS.md` § Branch, Commit, PR rewritten; `.githooks/pre-push` warns on any name that is not task-shaped; `README.md` § Working conventions updated.

**Note on this record** — an earlier form of this ADR, written during the same session and never committed, specified phase branches. It was corrected in place rather than superseded, because it had not yet landed anywhere a reader could have relied on it. The alternatives section above keeps the rejected option and the reason, which is the part worth preserving.

---

### ADR-027 — Surfaces live in `backend/`, `frontend/` and `admin/`, and `docs/FRONTEND/00` is left unamended

| | |
|---|---|
| **Date** | 2026-09-10 |
| **Status** | Accepted |
| **Task** | `P0-25` |
| **Deciders** | Project owner |

**Context** — `P0-02` created `apps/{api,worker,web-app,public-invite,admin}` because `docs/FRONTEND/00-FRONTEND-STANDARDS.md` § Project Structure specifies exactly that shape, and ADR-005 recorded it. The project owner asked for the three surfaces to be separated into their own top-level directories, and — asked a second time — that `docs/` not be amended to match.

**Decision** — Four top-level groups:

```
backend/    api, worker
frontend/   web-app, public-invite
admin/      the admin panel
packages/   schema, template-renderer, ui, api-client, config
```

`docs/FRONTEND/00` § Project Structure keeps describing `apps/`. It is **knowingly** out of step with the repository, at the owner's instruction, and this ADR is the record of that.

**Alternatives considered**

- **Keeping `apps/`**, the specified shape. Rejected by the owner.
- **Amending `docs/FRONTEND/00`** to describe the new layout, which is what `CLAUDE.md` § "When docs and reality disagree" and the deviation protocol in `TASKS/00-TASK-CONVENTIONS.md` normally require. Explicitly declined by the owner, so the divergence is carried here instead. This is the part worth flagging: the protocol exists so that code and specification never drift silently, and the compensating control is that both agent instruction files now say plainly that the document disagrees and which one to trust.
- **Putting `admin/` under `frontend/`**, since it is also a React application. Rejected on the stronger grouping: `docs/SECURITY/02` § boundary 3→4 places the admin panel behind its own trust boundary, on its own hostname, with a session deliberately separate from the user application (ADR-024). Filing it beside the surface it is isolated from would make the layout argue against the architecture.

**Consequences**

The layout now mirrors the trust boundaries rather than the languages, which is the more useful thing for a reader to see first: the two backend processes deploy together, the two user-facing apps share a renderer, and the admin panel shares nothing with either.

The cost is a documented inconsistency. Anyone reading `docs/FRONTEND/00` alone will build the wrong mental model, and `docs/DEVOPS/02-CONTAINERIZATION.md`'s compose example still names `./apps/api`. The mitigation is narrow but real: `CLAUDE.md` and `AGENTS.md` are read first by every session and now state both the true layout and the fact that the document disagrees. A one-line note in `docs/FRONTEND/00` would close it whenever the owner wants.

`git mv` was used throughout, so `git log --follow` still traces every moved file. Prior MEMORY records and ADR-005 keep their original paths — they describe what was true when written, and rewriting them would break the property that makes the record trustworthy.

**Specification impact** — None, deliberately. `docs/FRONTEND/00` § Project Structure and `docs/DEVOPS/02` § docker-compose remain as written and are now known to differ from the repository.

---

### ADR-028 — GitHub Actions is deferred; the gates run locally instead

**Date** 2026-09-10 · **Status** Accepted · **Task** `P0-17` · **Supersedes** nothing

**Context** — `P0-17` calls for the seven-step pull-request pipeline in `docs/DEVOPS/01-CI-CD.md`. The project owner asked to skip GitHub CI for now.

That is a reasonable call for a single-developer project that merges locally: there are no pull requests to run a pull-request pipeline on, so a `pull_request` workflow would have been enforcing nothing while appearing to enforce everything. The appearance is the dangerous part.

**Decision** — `P0-17` is **DEFERRED**, not dropped, and the gates it would have carried move to two local mechanisms:

1. `scripts/verify.sh` — format, lint, typecheck, test, the `:id` gate, the Helm chart check, and build. Run before a merge to `main`.
2. `.githooks/pre-push` — now **blocks** a push that adds an `:id` endpoint without touching a test.

The second one is the one that matters. `docs/SECURITY/05` sets zero tolerance for cross-tenant leaks, and `scripts/check-id-endpoint-tests.mjs` was written in `P0-03` to enforce it. It was going to be wired into the pull-request workflow. Deferring CI without moving it would have left the project's highest-priority security rule with **no automated enforcement at all** — a checklist item in a document, which is what `P0-03` built the script to stop being.

**Consequences** — What is lost is real and is not mitigated by any of the above:

| Gate | Status now |
|---|---|
| Integration tests against real Postgres and Redis | Not run automatically anywhere |
| Service-layer coverage floor, 80% (`docs/BACKEND/09`) | Not enforced |
| SAST and dependency CVE scanning (`docs/SECURITY/11`) | Not run |
| Reviewer approval before merge (`docs/DEVOPS/01`) | Not enforced |
| Actions pinned by digest — supply-chain control | Not applicable yet |

And local hooks are weaker than CI in three specific ways, all of which should be assumed to happen eventually: `--no-verify` bypasses them, a fresh clone has no hooks until `pnpm install` runs `prepare`, and nothing verifies a clean checkout — the class of bug that hid behind a stale `.tsbuildinfo` in `P0-04` is invisible to a local run by construction.

**When this must be revisited** — before the payment code in Phase 3 is written, at the latest. `docs/SECURITY/07` and `P3-16` assume a pipeline that can reject a change, and "a reviewer approved it" is not a control that exists here yet. `P0-17` keeps its dependency chain so `P0-23` still sees it.

**Specification impact** — None. `docs/DEVOPS/01-CI-CD.md` stands as the target; it is simply not implemented yet, which the task board now says explicitly.

---
### ADR-029 — PostgreSQL 18, and the volume mount that moved with it

**Date** 2026-09-10 · **Status** Accepted · **Task** `P0-06` · **Amends** ADR-007, ADR-015 (the `PostgreSQL 16` in each now reads 18)

**Context** — ADR-007 and the stack table said PostgreSQL 16, chosen before any code existed. The project owner asked for `postgres:18-alpine` while `P0-06` was wiring up migrations — the cheapest possible moment, since the only schema that exists is one function and no data exists anywhere.

**Decision** — **PostgreSQL 18**. `deploy/docker-compose.yml` runs `postgres:18-alpine`.

**The part that is not a version bump.** PostgreSQL 18's official image moved the data directory and the declared volume:

| | 16 | 18 |
|---|---|---|
| `PGDATA` | `/var/lib/postgresql/data` | `/var/lib/postgresql/18/docker` |
| declared `VOLUME` | `/var/lib/postgresql/data` | `/var/lib/postgresql` |

The compose file mounted `postgres-data:/var/lib/postgresql/data`. Left alone, that does **not** error. The named volume mounts and stays empty, the real data goes to an anonymous volume Docker creates for the declared path, and everything works — until the first `docker compose down`, at which point the database is empty and the named volume is still sitting there looking correct. A developer would reasonably conclude the volume was broken rather than unused.

The mount is now `postgres-data:/var/lib/postgresql`. Verified rather than reasoned about: wrote a row, ran `down`, ran `up`, read the row back.

**Consequences** — Any existing local volume holds a version-16 cluster that an 18 server refuses to start on. Local fix is `docker compose -f deploy/docker-compose.yml down -v`, which is free here because nothing but the baseline migration exists. **This would not be free later**, and it is the reason to take the bump now rather than at staging setup (`P0-23`).

`gen_random_uuid()` remains core, so nothing in `docs/DATABASE/` changes. Verified on the image: it works with `pg_extension` holding nothing but `plpgsql`.

`docs/DEVOPS/02-CONTAINERIZATION.md` still shows `postgres:16-alpine` in an illustrative snippet, unamended under the standing instruction that `docs/` is not rewritten for workflow and infrastructure decisions (ADR-027). The stack tables in `CLAUDE.md` and `AGENTS.md` — which every session reads first — now say 18.

**Specification impact** — None. No document states a required major version outside that one snippet.

---

### ADR-030 — Down migrations are written by hand, and are a development tool

**Date** 2026-09-10 · **Status** Accepted · **Task** `P0-06`

**Context** — The `P0-06` Definition of Done requires an up/down/up round trip. Drizzle does not generate down migrations: `drizzle-kit generate` emits one forward SQL file and nothing else, and `drizzle-orm`'s migrator only moves forward.

So the DoD could not be met as written without building something. The question was what, and how honestly to describe it.

**Decision** — Every migration ships a hand-written `<tag>.down.sql` beside it, and `db:rollback` reverses the most recently applied one.

Bookkeeping stays in Drizzle's own table rather than a second one of ours. Drizzle records applied migrations in `drizzle.__drizzle_migrations` as `(id, hash, created_at)`, where `created_at` equals the `when` of the matching entry in `meta/_journal.json`. `db:rollback` maps that timestamp back to the journal, finds the tag, runs the down file and deletes the row — in one transaction, so a half-failure cannot leave the table claiming a migration is applied when its objects are gone.

**`db:rollback` is a development tool. It is not the production recovery mechanism**, and this ADR exists partly to stop it being read as one. `docs/DEVOPS/08-ROLLBACK.md` never treats down migrations as recovery: its database story is expand-contract, where safety comes from the old schema still being present, so that a *code* rollback lands on a schema that still has the columns it reads. Reversing a schema change over live data is lossy by nature — dropping a column drops everything written to it since the deploy, and no `.down.sql` returns it. Production recovery remains expand-contract, roll-forward, and point-in-time restore.

What it is genuinely good for is the local loop: apply a migration, find it wrong, undo, edit, apply again, without recreating the container and losing the rest of the local database. That is a real cost it removes, several times a week, for the next four tasks.

**Alternatives considered**

- **No down migrations; recreate the database when a migration is wrong.** Honest and zero code, and defensible for production. Rejected for the local loop: `P0-07` through `P0-10` will iterate on the schema constantly, and a tool that makes the wrong thing easy gets worked around.
- **A second table tracking our own migration state.** Avoids reaching into Drizzle's internals, but creates two sources of truth about what has been applied, which can disagree. A disagreement here is worse than the coupling.
- **A migration library that has down migrations natively (node-pg-migrate, Umzug).** Would mean two migration tools, or abandoning the schema fidelity that ADR-007 chose Drizzle for.

**Consequences** — We depend on a Drizzle internal: one table, three columns. That coupling is pinned by `backend/api/test/db-migrations.spec.ts`, which reads the DDL out of the installed package, so a Drizzle upgrade that changes the shape fails a test rather than silently reversing the wrong migration.

Writing the down file is manual and therefore forgettable, so `scripts/check-migration-pairs.mjs` fails when one is missing — and when a `.down.sql` is orphaned by a deleted migration. "This cannot be reversed" is a valid down file, as long as it exists and raises an error naming what to restore from instead. An absent file and a deliberate refusal look identical from the outside; only one of them is a decision.

**Specification impact** — None. `docs/DEVOPS/08` describes expand-contract and rollback strategy and says nothing about down migrations either way; this fills a gap rather than contradicting one.

---
### ADR-031 — `users.email` is unique among active accounts only

**Date** 2026-09-10 · **Status** Accepted · **Task** `P0-07` · **Amends** `docs/DATABASE/02-USERS.md`

**Context** — `docs/DATABASE/02-USERS.md` defined email uniqueness twice, in two incompatible ways:

```sql
email VARCHAR(255) NOT NULL UNIQUE,
CREATE UNIQUE INDEX idx_users_email ON users(email) WHERE deleted_at IS NULL;
```

A column-level `UNIQUE` constrains every row in the table, soft-deleted ones included. With it in place the partial index can never reject anything the constraint has not already rejected — it is unreachable code expressed as an index.

The two statements also encode opposite intentions. The partial predicate exists so that a soft-deleted account releases its address; the column constraint holds that address until the row is physically gone. `docs/SECURITY/09` puts a retention period between those two events, and the `P0-07` task card states the goal outright: "the partial unique index that makes soft-deleted accounts free their email".

Under the document as literally written, a user who deleted their account could not register again with the same address for the length of the retention window, and the failure would surface as a duplicate-key error rather than anything they could act on.

**Decision** — The partial unique index is the only uniqueness rule on `users.email`. The column-level `UNIQUE` is dropped, and `docs/DATABASE/02-USERS.md` is amended in the same change with a note explaining why the two cannot coexist.

**Alternatives considered**

- **Keep the column `UNIQUE`, drop the partial index.** Simpler, and defensible if email reuse were unwanted. Rejected because it contradicts the stated goal of the task and the retention model in `docs/SECURITY/09`, and because it makes account deletion partially irreversible from the user's point of view.
- **Keep both and treat the partial index as documentation.** Rejected on principle: an index that can never fire is a lie in the schema, and the next person to read it would reasonably assume email reuse works.

**Consequences** — A deleted account's address becomes available immediately, which is the intended behaviour and is now covered by three tests: a duplicate among active users is rejected, the address is accepted once the first row is soft-deleted, and a *third* active account is still refused. That third test exists because the obvious wrong fix — dropping uniqueness altogether — would satisfy the second one.

**A hazard this creates**, recorded so it is not discovered later: any lookup by email that forgets `WHERE deleted_at IS NULL` can now match a deleted account instead of the live one, and two rows can legitimately share an address. The index makes the correct query natural but cannot force it. This is a rule for `P0-11`'s repository layer, noted in the feature spec's open questions.

**Specification impact** — `docs/DATABASE/02-USERS.md` amended: the `UNIQUE` keyword removed from the column, with a blockquote stating that uniqueness comes from `idx_users_email` and why. The `P0-07` DoD required exactly this — an ADR *and* the document corrected in the same change.

---
### ADR-032 — `media.invitation_id`'s foreign key is added by `P0-09`, not `P0-08`

**Date** 2026-09-10 · **Status** Accepted · **Task** `P0-08`

**Context** — Three tables reference each other across a task boundary:

```
template_assets.media_id        -> media               (both P0-08)
media.invitation_id             -> invitations         (P0-09)
invitations.template_version_id -> template_versions   (P0-08)
```

`media` must exist in `P0-08` because `template_assets` references it. But `media.invitation_id` references `invitations`, which `P0-09` creates. There is no ordering of these four tables that satisfies every foreign key within one migration.

The `P0-08` card notices half of this — step 5 says "`media` is created first in the same migration" — but not the half that crosses into the next task.

**Decision** — Create the `invitation_id` **column** in `P0-08` exactly as documented (`UUID`, nullable, with `idx_media_invitation`), and add the **foreign key constraint** in `P0-09` with `ALTER TABLE media ADD CONSTRAINT ... FOREIGN KEY (invitation_id) REFERENCES invitations(id) ON DELETE CASCADE`.

The final schema matches `docs/DATABASE/06-MEDIA.md` exactly. Only the moment the constraint appears differs, and it differs by one migration.

**Alternatives considered**

- **Move `media` into `P0-09`.** Then `template_assets` cannot be created in `P0-08` either, so `P0-08` becomes three tables and `P0-09` becomes eleven — moving the problem rather than solving it, and unbalancing two tasks that are already sized.
- **Make `media.invitation_id` a plain UUID with no constraint, permanently.** Rejected outright: the referential rule is the thing that stops orphaned media accumulating when an invitation is deleted.
- **Create a stub `invitations` table in `P0-08` and alter it later.** Worse in every way — a half-defined table that `P0-09` would have to reconcile against the document.

**Consequences** — Between `0002` and `0003` there is a window where `media.invitation_id` accepts any UUID, including one that references nothing. Nothing writes to `media` in that window, so the exposure is theoretical, but the real risk is not the window: it is that **the constraint is simply forgotten** and the window never closes.

Three things close it:

1. `P0-09`'s task card gains an explicit step and a DoD line for the `ALTER TABLE`.
2. A test in `P0-08` asserts the constraint is **absent**, with a comment saying it must be replaced — not deleted — when `P0-09` lands. A test that starts failing is a much louder reminder than a note.
3. This ADR.

**Specification impact** — None. `docs/DATABASE/06-MEDIA.md` describes the end state, which is what the schema reaches at `0003`.

---
### ADR-033 — `invitations.slug` is unique among live invitations only

**Date** 2026-09-10 · **Status** Accepted · **Task** `P0-09` · **Amends** `docs/DATABASE/04-INVITATIONS.md` · **Follows** ADR-031

**Context** — The same mistake ADR-031 corrected in `docs/DATABASE/02`, in a second file. `docs/DATABASE/04` declares:

```sql
slug VARCHAR(50) UNIQUE,
CREATE UNIQUE INDEX idx_invitations_slug ON invitations(slug) WHERE deleted_at IS NULL;
```

What makes this one clearer than the `users.email` case is that the document then states the intent in its own Notes:

> The `slug` unique constraint only applies to rows where `deleted_at IS NULL` (partial unique index) so a slug can be reused after the old invitation is truly deleted.

A column-level `UNIQUE` applies to every row, soft-deleted ones included. With it in place that sentence is false and the partial index can never fire.

**Decision** — The partial unique index is the only uniqueness rule on `invitations.slug`. The column-level `UNIQUE` is dropped and `docs/DATABASE/04` is amended, with a note explaining why the two cannot coexist.

**Consequences** — A deleted invitation releases its public address immediately, which is what the document intends. Three tests cover it: a duplicate among live invitations is rejected, the slug is reusable after a soft delete, and a **third** live invitation is still refused — that last one because the obvious wrong fix, removing uniqueness altogether, would satisfy the second.

A fourth test asserts that many invitations may have **no** slug at all. Drafts have none, and NULLs do not collide in a unique index; that is worth pinning rather than assuming, because it is the normal state of every invitation before publication.

**Two files now share this correction.** That is a pattern rather than a coincidence — the specification was written with `UNIQUE` as a reflex on any column that ought to be unique, without considering soft deletes. Any remaining table with both `deleted_at` and a `UNIQUE` column should be checked before its schema task. `media` is the only other soft-deleted table and has no unique column, so `users` and `invitations` are the whole set.

**Specification impact** — `docs/DATABASE/04-INVITATIONS.md` amended: `UNIQUE` removed from the `slug` column, and the Notes entry extended to say the column carries no constraint of its own and why.

---
### ADR-034 — Secrets live in per-environment scopes, and the split is enforced in code

**Date** 2026-09-10 · **Status** Accepted · **Task** `P0-18`

**Context** — `docs/DEVOPS/00` requires staging and production configuration to be "managed via a secret manager … NEVER committed to the repo", and requires staging to use the payment provider's sandbox credentials while production uses live.

Those are two different problems. Keeping secrets out of the repository is a process question with a mechanical answer. Keeping them in the *right* environment is not: a live payment key on staging is a valid string of the right shape and length, and every per-field check passes it.

**Decision** — Three things, in increasing order of how much they actually protect.

1. **Per-environment scopes, not folders in one store.** Development uses a git-ignored `.env`; staging and production use separate scopes of the secret manager. A single store with a naming convention makes a cross-environment read a typo away, and the typo that matters is reading production credentials into staging.

2. **Secret scanning at commit time**, `.githooks/pre-commit` running `scripts/check-secrets.mjs`. It blocks. A leaked credential is not recoverable by deleting the commit — once it reaches a shared history it is rotated or it is compromised — so the only useful moment to catch it is before it lands.

3. **The environment split is enforced by the service refusing to start.** `backend/api/src/config/secret-rules.ts` rejects a live Midtrans key outside production, a sandbox key inside it, a short signing key, a non-HTTPS origin and a localhost database in production. Exit 78, naming every violation at once.

The third is the one that earns its place. The first two stop a secret being where it should not be; only the third stops a *correct* secret being used in the wrong place, and that is the failure with real money attached.

**Alternatives considered**

- **A `PAYMENT_MODE=sandbox|live` flag.** Rejected: it adds a value someone must remember to flip in step with the key, and a mismatch between flag and key is a new failure mode. The provider's `SB-` prefix already carries the information.
- **Rely on deployment discipline.** That is what the document already asks for. `P0-18`'s card asks for the two to be non-interchangeable "by configuration mistake", which means the machine has to catch it.
- **Scan in CI only.** CI is deferred (ADR-028), and a commit-time hook catches the leak one step earlier regardless.

**Consequences** — The sandbox-in-production check is the one most likely to be questioned, because it refuses a configuration that "works". It works in the worst possible way: every payment succeeds against the provider's test environment, no money arrives, and the orders look paid. Nothing errors, so nothing alerts.

The scanner will produce false positives — it did on its first run, flagging a fake JWT used as a test fixture for the redactor. The documented escape is a word like `example` on the line, which also makes it read as a placeholder to a human. That is deliberate: a scanner that cries wolf gets disabled, and a disabled scanner catches nothing.

`--no-verify` bypasses the hook, and with CI deferred nothing else checks. `deploy/SECRETS.md` says that if it is used, the value should be treated as compromised.

**Specification impact** — None. `docs/DEVOPS/00` describes the intent; this implements it and adds the enforcement the document assumes.

---
### ADR-035 — Logging is one package, and a build guard keeps it that way

**Date** 2026-09-10 · **Status** Accepted · **Task** `P0-19.1`

**Context** — `docs/DEVOPS/06` § Mandatory Redaction requires redaction "at the logger middleware level, not relying on manual developer discipline each time".

`P0-12` implemented that for the API. `P0-15` gave the worker a **separate** logger with a comment on it: "NOTE: this does NOT redact … the worker logs only fields it constructs itself … That is a real limitation and it is written down rather than assumed." The `P0-15` record predicted the cost and named `P0-19` as the place to fix it. `P0-19` did not fix it, and paid the prediction: a crash-on-startup bug had to be fixed **twice**, once per copy.

Two tasks later the worker still had a logger that wrote whatever it was handed, in clear text.

**Decision** — Three parts.

1. **`packages/logging` (`@wi/logging`) owns redaction, request context and job trace.** It exports `createLogger(config, destination?)` rather than a logger instance, because the service name differs per surface and a package that decides it would need to read an environment variable on behalf of its consumer.

2. **Each surface owns its instance.** `backend/api/src/shared/logging/logger.ts` and `backend/worker/src/logger.ts` are now four lines each: read `SERVICE_NAME`, call `createLogger`. The API additionally **pre-binds** `logSecurityEvent` to its security logger, because the package's signature takes the logger first and passing `logger` instead of `securityLogger` would compile, run, and silently move a security event from the 1-year retention stream to the 90-day one.

3. **`scripts/check-logger-construction.mjs` refuses a `pino()` call outside `packages/logging/src/`**, blocking in `scripts/verify.sh` and `.githooks/pre-push`. Tests are exempt, because a test that builds its own instance to capture output is doing the opposite of hiding a leak.

The third part is the one that matters. A comment saying "this does not redact" is not a mechanism — it survived four tasks and changed nothing. A logger built directly from `pino()` produces the same field names at the same level on the same stream; nothing about it looks wrong. The guard is the difference between a rule and a hope.

**Alternatives considered**

- **Export a ready-made `logger` singleton.** Rejected: the package would have to read `SERVICE_NAME` for its consumer, and the worker sets a different one per pool.
- **Leave the duplication and add a test to each surface.** Rejected: it is the arrangement that just failed. The duplicated crash fix is the evidence.
- **A lint rule instead of a script.** Reasonable, and the better home once `P0-17` wires ESLint. The script works today, with CI deferred (ADR-028), and moving it later is a small edit.

**Consequences** — The worker redacts for the first time. Anything the worker logs — a whole job payload, an error carrying a connection string with a password in it — now goes through the same key-name walk as the API.

`createLogger` gained an optional `destination` parameter purely so a test can assert what *that function* produces. This is not cosmetic: the suite inherited from `P0-12` builds its own pino instance with a copy of the formatters, so deleting the `log` formatter from `logger.ts` leaves all 39 of its assertions passing. `logger.spec.ts` closes that. Measured by mutation: replacing `redact(object)` with `object` fails exactly two tests in `logger.spec.ts` and none in `logging.spec.ts`.

The guard is a text check and can be evaded. It is not aimed at a determined author; it is aimed at the ordinary one who reaches for `pino()` because that is what the docs for pino say to do.

**Specification impact** — None. `docs/DEVOPS/06` already required this; the code did not do it.

---
### ADR-036 — The container dependency layer is keyed on the lockfile, not a hand-written list of workspace members

**Date** 2026-09-10 · **Status** Accepted · **Task** `P0-19.1`

**Context** — `backend/api/Dockerfile` used the standard monorepo Docker recipe: `COPY` every workspace member's `package.json` individually so the `pnpm install` layer caches on manifests alone rather than on the whole source tree.

`P0-19` found that list two members stale (`packages/storage`, `e2e`) and recorded it under *What to Watch*: "The Dockerfile's hand-maintained package list will go stale again." The failure is silent — the image builds, and the container serves whatever the layer cache last produced. `P0-19` found it only because E2E asked the running container for a route that had existed since `P0-13` and got a 404.

`P0-19.1` added a third package and had to touch the list again.

**Decision** — Delete the list. `pnpm fetch` populates the store from **the lockfile alone** — it reads no `package.json` at all — so the dependency layer's cache key becomes `pnpm-lock.yaml`. The build stage then does `COPY . .` and installs from the warm store.

`pnpm-workspace.yaml` travels with the lockfile, because it carries the `allowBuilds` decisions; without it `pnpm fetch` refuses with `ERR_PNPM_IGNORED_BUILDS` rather than silently skipping native postinstalls. It lists globs, not members, so it cannot go stale the way the manifest list did.

The build commands also lose their hand-kept list: `pnpm --filter @wi/api... build` (trailing dots) builds the target and everything it depends on, in graph order.

**Alternatives considered**

- **Add `packages/logging` to the list and move on.** The obvious option, and it is what the previous two tasks each did. Three strikes.
- **`COPY . .` with no fetch stage.** Correct, and loses dependency-layer caching entirely: every source edit re-downloads every package.
- **Generate the list with a script.** A generated list still has to be regenerated, which is the same failure with an extra step.

**Consequences** — The cache key is now the lockfile, so adding a dependency anywhere re-fetches everything. Adding a dependency is rare; forgetting a package is not, and the second failure is silent while the first is a slow build.

**`--prefer-offline`, not `--offline`.** `--offline` was tried first, because it would *prove* the fetch layer complete — a missing package would fail the build rather than quietly reaching the network. It does not work: pnpm 11 verifies the lockfile against its supply-chain policies on every install, and that check reads registry metadata `pnpm fetch` does not mirror (`ERR_PNPM_NO_OFFLINE_META`). Package tarballs still come from the warm store; what crosses the network is metadata. Recorded because "offline" was the stronger claim and this is not it.

`backend/worker/Dockerfile` had the same latent bug in its build command and it stopped being latent in this task: it ran `pnpm --filter @wi/worker build`, so no workspace dependency had a `dist/`, and the worker's first type-level workspace import failed the image build outright. Fixed the same way. Its dependency layer already copies `packages/` wholesale, so it never had the manifest-list problem.

**Specification impact** — None. `docs/DEVOPS/02` sketches a single-package Dockerfile; the monorepo already deviates from it and the deviation is not new here.

---
### ADR-037 — The section keys and the component registry are closed, and the registry is append-only

**Date** 2026-09-10 · **Status** Accepted · **Task** `P0-20`

**Context** — `docs/PLAN/07` § Section System lists ten sections and shows a `component` field holding "component name in the renderer library". It does not say whether either vocabulary is closed. `docs/FRONTEND/04` § Component Registry resolves the name through a lookup table, which implies a fixed set at render time but says nothing about validation time.

**Decision** — Three parts.

1. **`section_key` is an enum of exactly ten values.** The reason is `docs/PLAN/07` § Template Compatibility & Migration: switching templates "matches the `section_key` present in both templates". With free-text keys, two templates that both mean "the gallery" but spell it `gallery` and `photos` silently drop the user's toggles and their section order on switch — data preserved, presentation scrambled, and no error anywhere.

2. **`component` must be registered, and registered *for that section key*.** Binding a component to one section is stricter than the document asks. It costs a lookup and it rejects `{ "section_key": "gallery", "component": "HeroClassic" }`, which passes any name-only check and renders a hero where the gallery belongs.

3. **The component registry is append-only.** `docs/PLAN/07` § Backward Compatibility already requires a breaking component change to ship as a new name (`GalleryGridV2`) "because older template versions explicitly reference the old component name". Combined with BR-3.1 — an invitation locks a version forever — removing a name breaks every invitation locked to a version that used it. That is R5 in `docs/PLAN/18`, and this makes it a rule the validator holds rather than a risk someone remembers.

**Alternatives considered**

- **Free-text `section_key` with a documented convention.** Rejected: the failure is silent and only appears on template switch, which is the one moment a user is already anxious about losing their data.
- **Validate the component name only, not its section.** Rejected: it costs nothing to also check the pairing, and the mispairing is exactly the mistake a copy-pasted section entry makes.
- **Keep the component registry in `packages/template-renderer`.** Rejected for now: the API must validate a definition without importing React. The names live in `@wi/schema`; the renderer owes it a parity test when it exists (`P0-22`/Phase 2), and that obligation is written into `component-registry.ts` rather than assumed.

**Consequences** — Adding a section type is a deliberate edit in two places: a key here and a component there. That is the intended friction — a new section is a product decision, not a template-authoring one.

The parity test does not exist yet, so today nothing proves these eleven names correspond to real components. They are a contract the renderer must satisfy, and until `P0-22` they are only a contract.

**Specification impact** — None. Both closures are readings of existing requirements rather than new ones.

---
### ADR-038 — `border_radius` and `typography.scale` are enumerated, with values `docs/` does not give

**Date** 2026-09-10 · **Status** Accepted · **Task** `P0-20` · **Open question** OQ-20

**Context** — `docs/PLAN/07` § Theme Variables shows a theme by example:

```json
"typography": { "heading_font": "Playfair Display", "body_font": "Lato", "scale": "default" },
"spacing": "comfortable",
"border_radius": "rounded"
```

`spacing` is safe — the prose names all three values (`compact | comfortable | spacious`). For `scale` and `border_radius` the document gives exactly one example value each and no vocabulary.

**Decision** — Enumerate both, and invent the missing values:

- `typography.scale`: `compact | default | large`
- `border_radius`: `none | subtle | rounded | full`

Raised as **OQ-20** in `TASKS/BACKLOG.md` rather than decided silently, per `CLAUDE.md`.

**Alternatives considered**

- **Accept any string.** The honest option given the document, and rejected: a theme value becomes a CSS custom property, and an unknown one renders as *nothing* rather than as an error. A template with `border_radius: "roundeed"` would have square corners on every invitation and no signal anywhere.
- **Block `P0-20` on the answer.** Rejected: `P0-20` is a hard prerequisite for editor work (`docs/PLAN/16` § Critical Dependencies), and blocking the template system on a design-token vocabulary would stop the phase for a question whose answer is cheap to change.

**Consequences** — Widening an enum later is free: existing stored definitions stay valid. Narrowing it is a migration over JSONB in every `template_versions` row, which is precisely why enumerating now beats accepting any string now.

The reference template (`P0-21`) will use `rounded` and `default`, so the invented values are unexercised until a second template exists. If the answer to OQ-20 differs, the change is a one-line edit to two `z.enum` calls and — if a stored definition used a value being removed — a data fix. With one template that is a single row.

**Specification impact** — None yet. If OQ-20 is answered, `docs/PLAN/07` § Theme Variables should gain the vocabularies so the next reader does not have to find this ADR.

---
### ADR-039 — Design tokens are CSS, not a JavaScript config

**Date** 2026-09-11 · **Status** Accepted · **Task** `P0-22`

**Context** — `docs/UI-UX/06` makes the token set "the single source of truth for application UI components" and `docs/FRONTEND/00` names "utility-first CSS (Tailwind) + design tokens". Three applications consume them: `web-app` and `public-invite` on Next.js, `admin` on Vite.

The conventional arrangement is a `tailwind.config.js` exporting a theme object, imported by each app, plus a parallel set of CSS custom properties for anything Tailwind cannot express. That is two declarations of every value.

**Decision** — The tokens live in `packages/ui/src/tokens.css` as a Tailwind v4 `@theme` block, and nothing else declares a colour, size or spacing value.

Tailwind v4 reads `@theme` and does two things with it: emits every entry as a custom property on `:root`, and generates the utility classes named after it. So `bg-primary-600`, `var(--color-primary-600)` and the value in the file are the same declaration — they cannot disagree, because there is only one.

A **semantic layer** sits on top: `--color-surface`, `--color-text`, `--color-border-strong`. Components reference those, never a ramp step. That is the structure `docs/UI-UX/08` § Dark Mode asks to be left possible — "all the tokens above have a paired dark variant whose structure is already planned in the design tokens (not hard-coded colors per component)" — so a dark theme becomes a second block of definitions with no component touched.

**Alternatives considered**

- **A JavaScript config object.** Rejected: two declarations, and the CSS half is the one that drifts because nothing type-checks it.
- **Plain CSS with hand-written classes, no Tailwind.** Tempting for a package, and rejected because `docs/FRONTEND/00` names Tailwind and because the arbitrary-value escape hatch (`bg-[#fff]`) is the exact thing `scripts/check-design-tokens.mjs` can grep for. A bespoke class system gives the guard nothing to look at.

**Consequences** — Every app imports one stylesheet. `admin` and `web-app` import `@wi/ui/tokens.css`; **`public-invite` deliberately does not** — it imports bare Tailwind, because an invitation's colours come from `template_versions.theme` and inheriting the dashboard's indigo would give every wedding the same palette.

`scripts/check-design-tokens.mjs` enforces the rule mechanically, with `tokens.css` itself exempt. A rule forbidding colours in the file whose job is declaring colours would be incoherent.

**Specification impact** — None.

---
### ADR-040 — `@wi/ui` is an ESM package, so `"use client"` survives compilation

**Date** 2026-09-11 · **Status** Accepted · **Task** `P0-22`

**Context** — Next.js's App Router renders on the server by default. A component holding state, using a ref, or receiving an event handler must declare `"use client"` as the **first statement** in its module.

Every other package in this repository emits CommonJS. `tsc` prepends `"use strict"` to a CommonJS module, which puts it in front of `"use client"`, and Next then does not see the directive at all. The symptom is a build error naming the app, not the library.

**Decision** — `packages/ui` sets `"type": "module"`. ESM output carries no `"use strict"` prologue, so the directive stays first.

Two further consequences were forced by the same rule and are worth recording:

1. **Only the interactive components carry the directive.** `Badge`, `Card`, `Skeleton`, `Avatar`, `Stepper` and `Spinner` render on the server; marking them would pull them into the client bundle for nothing.
2. **`InteractiveCard` and `buttonClassName` moved out of their original files.** Anything exported from a client module is unreachable from the server — *including a pure function*. The home page renders a `<Link>` styled as a button, and the build failed with "Attempted to call buttonClassName() from the server". The class recipe now lives in `button-class.ts` with no directive, and `InteractiveCard` in its own file so `Card` can stay on the server.

**Alternatives considered**

- **Ship source and let each app transpile it.** `transpilePackages` is configured anyway, but the package's imports use NodeNext `.js` specifiers, which bundlers do not rewrite to `.tsx`. It would have meant changing every import in the package to suit one consumer.
- **Put `"use client"` on the barrel.** It does not work: the directive applies per module, and the barrel re-exporting a server component does not make it one.

**Consequences** — `@wi/ui` is ESM while the backend packages are CommonJS. That is not an inconsistency to tidy up: the backend runs on Node and the UI package is consumed only by bundlers, and the two have different correct answers.

**Specification impact** — None.

---
### ADR-041 — The component workbench is a route in the app, not Storybook

**Date** 2026-09-11 · **Status** Accepted · **Task** `P0-22`

**Context** — `P0-22` step 8 asks for "a component workbench (Storybook or equivalent) with an axe check per story".

**Decision** — `frontend/web-app/src/app/workbench` renders every component in every state, each wrapped in a `<section data-story="...">`. `e2e/tests/workbench.e2e.ts` enumerates those sections from the DOM and runs axe against each one.

**Why not Storybook** — It is a second build, a second dev server, a second set of framework adapters, and a second place a component can be configured differently from how it ships. Its axe addon audits Storybook's rendering, not the application's.

A route inside the real app is compiled by the app's build, uses the app's stylesheet and the app's token values, and is audited by the E2E harness `P0-19` already built — **in a real browser**, which is the only environment where `color-contrast` can run at all. The jsdom pass in `@wi/ui` disables that rule because jsdom has no layout engine.

**Consequences** — This is not a free choice; it has a cost that the task's own findings demonstrate. The browser pass caught a contrast failure (`Dropzone`'s `opacity-60` blending to 4.49:1) that neither the jsdom axe pass nor the arithmetic token test could see, because neither renders pixels. Storybook would have caught it too. What it would not have caught is that the failure is in what the app actually ships.

The stories are read from the DOM rather than from a list, so adding a component to the workbench is what puts it under the browser audit — and nothing else does. That is the rule, and it is written at the top of both files.

**Specification impact** — None. `docs/UI-UX/17` § Testing asks for "axe-core/Lighthouse accessibility audit in CI for key pages"; this is that, for the component library.

---
### ADR-042 — The domain is `vizunicum.my.id`, not `zedth.my.id`

**Date** 2026-09-11 · **Status** Accepted · **Task** `P0-23` · **Supersedes** the hostname table in ADR-024 · **Deciders** Project owner

**Context** — ADR-024 fixed the publishing addresses on `zedth.my.id` and described `invitation.zedth.my.id` as "already in service". `P0-23` was blocked partly on DNS control; the project owner supplied a Cloudflare account token for **`vizunicum.my.id`** instead and confirmed it replaces the old domain entirely.

Verified rather than assumed:

| | |
|---|---|
| Zone | `vizunicum.my.id`, `active`, Free plan |
| Zone ID | `2fba520cb97a047fefdd89b3e710dd0a` |
| Nameservers | `ned.ns.cloudflare.com`, `raquel.ns.cloudflare.com` |
| Moved from | Rumahweb (`nsid1-4.rumahweb.*`), registrar PT Digital Registra Indonesia |
| Activated | 2026-09-10 |
| `app` / `invitation` / `admin` | **NXDOMAIN** — none of them exist |

That last row is why this is an ADR and not a find-and-replace. ADR-024 recorded one host as already serving traffic; on the new domain nothing is. `docs/PLAN/10` § Hostnames said "exists today" and was corrected in the same change.

**Decision** — Every hostname becomes `*.vizunicum.my.id`:

| Host | Serves | Added at |
|---|---|---|
| `invitation.vizunicum.my.id` | Public invitations at `/{slug}` | `P0-23` |
| `app.vizunicum.my.id` | The application and `/api/*` | `P0-23` |
| `admin.vizunicum.my.id` | The admin panel | `P5-01` |

**Nothing else about ADR-024 changes.** Path-based publishing, three fixed hosts, no wildcard DNS, no wildcard certificate, the public host serving only invitations, and the `slug_blocklist` collision defence all stand. This is a change of domain, not of address strategy — which is why ADR-024 keeps its status and gains a pointer rather than being rewritten.

**Alternatives considered**

- **Keep `zedth.my.id` for production and use `vizunicum.my.id` for staging only.** Put to the project owner as an explicit option and rejected: the whole domain moves.
- **Rewrite ADR-024 in place.** Rejected. `MEMORY/` is append-only, and an ADR edited to match the present erases the fact that the decision changed — which is the one thing a reader six months from now needs to see. The same reasoning kept `MEMORY/records/2026-09-09-pricing-and-publishing-address.md` untouched: it was accurate when written.

**Consequences** — 37 files changed outside `MEMORY/`: `docs/`, `TASKS/`, the two Next configs, the Helm values, the API's config tests and the api-client. `MEMORY/` was deliberately excluded and still says `zedth.my.id` in four places, all of them historical.

The domain is on Cloudflare's **Free** plan. That is fine for DNS, universal TLS and the tunnel; it does **not** include the WAF rule sets `docs/SECURITY/10` assumes for rate limiting at the edge. Not a blocker for staging — the API rate-limits itself (`P1-08`) — but production should not be planned around edge WAF rules that are not on this plan.

**Specification impact** — `docs/PLAN/10` § Hostnames amended: the domain named, the provenance recorded, and "exists today" corrected to `P0-23` because it is no longer true.

---
### ADR-043 — `APP_ENV` is the deployment environment; `NODE_ENV` stays the build mode

**Date** 2026-09-11 · **Status** Accepted · **Task** `P0-23`

**Context** — `docs/DEVOPS/00` § Environment List defines **four** environments: development, test, staging and production. `NODE_ENV` has **three** legal values and is read by Node, React and every bundler as a build mode.

The code used `NODE_ENV` for both, and deploying staging made the collision concrete:

- `docs/DEVOPS/00` § Parity requires staging to be "as close as possible to production … the difference should only be resource/data scale". That means a production **build**: `NODE_ENV=production`.
- `docs/DEVOPS/00` § Environment List requires staging to carry "realistic dummy data, periodically reset … from curated seed data", and § Configuration requires **sandbox** payment credentials.

With one variable those are contradictory. `backend/api/src/infra/db/seed.mts` refused to run because `NODE_ENV=production` — on the one deployed environment that is supposed to be seeded. Worse and quieter: `secret-rules.ts` asked `NODE_ENV === "production"` before deciding whether a **live Midtrans key** was acceptable, so a production build on staging would have accepted one. That is the single check that file exists for.

The test suite had already noticed. `backend/api/test/secret-rules.spec.ts` passed `NODE_ENV: "staging"` in four places — a value `NODE_ENV` never allowed — because "staging" was what the assertions meant.

**Decision** — Two axes.

| | Values | Read by | Answers |
|---|---|---|---|
| `NODE_ENV` | development, test, production | Node, React, bundlers | How was this built? |
| `APP_ENV` | development, test, staging, production | This application | Which deployment is this? |

`APP_ENV` defaults to `NODE_ENV` when unset, so development and test need no new variable and behave exactly as before. A deployed environment sets it explicitly; staging runs `NODE_ENV=production APP_ENV=staging`.

Every environment decision in the application now reads `APP_ENV`: the live/sandbox payment key rules, the production-only origin and signing-key checks, the localhost-database check, and the seed guard.

**Alternatives considered**

- **Add `staging` to `NODE_ENV`.** Rejected: it is not ours to extend. React's development build ships with different code, bundlers branch on it, and a value they do not recognise sends them down the development path — which would put a development React build on staging and break parity in the one direction the document forbids.
- **Key the seed on the database host instead.** The seed already has that check (`looksRemote`), and it is not enough: it passes for any compose stack, including a production one.
- **Leave it and seed staging with `NODE_ENV=development` for one command.** What I nearly did. Rejected: it bypasses a guard rather than fixing the model, and it leaves the live-payment-key hole open, which is the serious half.

**Consequences** — `.env.example` and `deploy/staging.env.example` gain `APP_ENV`. Five new tests pin the behaviour, including "refuses a live payment key on staging", which fails against the old code.

The four `NODE_ENV: "staging"` lines in `secret-rules.spec.ts` became `APP_ENV: "staging"` and are now legal values rather than a value the schema would have rejected had the test ever gone through it.

**Specification impact** — None. `docs/DEVOPS/00` already described four environments; the code now has a way to say which one it is.

---
### ADR-044 — The breached-password check fails open, loudly

**Date** 2026-09-11 · **Status** Accepted · **Task** `P1-01`

**Context** — `docs/SECURITY/03` § Password recommends checking a new password "against a list of common/breached passwords (e.g., via the haveibeenpwned k-anonymity API)". It does not say what to do when that API cannot be reached, and `P1-01` step 4 requires the answer to be decided and recorded rather than defaulted into.

The check sits on the registration path and on password change. Both are moments a user is actively waiting.

**Decision** — **Fail open, and emit a security event every time.**

An unreachable API, a timeout, a non-200, or a body that does not parse all produce `{ status: "unavailable" }`, the password is accepted on the strength of the remaining rules, and `logSecurityEvent("auth.breach_check_unavailable", …)` fires at `warn`.

`checkBreached` reports `unavailable` as a **distinct value** from `safe`. That is the load-bearing part: folding them together would make the caller unable to tell a clean bill of health from a control that is switched off, and the fail-open decision would become unobservable by construction.

**Alternatives considered**

- **Fail closed.** Rejected. It blocks a couple from registering during a third party's outage, for a control the specification itself calls *recommended* — while the controls it makes mandatory (minimum length, and `P1-07`'s five-attempts-per-fifteen-minutes) keep working. A wedding invitation is bought once, often late at night, often on a phone; "try again later" is a lost customer for a reason they will never understand.
- **Fail open silently.** The default if nobody thinks about it, and the reason this is an ADR. A control that can be down for a month without anyone knowing is not a control.
- **Queue the check and validate asynchronously.** Rejected: by then the password is stored, and the only remaining action is emailing the user to say their password is bad — which is worse for them than a rejection at the moment they chose it.

**Consequences** — During an HIBP outage, weak-but-long passwords that are not the user's own name will be accepted. That is the accepted cost, bounded by the other rules.

The security event is the compensating control and it is only as good as whoever watches it. `docs/DEVOPS/07` § Alerting has no rule for it yet; `P0-17`/`P6` should add one, because a warn-level line nobody alerts on is the silent failure this ADR exists to avoid, one step removed.

The check is deliberately **not** run at login. Holding a plaintext password against a third-party call on the hottest auth path buys nothing: the account already exists, and the only available action is one the user did not ask for.

**Specification impact** — None. `docs/SECURITY/03` left this open; it is now decided.

---
### ADR-045 — argon2id at 64 MiB, t=3, p=1, measured on the deployment host

**Date** 2026-09-11 · **Status** Accepted · **Task** `P1-01`

**Context** — `docs/SECURITY/03` § Password requires argon2id (or bcrypt ≥ 12) but names no parameters. `P1-01` step 2 asks for them to be "measured on hardware resembling the deployment target rather than copying values from a blog post".

The deployment target exists as of `P0-23`, so this was measured on it rather than on something resembling it: Ubuntu 24.04, 4 cores, 15 GiB, inside `node:24-alpine` with `--cpus 4`. Median of five hashes after a warm-up:

| memory | t | p | median |
|---|---|---|---|
| 32 MiB | 2 | 1 | 94 ms |
| 32 MiB | 3 | 1 | 126 ms |
| 64 MiB | 2 | 1 | 195 ms |
| **64 MiB** | **3** | **1** | **277 ms** |
| 64 MiB | 3 | 2 | 162 ms |
| 64 MiB | 4 | 1 | 359 ms |
| 128 MiB | 3 | 1 | 580 ms |

**Decision** — `memoryCost: 65536` (64 MiB), `timeCost: 3`, `parallelism: 1`, argon2id.

**Over three times OWASP's floor on the dimension that matters.** The current OWASP minimum for argon2id is m=19 MiB, t=2, p=1. Memory is what makes argon2 expensive to attack on a GPU, so it is where the budget goes.

**277 ms is affordable *here*.** A wedding invitation service sees logins per minute, not per second — a couple signs in, edits, and leaves. With `P1-07`'s rate limiting the sustained hash rate an attacker can force is negligible. On a service with a morning login storm this would be the wrong number, which is why the measurement and the reasoning are recorded together rather than just the values.

**p=1 although p=2 is faster.** 64 MiB/t=3/p=2 is 162 ms, but parallelism spends *cores per hash*, and this host has four shared with eight other compose projects. One core per login is predictable; two makes concurrent logins contend with everything else on the box. Latency is not the binding constraint.

**Alternatives considered**

- **128 MiB.** 580 ms, and 128 MiB of resident memory per concurrent login on a shared 15 GiB host. The memory pressure is the real objection, not the latency.
- **bcrypt cost 12**, the documented fallback. Rejected: it has no memory-hardness parameter at all, which is the property being bought here.
- **Copy OWASP's numbers unmeasured.** They would have been *lower* than these, and nobody would have known whether the host could afford more.

**Consequences** — Raising these later does not rehash what already exists. `needsRehash` is implemented and exported for that, and `P1-03` is the only place it can be used — the sole moment a plaintext password and a stored hash are both in hand. That obligation is written into `password.service.ts` beside the function rather than left to be rediscovered.

The encoded hash is 97 characters, verified against the `varchar(255)` column in `docs/DATABASE/02` by a test rather than by arithmetic.

If production ever runs on materially different hardware, re-measure. These numbers are a property of that host, not of the algorithm.

**Specification impact** — None. `docs/SECURITY/03` names the algorithm and leaves the parameters to implementation.

---

### ADR-046 — `jose` for JWT, statically imported from a CommonJS build

**Date** 2026-09-12 · **Status** Accepted · **Task** `P1-03`

**Context** — `docs/SECURITY/03` § Tokens requires an HS256/RS256 access token. The stack table names no JWT library, so this was open.

The candidates were `jsonwebtoken`, `jose`, and roughly sixty lines of `node:crypto`.

**Decision** — `jose@6`.

**Why not `jsonwebtoken`** — the entire JWT vulnerability class is algorithm confusion, and `jsonwebtoken` is safe only when every call site passes `algorithms: ["HS256"]`. Omitting it is not a compile error, not a runtime error, and not visible in a passing test suite; it is visible only when someone presents an `alg: none` token. `jose` requires the algorithm list as an argument.

**Why not hand-rolled** — the primitive would have come from `node:crypto` and the encoding is base64url, so nothing would have been invented. But a reviewer cannot tell a correct hand-rolled verifier from a subtly wrong one by reading it, and the value of "one call site, obviously pinned" is not worth the value of "a library thousands of people audit".

**The awkward part, and why it is fine** — `jose@6` is ESM-only; `@wi/api` compiles to CommonJS under `module: NodeNext`. TypeScript 7 permits the static import, and Node 24 resolves it through `require(esm)`. **That was verified against the built `dist/` output, not just under Vitest**, because Vitest loads ESM natively and would have been green for a failure that only appears in production — which is exactly how `P0-19.1`'s `import.meta` bug reached a running container.

The risk this carries: a future change that gives `jose` a top-level `await` in its entry point would break `require(esm)` and the failure would be at startup, in the image, not in CI. Pinned major, and `P0-19`'s E2E suite exercises the built image.

### ADR-047 — `JWT_SIGNING_KEY` and `REFRESH_TOKEN_PEPPER` are required, at 32 characters, in every environment

**Date** 2026-09-12 · **Status** Accepted · **Task** `P1-03`

**Context** — both were optional in `env.schema.ts` because nothing used them, and `checkSecretRules` enforced a 32-character minimum **in production only**, on the reasoning that "a developer should not need a 32-character key to run the stack locally".

**Decision** — required, `min(32)`, in the schema, in all four environments. The production-only length rule is deleted.

**Why the development exemption was wrong** — a short HMAC key is brute-forceable offline from a single captured token wherever it runs. More practically: a development environment that tolerates a short key is where a short key comes from. The value gets copied to staging, and staging's is copied to production by someone in a hurry, and the one place it is checked is the one place nobody pastes by hand.

**What replaces it** — a rule the schema genuinely cannot express, because it depends on `APP_ENV`: in production, neither value may still be the placeholder from `.env.example`. That value is long, valid, and published on the internet, so it passes every per-field check while being shared by every deployment that copied the file.

**Cost** — staging has neither variable and will refuse to boot (exit 78, naming both) until they are generated on the host. That is the intended behaviour and is recorded as a deployment follow-up on `P1-03`, not as a surprise.

### ADR-048 — The refresh token is hashed with a pepper; the single-use tokens are not

**Date** 2026-09-12 · **Status** Accepted · **Task** `P1-03`

**Context** — `P1-02` stores email-verification tokens as a plain SHA-256. `docs/SECURITY/03` says refresh tokens are "stored **hashed** (not plaintext)" and says nothing about a pepper — but `REFRESH_TOKEN_PEPPER` has been in the environment schema since `P0-18`, reserved for this.

**Decision** — `refresh_tokens.token_hash` is `HMAC-SHA256(REFRESH_TOKEN_PEPPER, token)`. `user_tokens.token_hash` stays a bare SHA-256.

**Why they differ** — a verification token lives 24 hours and its worst case is that somebody confirms an address that was already theirs. A refresh token *is* the session: thirty days, accepted without a password, and a leak of the table is simultaneous account takeover for every logged-in user. The pepper lives in the environment rather than the database, so a dump alone — a backup on the wrong bucket, a read replica, a SQL injection — does not yield working credentials. It costs one HMAC.

**What it costs** — the pepper cannot be rotated without ending every session. That is recorded in `deploy/SECRETS.md`, and it is why the variable is required rather than defaulted: a missing pepper silently degrading to an unpeppered hash would be the worst of both.

### ADR-049 — A Google identity is unique across active accounts

**Date** 2026-09-12 · **Status** Accepted · **Task** `P1-04` · **Answers** `OQ-15`

**Context** — `docs/DATABASE/02` indexes `(oauth_provider, oauth_subject_id)` **non-uniquely**. `P0-07` shipped it exactly that way and raised `OQ-15` rather than inventing a constraint, with the note: "Decide it when the linking behaviour is actually designed."

`P1-04`'s step 3 designs it: *"Match on `(oauth_provider, oauth_subject_id)` **first**, then on verified email."*

**Decision** — `idx_users_oauth` becomes a UNIQUE partial index over active rows: `WHERE oauth_provider IS NOT NULL AND deleted_at IS NULL`. Migration `0005_unique_google_identity`.

**Why the answer is now forced** — step 3 turns the subject id from a lookup key into a **login key**, and `OQ-15` anticipated exactly this: "if a user can attach a Google identity to an existing account, subject id becomes a login key and a duplicate makes login ambiguous." A login whose outcome depends on which row Postgres returns first is not a design anyone would choose deliberately.

**Why partial over active rows** — the same reasoning as `idx_users_email` and ADR-031. A soft-deleted account must not hold a Google identity hostage until the hard delete runs days later, leaving the user unable to sign in again with the account they just deleted.

**Why the database and not only the service** — the service already cannot create a duplicate through the documented flow. The index is for everything else: a backfill, an admin correction, a hand-run data fix during an incident. A constraint that lives only in application code is a constraint that does not apply to the paths taken when things are going badly.

**Risk** — the migration fails if two active rows already share a subject id. Impossible through the documented flow (nothing has written these columns yet, and the email index prevents two active accounts on one address), and a failure would be the correct outcome rather than a silent choice between two accounts.

**This deviates from `docs/DATABASE/02`**, which writes the index as non-unique. The document should gain the `UNIQUE` and the predicate; recorded here as the deviation protocol requires.

### ADR-050 — The rate limiter fails closed on credential endpoints and open everywhere else

**Date** 2026-09-12 · **Status** Accepted · **Task** `P1-07`

**Context** — `P1-07` step 5 asks for the Redis-unavailable behaviour to be decided and recorded either way, and recommends this split. `docs/SECURITY/10` does not address it.

**Decision** —

| Policy | Redis down | Response |
|---|---|---|
| `login`, `register`, `forgot-password`, `reset-password` | **fail closed** | `503` |
| every other policy | **fail open**, logged at `error` | the request proceeds |

**Why credential endpoints fail closed** — with the limiter off, `POST /auth/login` accepts unlimited attempts against a live user table. That is a credential-stuffing window that opens exactly when the operator is distracted by a Redis incident, and it leaves no trace beyond `auth.login_failed` lines nobody is reading during an outage. A login outage is an outage: users are inconvenienced, nothing is lost, and it ends when Redis comes back.

**Why everything else fails open** — throttling protects capacity. Refusing every authenticated request because the *limiter* is unreachable converts a degraded dependency into a total outage. The traffic being defended against is hypothetical; the outage would be real and immediate.

**Why `503` and not `429`** — a `429` tells the client "slow down", which is false. A client implementing backoff would wait for a limit that is not the problem, and a human would read "too many attempts" and try a password reset. `503` says the service cannot answer, which is what is true.

**The cost, stated plainly** — a Redis outage takes login, registration and password reset down completely. That is the trade, deliberately made. `"every credential policy is fail-closed and nothing else is"` asserts the split so a new credential endpoint added without `failClosed` is caught by a test rather than discovered later.

**Revisit if** — Redis becomes a frequent source of incidents, or a second Redis is provisioned for rate limiting alone. A local in-process fallback counter was considered and rejected: per-instance counters multiply the effective limit by the instance count, which is a silently weaker control rather than an honest outage.

### ADR-051 — Deleting an account does not take its published invitations down

**Date** 2026-09-12 · **Status** Accepted · **Task** `P1-08` · **Answers** `OQ-11`

**Context** — `docs/API/02` offers `DELETE /users/me` and `docs/SECURITY/09` § Data Subject Rights frames it as a right. `docs/DATABASE/01` sets `invitations.owner_id` to `ON DELETE RESTRICT`. What happens when somebody requests deletion while their invitation is published and their wedding is next week was not specified, and `P1-08` step 5 asks for it to be decided rather than implemented by accident.

**Decision** — the account is soft-deleted and made unusable immediately; **published invitations keep serving until their own expiry**, and everything is hard-deleted together at the end of the retention window under BR-9. This is `OQ-11`'s recommendation, adopted.

**Why not an immediate takedown** — the case is concrete rather than theoretical. A couple has sent the link to three hundred guests who use it for the address, the time and the RSVP. Honouring a deletion request by breaking that removes data **the requester published on purpose, about themselves**, and lands the harm on people who did not ask for anything. A privacy control whose main effect is to strand third parties is the wrong control.

**Why the account still dies immediately** — `deleted_at` is set, every refresh token is revoked in the same transaction, and `SessionService` already filters on `deleted_at IS NULL`. The *invitation* outlives the login; the login does not outlive the request. Someone who deletes their account because they fear it is compromised gets what they need at once.

**Why the email is not scrambled** — ADR-031's partial unique index already frees the address for a new account, and keeping it readable is what lets support answer "did I delete this?" during the retention window. The hard delete under BR-9 removes it.

**The response says so.** `DELETE /users/me` returns `live_invitations` and a message naming the behaviour, because a user who deletes their account and then finds their wedding page still up should have been told that was the intent rather than discovering it.

**This is a legal question as much as a product one**, which `OQ-11` said and which adopting the recommendation does not change. If counsel disagrees, the change is to take published invitations down in `requestDeletion`; the test `"published invitations keep serving, and are counted"` is what would need inverting, and it is named so it can be found.

### ADR-052 — The free tier publishes once, for three days, and then the page stops being served

**Date** 2026-09-12 · **Status** Accepted · **Task** Amends BR-1.4, adds BR-2.8 · **Supersedes part of** ADR-023

**Context** — ADR-023 set the free tier at one unpaid draft. It did not say whether that draft could be published. The project owner settled it on 2026-09-12, choosing the strictest of three options: the free invitation **may** be published, for **three days**, after which guests get a **404** and the owner is prompted to upgrade.

The alternatives were "cannot publish at all without payment" (simplest) and "trial publish, then keep serving with an upgrade banner" (gentlest). The owner picked the version that is hardest on free users and clearest about the product's value: a guest never sees a half-paid invitation.

**Decision** — a trial publish behaves exactly like a paid publish except for its expiry and what happens afterwards:

| | Paid publish | Trial publish |
|---|---|---|
| `status` | `published` | `published` |
| `expiry_date` | from the purchased package | `today + 3 days` |
| At expiry | `expired`, stops being served | `expired`, stops being served |
| Owner sees | renewal prompt | **upgrade prompt** |

**No new status and no new column**, and that is the load-bearing part of this ADR.

The obvious implementation is a `needs_upgrade` boolean beside `status = 'published'`, which is what "give it a flag" suggests. It was rejected: the public renderer would then have to consult **two** fields to decide whether a page is visible, and forgetting the second leaves a wedding invitation live forever after its trial ended. One source of truth for "is this public" is `status`, and `scripts/check-status-writes.mjs` already guarantees that only `InvitationStatusService` can change it.

So a trial publish sets `expiry_date` three days out and the **existing** BR-2.6 sweep moves it to `expired` on its own. Nothing new is built for the expiry itself.

**The guest-facing 404 needed no work, and my first draft of BR-2.8 was wrong about it.**

I wrote that a lapsed trial should 404 while a lapsed *paid* invitation showed an "invitation has ended" page — a distinction the owner's chosen option implied. `docs/API/08` line 37 already forbids exactly that: the public endpoint answers 404 for anything whose status is not `published`, "WITHOUT leaking the specific reason (e.g., not explicitly distinguishing 'never published' vs 'intentionally unpublished' vs 'expired')".

So the behaviour the owner asked for is already the specified behaviour, and adding the distinction would have contradicted an explicit instruction in order to build something nobody needed. BR-2.8 was corrected before any code was written.

**Where the difference does live**: the owner's dashboard, which shows an upgrade prompt rather than a renewal prompt. That is derived from whether the invitation ever reached `paid` — read from `invitation_status_history`, the same predicate `InvitationRepository.findUnpaidInvitation` already uses for BR-1.4, so the two rules cannot disagree about what "paid" means.

**What this costs** — a link three hundred guests may already hold goes dead after three days. That is the owner's deliberate choice, and it is what makes the three days a trial rather than a free product.

**What it does not change** — BR-1.4's quota arithmetic. `P1-09` counts invitations that never reached `paid`, and a trial publish does not reach `paid`, so a user who trials and lets it lapse still holds their one free invitation. They can pay to revive it; they cannot start a second one for free. That is the intended reading and it needed no code change.

### ADR-053 — `audit_logs` records owner actions too, not only admin ones

**Date** 2026-09-12 · **Status** Accepted · **Task** `P1-13`

**Context** — `docs/DATABASE/10` describes `audit_logs` as the trail for admin endpoints, and its `admin_id` is `NOT NULL REFERENCES users(id)`. `P1-13` step 4b requires every gift-account create, update and delete to be recorded "with actor and timestamp", and those are actions a **user** takes on their own invitation.

**Decision** — write them to `audit_logs`, with `admin_id` holding the acting user. `docs/DATABASE/10` is amended to say the actor is an admin for admin endpoints and the resource's owner for owner-sensitive resources.

**Why not a separate table** — an `invitation_bank_account_history` table would be cleaner on paper and worse in an incident. "Who changed this gift account, and when" is asked *without knowing in advance* whether an admin or the owner did it, and the answer would live in one of two places depending on the answer. One place to look beats a column name being literally accurate.

`docs/DATABASE/10` § Policy already anticipates this table holding bank-account data — "avoid unnecessarily duplicating bank account data" — which is the strongest available hint that it is the intended home.

**Why this matters more here than elsewhere** — `docs/PLAN/18` R16. A gift account number is data the couple publishes deliberately, so disclosure costs them little; **substitution** costs them everything their guests sent. The audit trail is the only thing that makes such a change answerable afterwards, and it is written inside the same transaction as the change so the two cannot come apart.

**What it costs** — `admin_id` is now a slightly wrong name, and `idx_audit_admin` indexes a column that is not always an admin. A rename to `actor_id` under expand-contract would fix both and is not urgent; anything filtering for admin activity should filter on `action` or `resource_type`, which were always the meaningful discriminators.

### ADR-054 — A template change keeps every section's data and drops its theme overrides

**Date** 2026-09-12 · **Status** Accepted · **Task** `P1-15`

**Context** — BR-4.1 says data for a section the active template does not support "remains stored in the database", and `docs/PLAN/17` line 8 makes "switch templates without losing data" an acceptance criterion for the product. `P1-15`'s own card, step 4, nonetheless requires theme overrides outside the new template's `customizable_theme_keys` to be **dropped**, "not silently kept and ignored". Read side by side, those two instructions look like a contradiction, and a later reader resolving it the other way would either delete a couple's gallery or reintroduce the stored-and-ignored failure `P1-14` spent a whole card removing.

**Decision** — the line is drawn at **who owns the namespace**.

*Section data belongs to the couple.* `gallery` photos, `gift` accounts, an `event` address: a template is only the thing that decides whether to display them. They survive every template change, and switching back displays them again. There is no `DELETE` in the code path, and `change-template.itest.ts` asserts that three ways — row counts across seven child tables, row-for-row equality after an A → B → A round trip, and a source-level check that neither the service nor `InvitationRepository.changeTemplate` contains a delete at all.

*Theme overrides belong to the template.* `colors.accent` means whatever this template's `customizable_theme_keys` and theme schema say it means. Carried into a template that does not offer the key, it is not hidden data waiting to come back — it is a value with no referent, and keeping it would mean storing a customization that can never be shown and can never be edited, which is exactly the shape of failure `P1-14` refused. They are dropped, and `dropped_theme_keys` in the response names every one so the UI can say so before the user commits.

**Consequence** — the round trip restores full *rendering* and full *data*, but not a theme override the intermediate template did not permit. That is a real loss and it is stated in the response, in `docs/API/04`, and in the confirmation modal `docs/UI-UX/05` already specifies. The alternative — keeping them invisibly — trades a loss the user is told about for one they are not.

**What would change this** — if a future template system made theme keys global rather than per-template, the argument disappears and overrides should then be retained like section data.

### ADR-055 — Three variants, and `original` is another name for `large`

**Date** 2026-09-12 · **Status** Accepted · **Task** `P1-18` · **Closes** `OQ-19`

**Context** — two documents appeared to disagree about which image variants exist.
`docs/ARCHITECTURE/05` § Path Structure lists `original | large | thumbnail`;
`docs/BACKEND/04` step 6 lists `thumbnail (300px) | medium (800px) | large (1600px)`. Neither
is a superset: one is missing `medium`, the other `original`. `P0-16` accepted all four in
`mediaKey()` rather than guessing, and raised `OQ-19`, because guessing wrong means migrating
every stored object.

**Decision** — **three files: `thumbnail` (300), `medium` (800), `large` (1600), all WebP.**
There is no fourth object, and the raw upload is never retained.

**Why this is a reading rather than a choice** — `docs/PLAN/11` § Limits answers it in its own
words, and the sentence had been overlooked: *"Note that the retained **original** is the
**capped** original from the processing pipeline (BACKEND/04 step 6), not the raw upload, so
200 photos does not mean 200 × 10 MB on disk."* The capped original from step 6 **is**
`large`. So `original` in `docs/ARCHITECTURE/05` is a name for the retained, capped image,
and `docs/BACKEND/04` names the same thing `large`. The two documents were never in conflict;
one used the product's word and the other used the pipeline's.

Retaining the raw upload as a fourth object would also contradict BR-8.2 — "all files are
reprocessed before being permanently stored" — and would keep un-stripped EXIF, including
GPS, in permanent storage, which `docs/SECURITY/06` layer 7 and `docs/SECURITY/09` both forbid.

**Consequence** — `mediaKey()` still accepts `original` as a variant, and nothing produces
one. That is left alone deliberately: narrowing the type would be a change to `@wi/storage`
for no behavioural gain, and `parseStoredKey` must keep accepting it in case a future task
needs it. `VARIANT_PLAN` in `backend/worker/src/media/process-image.ts` is the list that
decides, and a test asserts its contents.

`docs/ARCHITECTURE/05` is amended to say so rather than left to be rediscovered.

### ADR-056 — A job's queue is named after the job, not after the pool

**Date** 2026-09-12 · **Status** Accepted · **Task** `P1-18`

**Context** — `P0-15`'s `JobRunner.start()` creates one `new Worker(jobName)` per registered
job, so it consumes a BullMQ queue named after the **job**. `P1-02`'s producer
(`QueueModule.enqueue`) added jobs to a queue named after the **pool**, and passed the
caller's data raw where the runner reads a `JobPayload` envelope. The cron scheduler had the
same shape: it put every repeated job into one `cron-scheduler` queue.

Every job the API had ever enqueued was therefore landing in a queue nobody consumed, in a
shape nobody would have understood if they had. Nothing noticed for six tasks because no
handler had ever been registered — an unconsumed queue and an unregistered handler look
identical from outside.

**Decision** — the **queue name is the job name**, everywhere: the API producer, the cron
scheduler, and the runner. The pool stays a parameter because it is real
(`docs/BACKEND/08` separates `worker-media` from `worker-general` so they scale and fail
independently), but it describes the **process** that consumes a job, not the address of it.

**Why not the other direction** — a queue per pool would mean one BullMQ worker dispatching
by `job.name`, which loses per-job concurrency: a media transform and a thumbnail cleanup
would share one concurrency budget, and `docs/ARCHITECTURE/07`'s per-job retry policies would
have to be applied by hand inside the dispatcher rather than by the queue.

**What keeps it true** — two tests that cannot see each other, because the API cannot import
`@wi/worker` and the worker cannot import the API. `backend/api/test/queue.spec.ts` asserts
the producer's half — queue named by job, payload enveloped — and
`backend/worker/test/queue.itest.ts` asserts the consumer's, including a test named *"a job
addressed to the POOL is never delivered"* which encodes the old bug as a bug.

**Follow-up** — the envelope type is declared twice, once on each side. It wants to be a
shared package. `P4-06` is the task that will care, because `notification.send` is the next
job to get a handler.

### ADR-057 — `slug-available` is advisory, and the creation call stays authoritative

**Date** 2026-09-12 · **Status** Accepted · **Task** `P1-21` · **Closes** `PG-18`

**Context** — `P1-21`'s definition of done requires slug availability to be "checked before
submission, and the server result still wins on conflict". `docs/API/04` specified no way to
check: creation and settings both discover a collision by failing, which is the correct
behaviour for them and a poor experience for somebody typing an address into a wizard.

`P1-09`'s `SlugService.check` already answers the question — format, blocklist and
taken-ness, as three distinct kinds. Only the endpoint was missing.

**Decision** — `GET /api/v1/invitations/slug-available?slug=&exclude_invitation_id=`,
authenticated, rate limited on the existing `general-authenticated` policy, answering
`{ available, slug, reason?, message? }`.

**It is advisory, and the word is load-bearing.** Between this answer and the `POST
/invitations` that uses it, another user can claim the slug. The endpoint cannot reserve
anything, and it deliberately does not try: a reservation would need a lock held across a
user's typing, an expiry, and a way to release one abandoned mid-wizard — a great deal of
machinery for a collision that is rare and already handled. So the wizard shows this result
while the user types and **still handles 409 `SLUG_TAKEN` on submit**, and a test asserts
the second path works.

A client that treated the check as a promise would produce its confusing failure at the
worst possible moment, which is why the contract says so explicitly in `docs/API/04`.

**Why authenticated, for a value that is a public URL** — a slug is public by design; the
endpoint is not the slug, it is a **yes/no oracle over every published invitation's
address**. Answering it a thousand times a second to an anonymous caller makes harvesting the
platform's entire live address space a convenience. Requiring a session and a rate limit
costs a legitimate user nothing.

**The three `reason` kinds stay distinct.** `format`, `blocked` and `taken` are different
problems for the person typing — "that is not a valid address", "that word is reserved",
"somebody got there first" — and collapsing them into "unavailable" would make the inline
hint useless at exactly the moment it is supposed to help.

### ADR-058 — A foreign child id in a whole-list body answers 422, not 404, and must be indistinguishable from an absent one

**Date** 2026-09-12 · **Status** Accepted · **Task** `P1-25`

**Context** — `docs/SECURITY/04` § Note states the rule without qualification: a resource the
caller does not own answers **404**, never 403, because 403 confirms the resource exists.
`P1-25`'s sweep asserts that for every `:id` endpoint in the phase, and one of them refused
to comply.

`POST /invitations/:id/gallery/reorder` does not take a resource id. It takes the **whole
arrangement** — every photo of that invitation, each exactly once — and `P1-19` made it
all-or-nothing on purpose: applying most of a reorder leaves the user looking at an order
nobody chose. A list containing another tenant's photo id is not "a resource you may not
have"; it is a list that is not this invitation's photos, and the service answers 422
`VALIDATION_ERROR` with a message about the list.

**Decision** — The 422 stands, and the property that has to hold instead is
**indistinguishability**: the answer to a list containing a real photo id belonging to
somebody else must be byte-identical to the answer for a uuid that names nothing.

That is what the 404 rule is actually protecting. 404-versus-403 matters because the pair
leaks existence; a single 422 that is the same for every wrong id leaks nothing. Changing
the endpoint to answer 404 would be worse on its own terms — the owner sending a genuinely
malformed list would get "not found" for an invitation that is plainly theirs.

**How it is enforced** — `idor-sweep.itest.ts` carries a `crossChildControl` for this case
and asserts `{status, body}` equality against the absent-id request, in both the
cross-tenant and the same-owner direction. The generated matrix prints `400 — same as an
absent id` rather than a bare number, so a reader sees the exception and its justification
rather than an unexplained cell.

**What this does not license** — any endpoint that addresses a single resource by id. For
those the rule is unchanged and the sweep asserts a literal 404. This exception exists
because the body is a *set*, and it should be quoted only for another endpoint whose body
is also a set.

### ADR-059 — The template catalog is anonymous, and its detail response gains two fields

**Date** 2026-09-12 · **Status** Accepted · **Task** `P2-01`

**Context** — `docs/API/03` heads the three catalog reads "Public/Authenticated (read
catalog)" and gives them `/api/v1` paths. `SURFACE.AUTHENTICATED`'s own comment in
`http/surfaces.ts` says that prefix is for "owners and admins", so the two read as a
contradiction and the card does not resolve it.

`docs/UI-UX/11` § "Use This Template" does: *"If not logged in: save the template choice in
temporary state, redirect to login/register, and automatically continue the flow after
successful auth."* A visitor browses the catalog **before** they have an account. That is
the whole top of the funnel.

**Decision** — `GET /templates`, `GET /templates/:slug` and
`GET /templates/:slug/versions/:version` carry no `requireAuth()`, stay on the `/api/v1`
path the contract gives them, and are rate limited on the existing `general-public` policy
(100/minute, keyed by IP hash) because there is no user to key on.

The `api/v1` prefix is therefore a **routing namespace whose default is authentication**,
not a guarantee of it. That is worth stating plainly, because the safer-sounding reading —
"everything under this prefix is authenticated" — is the one a future reviewer will assume,
and this is the exception.

**What makes the exception safe here**: everything the catalog serves is marketing
material. Names, categories, thumbnails, and the section structure of a template that
anyone can see rendered on its public demo page. There is no tenant-owned data, no `:id`,
and nothing to check ownership of — a template belongs to the platform, not to a user.
`docs/SECURITY/05`'s object-level rule is about tenant resources and does not apply, which
is why this file has no `requireOwnership` and should not grow one.

**Two fields added to the documented response**, and `docs/API/03` is amended rather than
quietly exceeded:

- **`supported_sections`** — `docs/UI-UX/11` asks the detail page for a badge list of the
  sections a template supports, and the card's step 6 requires it. **Derived** from
  `current_version.sections` in the component registry's canonical order, not stored: a
  second copy is one more thing to keep in step, and the two disagreeing shows a
  "Guestbook" badge on a template with no guestbook. The canonical order rather than the
  authored one so a user comparing two templates finds the same badge in the same place.
- **`current_version.status`** — so a preview surface can say which version it is showing.
  Always `published` on the detail read; may be `deprecated` on the explicit version read.

**Draft versions stay invisible everywhere**, including to the explicit version endpoint.
BR-3.3's licence is for *deprecated* versions, which were released and have invitations
locked to them. A draft never was, and serving one would let anyone holding a URL preview
unreleased work.

### ADR-060 — The invitation detail carries its template's slug, name and version, not its definition

**Date** 2026-09-12 · **Status** Accepted · **Task** `P2-05` · **Closes** `PG-19`

**Context** — `P2-05` mounts the live preview against the editor store, and the store needs
the **section definition** of the template version the invitation is locked to. There was
no way to get it.

`docs/API/04`'s detail response carries `template_id` and `template_version_id` as bare
uuids. Every catalogue endpoint in `docs/API/03` is addressed by slug and semver:
`GET /templates/:slug` serves the **newest published** version, and BR-3.1 says that is
precisely the wrong one — an invitation stays on the version it locked until the user
explicitly upgrades. `GET /templates/:slug/versions/:version` serves the right one and
needs two identifiers the client does not have.

So the editor could load an invitation and could not discover what to render it with.
`P1-22` shipped with `templateDefinition: undefined` and a comment saying so; `P1-23`'s
properties panel is a loop over a section list it had no source for.

**Decision** — the detail response gains
`template: { slug, name, version }`.

Three fields, chosen for what a client actually needs:

- **`slug` and `version`** are exactly the arguments of
  `GET /templates/:slug/versions/:version`. The editor makes one extra request and gets
  the definition from `P2-01`'s cache, which is where a template definition is supposed
  to come from.
- **`name`** because `docs/UI-UX/10`'s invitation card displays it, and without it every
  dashboard row would need its own request to render a label.

**Not the definition itself**, and that is the part worth defending. Inlining `sections`
and `theme` would:

- put several kilobytes of JSON on every invitation read, including the list;
- duplicate the cache `docs/API/03` is served from, so a published template change would
  have to invalidate two things instead of one;
- and tie two objects with completely different lifetimes together — a definition changes
  a few times a year, an invitation changes on every keystroke.

**Owner-scoped, like every other read.** `findTemplateIdentity` repeats the
`owner_id = :scope` predicate even though `detail` has already checked ownership, for the
reason `docs/SECURITY/05` gives about query-level filters: a second code path that reached
it without the check would otherwise be a way to learn which template somebody else's
invitation uses.

**Only on the detail, not the summary.** The list already carries `template_id`, and a
join per row to serve a name nobody has asked for yet is a cost with no caller. `P2-11`'s
catalogue UI is the first thing that might want it, and it can ask then.

### ADR-061 — A published invitation may change template, and the required-field check re-runs first

**Date** 2026-09-13 · **Status** Accepted · **Task** `P2-06` · **Closes** `OQ-23` · **Raises** `OQ-24`

**Context** — `P1-15` implemented `POST /invitations/:id/change-template` and allowed it on
a `published` invitation, because nothing in `docs/` forbids it and BR-2.5's "data is not
lost" ethos points towards allowing it. It raised `OQ-23` against two consequences it could
not address at the time.

The serious one is BR-4.2. A template's `required_fields` must be non-empty when an
invitation is published — but the check belongs to publishing, and a template change is not
a publish. So a change could move a live page onto a template requiring a field the couple
never filled, and nothing would re-validate. The result is a state no endpoint can produce
directly: **published and incomplete**, in front of however many guests already hold the
link.

`OQ-23` listed three candidate answers and refused to pick one while coding. The correct
one — allow, and re-run the check — was recorded with an objection: it makes `P1-15` depend
on `P2-06`, a phase inversion, and `TASKS/README.md` forbids building a Phase N+1 feature
while Phase N is incomplete.

**Decision** — candidate answer 1, as raised. `ChangeTemplateService` runs
`collectMissingRequiredFields` against the **target** template's sections before applying
the change, and refuses with a 422 `TEMPLATE_WOULD_LEAVE_PUBLISHED_INVITATION_INCOMPLETE`
when anything is missing.

The phase-inversion objection expired rather than being overruled. `P2-06` is implemented,
`P1-15` is in Phase 1 and `P2-06` in Phase 2, and the dependency now runs forwards:
`change-template.service.ts` imports `summarise` from `publish-check.service.ts`, not the
other way round.

**Only `published`.** A draft is not checked. A draft is *expected* to be incomplete —
that is what a draft is — and `POST /publish` is where BR-4.2 applies to it. Checking a
draft would make the template gallery unusable before any data exists, which is exactly
when a couple browses it.

**The same `details[]` shape** as the publish check and as `POST /publish`'s 422, through
the shared `summarise()`. Three endpoints can tell a user a field is missing; one list
rendering means they cannot word it three different ways.

**Against candidate 3 (refuse while published)**: it invents a prohibition no document
contains, and it gives "unpublish" a second meaning — a step you take to edit rather than a
statement about whether guests can see the page.

**Deliberately not decided: candidate 2's confirmation field.** BR-6.2 requires
`confirm_slug_change` when a user changes a slug they have already shared, and the same
argument reaches a design change under guests holding the link. But a slug change *breaks*
every link already sent and a template change does not — and, after this decision, cannot
leave the page incomplete either. Whether the weaker consequence still earns a confirmation
is a product question, and the screen it would live on is `P3-15`'s. Raised as `OQ-24`.

**What stays**: the `invitation.template_changed_while_published` `warn` line, with its
message reworded. It used to say the design changed *without a publish check*; that half is
now false, and a log line that describes a risk which no longer exists is how a real one
stops being noticed.

### ADR-062 — A disabled section's data is decided by field paths, not by a section-to-payload table

**Date** 2026-09-13 · **Status** Accepted · **Task** `P2-07` · **Amends** `docs/API/08`

**Context** — `docs/API/08` states the rule once, for gift accounts: *"`bank_accounts` is
ONLY included if the `gift` section is active in `enabled_sections` — respect the user's
toggle even if data exists in the DB (BR-4.1)"*. `P2-07`'s card generalizes it — *"omit a
section's data entirely when the owner disabled it"* — and its DoD asks for a per-section
test.

The obvious implementation is a table in the public DTO: `bank_accounts -> "gift"`,
`gallery -> "gallery"`, `couple -> "couple"`, and an `if` per entry.

It is wrong in three ways, and the third only shows up against a real template.

1. **It ignores `configurable: false`.** `docs/FRONTEND/04` § Render Flow step 2 says such
   a section is displayed whatever `enabled_sections` contains. A settings row that omits
   `couple` would strip the couple's names off a live page.
2. **It is template-specific logic in the backend**, which `CLAUDE.md`'s first
   non-negotiable rule forbids: templates are data.
3. **Sections share data.** The reference template's `hero` lists
   `gallery.photos.*.media_id` among its optional fields, because it draws a photo behind
   the couple's names. Under a section table, a couple who turns the gallery section off
   loses the hero background too — the payload omits data a section that is still on the
   page needs.

**Decision** — the payload asks *"does any **displayed** section reference this data?"*,
answered from the field paths the template itself declares.

- Displayed is `isSectionEnabled` from `@wi/schema` — `P0-20`'s function, the same one the
  publish check and the editor's checklist run. `configurable: false` is handled because
  that function handles it.
- The paths come from each displayed section's own `required_fields` and `optional_fields`.
- The payload maps each of its parts to a canonical **path prefix** —
  `couple.groom`, `events`, `gallery.photos`, `quote`, `gift.accounts`. Those are facts
  about the data model (`docs/PLAN/08`), fixed across every template, not about any one
  template.

For gift accounts this is exactly equivalent to what `docs/API/08` states, since only a
gift section ever references `gift.accounts`. `docs/API/08` is amended to describe the
general rule and both of its consequences.

**Two further amendments to `docs/API/08` in the same task**, both additive:

- **`template.customizable_theme_keys`** joins `sections` and `theme`. The renderer
  validates `theme_override` against that whitelist (`P2-02`); serving the override
  without it would leave the public page unable to apply the rule the editor applied. The
  list is template metadata already public through `docs/API/03`.
- **The `settings` object is written out in full**, which settles two questions the
  original `[...]` left open. `seo_indexable` is **in** — `P2-09` emits `robots` from it,
  and it is the owner's instruction about their own page. `guestbook_moderation` is
  **out**: it is a setting, so it looks like it belongs beside its neighbours, but it tells
  a guest whether their message appears immediately or waits for approval, which is
  precisely the knowledge that makes moderation worth evading.

**What was not decided here.** Whether the response should be cached. `docs/ARCHITECTURE/06`
wants it cached with event-driven invalidation, and the invalidation half needs a publish
event that does not exist until `P3-09`. Caching a page with no way to invalidate it is
worse than not caching it — a couple fixing a typo on their wedding morning would watch the
old page serve for an hour. The response is built to be deterministic (asserted by a test)
so the cache can be added without changing it.

### ADR-063 — The public payload is in the canonical field-path shape, not the owner API's

**Date** 2026-09-13 · **Status** Accepted · **Task** `P2-08` · **Amends** `docs/API/08` · **Corrects** `P2-07`

**Context** — `P2-07` built `GET /public/i/:slug` to the response shape written in
`docs/API/08`: `events[].event_date`, `gallery: [...]`, `bank_accounts: [...]`,
`couple.groom.photo_url`. That shape mirrors `docs/API/04`, which is what a reader would
expect, and twenty-eight tests passed against it.

`P2-08` then tried to render one, and the page came out with the right sections and nothing
inside them.

A template declares the data each section needs as **canonical paths** —
`events.*.date`, `gallery.photos`, `gift.accounts.*.account_number`,
`couple.groom.photo` — from the field registry `P0-20` built in `packages/schema`. The
renderer resolves a section's props from exactly those paths (`resolveSectionData`,
`docs/FRONTEND/04` Render Flow step 4). Every path missed. `events.*.date` found nothing
because the payload said `event_date`; `gallery.photos` found nothing because the payload
said `gallery`.

`P2-02`'s own reference-template spec had already written the mapping down, in a comment
saying *"This is the same mapping `P2-07`'s public API will perform server-side."* It did
not, and nothing checked.

**Decision** — the payload changes, not the renderer.

`docs/PLAN/08`'s registry is the source of truth for what a field is called. Templates are
data (`CLAUDE.md`), and a template's `required_fields` is the vocabulary a template author
writes in; a payload that does not answer to that vocabulary means every consumer has to
translate, and each translation is a place to get it wrong. There is exactly one consumer
of this endpoint — the renderer — and it already speaks the registry's language.

`docs/API/08`'s example predates the registry. It is amended.

**What changed**: `events[].date` and `events[].maps_url`; `gallery.photos[]` with `order`;
`gift.accounts[]` with `order`; `couple.<role>.photo` holding the URL. `media_id` stays out
— the renderer falls back to an index for its React key, and an id a guest cannot resolve
is one more internal identifier on a public page for no gain.

**Why every existing test still passed.** They assert that data is *present* in the
response, not that it is reachable under the name the template uses to ask for it. That is
the gap, and a test now closes it: the integration suite walks the fixture template's own
declared `required_fields` and `optional_fields` against the payload and requires each to
resolve. It needs no list of its own, so a path added to the registry and used by a template
is covered the day it is used.

That test was itself thin at first — the event section's fixture declared only
`events.*.title` and `events.*.venue_name`, so reverting `date` to `event_date` passed. The
fixture now declares every path its sections could use. A guard driven by a fixture is only
as good as the fixture.

### ADR-064 — `seo_indexable` is read as "exactly true", and the payload carries the template thumbnail

**Date** 2026-09-13 · **Status** Accepted · **Task** `P2-09` · **Amends** `docs/API/08`

**Context** — `docs/PLAN/15` and `docs/SECURITY/09` both say the same thing: an invitation
defaults to `noindex`, because the page carries guest names, RSVP replies and guestbook
messages, and the couple who published it was thinking about their wedding rather than
about Google. `invitation_settings.seo_indexable` defaults to `false` in the database.

Two things about implementing that are decisions rather than transcription.

**Decision 1 — the read fails closed.** `isIndexable()` is
`settings.seo_indexable === true`, not `!== false`. A missing field, a `null`, a string
`"true"` from some future serializer, or a payload that lost the setting all mean **do not
index**.

The asymmetry is deliberate and worth stating, because `=== true` looks needlessly strict
next to a boolean column. The two failure directions are not comparable: indexing a page
that should have been private publishes a stranger's name into a search index that caches
it, and nobody notices until somebody searches for themselves. Failing to index a page the
couple wanted indexed is visible to them and fixed by a redeploy. Four tests pin each
malformed shape.

**Decision 2 — `template.thumbnail_url` joins the public payload.**
`docs/FRONTEND/07` § SEO Meta Generation already specifies the behaviour — the cover photo,
*"falling back to the template thumbnail if there's no cover photo"* — and `P2-07` could not
implement it because the thumbnail was not in the response. It is now, through a join to
`templates` in the same query.

Not new exposure: `docs/API/03` serves the same URL to anyone browsing the catalogue. The
case it covers is not an edge either — an invitation with no photos is exactly what a couple
has while they are testing what their link looks like, and a preview with no image at all is
what they would otherwise see.

**Also decided here, and smaller**: `robots` sets `googleBot.noimageindex` when indexing is
off. `index: false` on its own leaves an already-indexed page's cached image in results, and
the image on a wedding invitation is the couple's faces.

### ADR-065 — The template detail names its demo invitation, looked up by ownership

**Date** 2026-09-13 · **Status** Accepted · **Task** `P2-11` · **Amends** `docs/API/03`

**Context** — `docs/UI-UX/11` asks for a "View Live Demo" button that opens the demo
*"rendered by the SAME renderer as production (not a separately mocked-up static page)"*.
`docs/PLAN/07` § Demo Data had already decided what that demo is: a seeded invitation owned
by a system account, served by the ordinary public API. `P0-21` seeds one, at
`demo-elegant-rose`.

The catalogue had no way to find it. `GET /templates/:slug` carries no reference to an
invitation, and the only link between the two is that the seed happened to name the demo
`demo-` plus the template's slug.

**Decision** — `GET /templates/:slug` gains `demo_slug: string | null`, **looked up** rather
than derived:

- an invitation on this **template** (not version — a demo seeded on 1.0.0 still
  demonstrates the template after 1.1.0 ships);
- owned by **`SYSTEM_ACCOUNT_ID`**;
- `published` and not soft-deleted.

**Not a naming convention.** Deriving `demo-{slug}` in the frontend would have worked today
and failed silently the day a second template's demo was seeded under any other name. No
document defines the convention, and inventing one in the consumer would make the seed file's
choice of name a contract nobody wrote down.

**The owner predicate is the one that matters.** Without it the first published invitation
on a popular template becomes the "demo" — a real couple's wedding page, handed to strangers
from the catalogue. A mutation removing it fails *"never offers a customer's invitation on
the same template as the demo"*.

**Where the query lives**: `PublicInvitationRepository`, in `shared/tenancy/`, which is the
only place allowed to touch `invitations` without an owner scope (`check-tenant-scope`). The
repository moved into the global `TenancyModule` so `TemplateService` can depend on it
through a one-method `DemoLookup` interface, rather than the template module growing its own
invitation query.

**Also decided in this task, smaller**:

- **No "Most Popular" sort.** `docs/UI-UX/11` qualifies it — *"based on usage count, if data
  is available"* — and it is not: the catalogue API is anonymous and has no count, and
  computing one is a query over tenant invitations. Newest is the order, and the page says
  so. Recorded as `DF-12`.
- **Per-section previews are rendered, not screenshots.** There are no screenshots in the
  data model; each slide is the real section drawn by the renderer in `demo` mode from the
  demo's public payload, so it cannot drift from the product.

### ADR-066 — A share preview is the public payload with four fields forced, and says `"preview"`

**Date** 2026-09-13 · **Status** Accepted · **Task** `P2-12` · **Amends** `docs/API/04`, `docs/API/08`

**Context** — `docs/DATABASE/04` § Share-Preview Tokens fixes the rules: the token is a
credential (high entropy, hashed, expiring, revocable), a preview is always `noindex` and
always watermarked, submissions are disabled, and a dead token looks like an invented one.
`docs/API/04` and `docs/API/08` name the endpoints and give no response shapes.

**Decisions**

1. **The preview payload is the public payload, built by the same function, with four fields
   forced** — `display.watermark`/`preview`, `settings.seo_indexable`, and the two submission
   flags. Forced in the API rather than left to the page to remember, because the payload is
   the one thing every future consumer reads, and a renderer that forgot one flag would put an
   unfinished invitation into a search index.
2. **`status: "preview"`, not `"published"`.** The public DTO's status was a literal
   `"published"` because nothing else could reach it. A preview usually shows a draft, and a
   payload asserting `"published"` about an unpublished invitation is false in the one field a
   consumer might branch on. The public page's fetcher accepts only the status its route
   expects, so a preview payload can never be rendered as a published invitation or vice versa.
3. **SHA-256, not a slow hash, and not HMAC.** Following `P1-02`'s single-use tokens: a slow
   hash protects a secret a person chose, and a 256-bit random token has nothing to
   brute-force. On a public route a slow hash is a load lever with no security in exchange.
4. **Revocation is a timestamp.** The row stays, so `last_accessed_at` still tells the owner
   whether the link was opened before they took it back.
5. **The resolve's expiry compares against the database's `now()`**, not a clock the
   application passes in, so a skewed application host cannot extend a link.
6. **A minimal editor control ships with the card.** The card's surface is the backend and
   the public page, and neither is usable without somewhere to create a link. `SharePreview`
   sits beside the publish button, shows a new link once, and lists active links with their
   last-opened time and a revoke action. No other card owns this UI.

**Not decided here, and pinned for `P4`**: submissions from a preview create no rows today
because no submission route exists, and the routes `P4-01`/`P4-03` build are addressed by the
slug of a *published* invitation. `P4-01`'s DoD already refuses a draft; `P4-03`'s did not, and
now does.

### ADR-067 — The public page's image bytes are chosen for the budget, measured in a real browser

**Date** 2026-09-13 · **Status** Accepted · **Task** `P2-13` · **Amends** `docs/API/08`, `docs/FRONTEND/09`

**Context** — `docs/FRONTEND/09` sets LCP under 2.5s and CLS under 0.1 "on a simulated 4G
connection", initial JavaScript under 150KB gzip, eager loading for the cover and lazy loading
for everything else. The first measurement of the reference template with representative
photos (sized like the media worker's 300/800/1600w WebP variants) on Lighthouse's mobile
Slow 4G profile with a 4x CPU slowdown was **LCP 5.2s**. The waterfall showed the cover
preloaded at 0.7s and finishing at 5.2s because it shared the link with ~145KB of framework
JavaScript, a 1600w cover picked out of a srcset by the phone's 2.6x density, two 1600w
portraits drawn at 140px, and four gallery photos Chrome's lazy-load distance fetched while
the cover gate still clipped them.

**Decisions**

1. **The hero uses the 800w variant, with no srcset.** The hero is never wider than the 26rem
   letterbox, so 800px covers it at up to 1.9x density, and above that the upscale sits under a
   60–70% black scrim. A srcset let dense phones choose 1600w. Measured: 5.2s → 4.0s alone.
2. **`couple.<role>.photo` is the 300w thumbnail**, not the 1600w file. The portrait is 140px.
3. **Gallery sections get `content-visibility: auto`**, so a lazy photo in a skipped section is
   not fetched until the gallery nears the viewport. Measured: 5.2s → 3.4s alone. Scoped to
   galleries because on every section it produced a 0.03 layout shift on whichever section sat
   just below the fold. It keeps the photos in the accessibility tree, unlike `display` or
   `visibility`, which matters because the cover gate deliberately clips rather than hides.
4. **The hero scrim is 60% → 70%**, up from 45% → 65%. Over a white photograph the old value
   gave white text about 3.4:1; it is now asserted arithmetically (`hero-contrast.spec.ts`) and
   measured from rendered pixels in a browser (5.97–6.90:1).
5. **No blurred-thumbnail placeholder.** Tried: Chrome discounts an upscaled image's area by its
   natural size, so the placeholder is a smaller LCP candidate than the sharp image that
   replaces it; LCP stayed on the sharp image and got ~80ms later from the extra bytes.
6. **RUM is a same-origin beacon to `POST /public/rum`**, logged, not stored; it carries metric,
   value, rating and page kind, never a URL.
7. **Server-side fetches forward the guest's `X-Forwarded-For` unchanged.** Every guest of every
   wedding otherwise shares the public page server's 100-a-minute `general-public` allowance.
   Forwarded as received, not appended to, so one `TRUSTED_PROXY_HOPS` value is right both for
   a request through the public page and for one straight to the API.
8. **Two throttling profiles are measured, one asserted.** Chrome DevTools' Fast 4G is held to
   2.5s (measured 0.78–1.01s). Slow 4G measures 2.9–3.3s in the suite and 2.78–2.83s under
   Lighthouse's simulated throttling, and is held to a 4s regression ceiling. Which profile the
   criterion means is **raised as `OQ-26`**, not decided here.

**Consequences** — The remaining Slow 4G cost is the framework's own JavaScript (React DOM and
the App Router runtime, ~120KB of the ~145KB) sharing the link with an 84KB cover. Meeting
2.5s on that profile means less framework JavaScript or a smaller cover, and both are larger
decisions than a performance card. The CDN must send `Timing-Allow-Origin: *` on media so RUM
sees image paint times.

### ADR-068 — The editor works in the canonical shape; the transport owns both directions of the API boundary

**Date** 2026-09-13 · **Task** `P2-15` · **Status** Accepted · **Amends** `docs/API/04`

**Context** — `docs/PLAN/08` defines one canonical invitation shape, and the field registry
(`P0-20`, `P1-23`), the renderer (`P2-02`) and the public payload (ADR-063) all use it.
`docs/API/04`'s owner endpoints use a different one (`event_date`, `bank_accounts`, a flat
`gallery`, `photo_media_id`, a sub-resource per row). `P1-22` loaded the API's shape straight
into the editor store, so the panel and the preview addressed paths the data did not have. The
first full-stack browser test (`P2-14`) showed the result: event fields empty, no request sent
on edit, no dates or gift accounts in the preview. It also exposed that autosave called
`setTimeout` unbound and threw in every real browser, and that the section toggles showed
template defaults rather than the couple's stored selection.

**Decisions**

1. **The editor store holds the canonical document**, built by `toEditorDocument` from the
   owner detail at load. The preview, panel, publish checklist and registry all read it without
   translation.
2. **Both directions of the translation live in `transport.ts`**, the one file
   `check-no-hardcoded-fields` already allowed to know `docs/API/04`'s tree. No second
   exemption.
3. **Collection rows are addressed by id** (`events.<uuid>.title`). The store resolves an id
   segment inside an array; the transport takes the row's sub-resource from the path. An index
   is refused rather than guessed, so a queued save cannot land on a neighbouring row after a
   delete.
4. **New rows are created in one `POST`** from a small form holding the API's required fields;
   existing rows save field by field through autosave like any scalar.
5. **Photo URLs are joined from the gallery list** at load and kept in step by the gallery
   manager, so the preview draws the cover and gallery. The gallery list gains `medium_url`.
6. **Event times are served as `HH:MM`** everywhere they leave the API.
7. **The couple portrait's upload control is not built here.** The document carries the
   portrait's URL for the preview; the field is still `P1-23`'s text placeholder.

**Consequences** — `P2-05`'s parity test was replaced by one that renders the editor document
and the public payload for the same invitation. Any future owner-endpoint field must be added to
`toEditorDocument`; the registry drift test fails otherwise.

### ADR-069 — A template switch remembers section choices across templates; the migration snapshot chain is repaired

**Date** 2026-09-13 · **Task** `P2-14` · **Status** Accepted · **Amends** `docs/DATABASE/04`, `docs/API/04`

**Context** — `docs/API/04` promises that switching back to a template restores the sections a
switch hid. `P1-15` implemented "keep what the new template defines, add its defaults for
sections the old template lacked", with no record of anything else. Its round-trip test passed
because every section in its fixture was on by default. The first full-stack template-switch
E2E used the reference template, whose `gift` section ships off: after A → B → A the couple's
gift section was gone, and a section switched off on A would equally have come back on.

**Decisions**

1. **`invitation_settings.section_memory JSONB NOT NULL DEFAULT '{}'`** — `{ section_key: boolean }`
   for each section the current template does not define. Expand-only migration `0007`.
2. **Recompute order per section of the target template:** defined by the current template →
   keep its current state; else remembered → the remembered choice; else → the target's
   `enabled_by_default`; non-configurable → on. The memory then drops keys the target defines
   and records the current template's choices for sections the target lacks.
3. **Never exposed** in any response. It is internal state of the switch rule.
4. **The Drizzle snapshot chain is repaired.** Snapshots `0005` and `0006` were copies of `0004`
   (same id, stale contents), so `drizzle-kit generate` refused to run and, forced, would have
   re-emitted both migrations. `0007` was generated against the last true snapshot, cut down
   to its one statement, and the ids re-chained; `generate` now reports no drift.

**Consequences** — Existing rows start with `{}`: behaviour is unchanged for them until their
next switch. A future "reset to template defaults" action must clear the memory as well.

### ADR-070 — Every event has a timezone, detected from its pin and chosen in the form

**Date** 2026-09-13 · **Task** `P2-16` · **Status** Accepted · **Answers** `OQ-27` (timezone half) · **Amends** `docs/PLAN/08`, `docs/DATABASE/05`, `docs/API/04`, `docs/API/08`

**Context** — `docs/PLAN/08` gave an event a date and local times and no zone. The renderer
labelled every time "WIB" and counted down to `+07:00`, so a wedding in Bali, Makassar or
Kalimantan's east (WITA) showed the wrong zone and a countdown an hour late, and one in Maluku or
Papua (WIT) two hours late. Raised as `OQ-27`; **the project owner answered on 2026-09-13**:
detect the zone from the map pin, and let the couple choose it in the form.

**Decisions**

1. **`invitation_events.timezone`**, one of `Asia/Jakarta`, `Asia/Makassar`, `Asia/Jayapura`,
   default `Asia/Jakarta`, enforced by a CHECK constraint and by the request schema.
2. **Detection lives in `@wi/schema`** (`timezoneForCoordinates`) so the API's default and the
   editor's pin agree. Simplified province-boundary rules, verified against 47 real places
   weighted to the borders (Banyuwangi/Gilimanuk, Kuala Kapuas/Banjarmasin, Manado/Ternate,
   Alor/Wetar). It is an approximation near provincial lines and does not exclude neighbouring
   countries; the form field always wins. A province/city database (`P2-17`, requested by the
   owner the same day) is expected to supersede it.
3. **Same precedence as `maps_url`**: an explicit zone wins; else the pin decides on create and
   when the pin moves; else WIB. Existing rows keep WIB — exactly how they were read before.
4. **A template section that declares `events.*.start_time` or `end_time` must declare
   `events.*.timezone`** (template validator). The renderer passes a section only the fields it
   declares, so without the rule a template could still show every time as WIB.
5. **The renderer labels with the event's abbreviation and counts down to its offset; the
   link-preview `startDate` carries the offset.** A payload without a zone reads as WIB.

**Not decided here** — the date display format, the other half of `OQ-27`, stays open.

### ADR-071 — Indonesia's administrative regions as reference data; a region's province decides an event's zone

**Date** 2026-09-13 · **Task** `P2-17` · **Status** Accepted · **Spec** `MEMORY/specs/P2-17-regions.md` · **Adds** `docs/API/10`, `docs/DATABASE/13` · **Amends** `docs/API/04`, `docs/DATABASE/05`, `docs/PLAN/08`

**Context** — The project owner asked for a database of every province and city, then of every
district and village too. The immediate use is `P2-16`'s timezone: a zone is a property of a
province, and a coordinate rule only approximates province lines.

**Decisions**

1. **Source**: `cahyadsn/wilayah` at commit `686c3400`, MIT, whose files cite Kepmendagri No.
   300.2.2-2138 Tahun 2025. Chosen over older datasets (34 provinces, pre-2022) because it has the
   six Papua provinces, and over official PDFs because it carries coordinates, UTC offsets and
   boundaries. Counts, parent integrity and zone consistency verified on import; the MIT notice is
   vendored in `seed-data/regions/NOTICE.md`.
2. **One `regions` table for four levels**, keyed by the official code, which already encodes the
   hierarchy; a separate `region_boundaries` table for provinces and regencies, simplified to about
   55 m (707k points → 280k; 0 wrong zones on the 47 test places, 5 offshore points falling back to
   the coordinate rule).
3. **Read-only for the application role**, loaded by `db:seed:regions`, which runs in production,
   unlike the development seed. Stale codes are reported, not deleted.
4. **Public endpoints** (`docs/API/10`), cached for a day, exempt from the IDOR sweep with a named
   test.
5. **`invitation_events.region_code`**, any level, owner-only (not in the public payload). Zone
   precedence: explicit → region's province → province boundary containing the pin → `P2-16`'s rule
   → WIB.
6. **In the editor**, a four-level cascading picker; a chosen region sets the zone immediately
   (`timezoneForRegionCode`, a 38-province table in `@wi/schema`); a dropped pin sets the zone by the
   rule at once and, once still, asks `/regions/locate` and fills an empty or contradicted region.

**Not decided here** — whether guests see region names on the public page.

### ADR-072 — Event dates are shown as `15 Mei 2027`

**Date** 2026-09-13 · **Task** `P2-18` · **Status** Accepted · **Answers** `OQ-27` (format half) · **Amends** `docs/UI-UX/14-PUBLIC-INVITATION-UX.md`

**Context** — The hero, the event cards and the link-preview description printed the stored ISO
date (`2027-05-15`). `docs/UI-UX/14` said only "the date". Raised as `OQ-27`; **the project owner
answered on 2026-09-13: "only use 15 Mei 2027"**.

**Decisions**

1. **Day, Indonesian month name, year** — `15 Mei 2027`, `5 Mei 2027`. No weekday, no Hijri date.
2. **One formatter**, `formatEventDate` in `@wi/schema` (subpath `@wi/schema/event-date`, free of
   dependencies so client components do not pull in Zod), used by the renderer's hero and event
   card, the public page's link-preview description, and the dashboard's invitation card.
3. **A month table, not `Intl`**: server and browser can ship different ICU data, which would make a
   server-rendered date disagree with the hydrated one. The date is formatted from its own digits,
   never through `Date`, so no timezone can shift the day.
4. **Machine-readable forms stay ISO**: `<time datetime="2027-05-15">` and the JSON-LD `startDate`.
5. **An invalid value is shown unchanged**, not hidden or replaced.

### ADR-073 — One entitlements service; an unpaid invitation gets the smallest active tier's quota

**Date** 2026-09-14 · **Task** `P3-01` · **Status** Accepted · **Deciders** Claude (autonomous run), flagged for the project owner when a second tier is proposed

**Context** — `P3-01` step 4 asks for one place that answers what a package allows. Before it,
three places answered on their own: a `MAX_PHOTOS_PER_INVITATION = 200` constant in
`MediaService`, the same constant imported by `GalleryService`, and a private `watermarkFor` query
in `PublicInvitationRepository`. They agreed only because there is one package.

No document says what an **unpaid** invitation is entitled to once a second tier exists.
`docs/PLAN/11` gives the free draft "200" — the one package's number — and `docs/API/08` makes it
watermarked.

**Decisions**

1. **`EntitlementsService.forInvitation(invitationId)`** is the one source of photo quota,
   watermark, validity months and custom-domain permission. Media upload, gallery attach and the
   public payload's `display.watermark` all read it. The constant and the repository query are gone.
2. **A paid invitation** gets the package of its **latest `paid` order**. `pending`, `failed`,
   `expired` and `refunded` grant nothing (the watermark rule of `docs/API/08`, BR-5.4). A package
   deactivated later still governs the invitations that bought it.
3. **An unpaid invitation** gets the **smallest `max_photos` among active packages**, a watermark, no
   validity months (BR-2.8's three days are not a package attribute) and no custom domain. Smallest,
   so a draft can never hold more photos than the cheapest purchase allows and paying never strands
   an upload. Today this is exactly `docs/PLAN/11`'s 200.
4. **No active package** is a broken seed: the service throws and logs
   `entitlements.no_active_package` rather than inventing a number.
5. **No seeded price may appear in application code**, enforced by `scripts/check-price-literals.mjs`
   in `pnpm verify`. Two literals existed (a workbench story, a doc comment) and were replaced.

**Alternatives considered**

- *A free-tier row in `packages`* (`id = 'free'`, price 0, inactive): rejected because `is_active`
  would then mean two things, and an order for a price-0 package is one mistake away.
- *The largest tier's quota for drafts*: rejected — a draft filled to 500 photos that buys a
  200-photo tier would have to lose photos, or the quota would not really be the package's.
- *Constants in `EntitlementsService` for the unpaid case*: rejected — a second number to keep in
  step with `docs/PLAN/11` and the seed.

**Consequences** — Behaviour today is unchanged (proven by the existing quota and watermark suites,
which now read the number from the row). A second tier is a seed row: pricing, quota and watermark
follow it with no code change, proven by `pricing.itest.ts` with a test-only tier.

### ADR-074 — Order creation: lock plus partial unique index, server-derived order type, idempotency in Redis

**Date** 2026-09-14 · **Task** `P3-02` · **Status** Accepted · **Answers** `OQ-18` · **Amends** `docs/API/06`, `docs/DATABASE/07`

**Context** — `P3-02` had four choices the documents leave open: whether "one pending order per
invitation" is also a database constraint (`OQ-18`, which said "decide when the checkout race is
real — probably both"); who decides `order_type`; what the card's "`amount_total` in the body is
ignored" means beside every controller's `.strict()` convention; and where an `Idempotency-Key` lives,
since no table exists for one.

**Decisions**

1. **Both, as `OQ-18` proposed.** The service locks the invitation row (`FOR UPDATE`, owner-scoped),
   reads the pending order after the lock, and answers 409 `ACTIVE_ORDER_EXISTS` naming it. Migration
   `0010` adds `idx_orders_one_pending ON orders(invitation_id) WHERE status = 'pending'`, so any path
   that skips the service still cannot create a second pending order. A 23505 from it is mapped to the
   same 409.
2. **`order_type` is derived from the invitation's status**, never accepted: `draft` → `new_publish`
   with `draft → pending_payment`; `pending_payment` with no pending order → `new_publish`, no
   transition; `published`/`expired` → `renewal`, no transition; `paid` → 422 `ORDER_NOT_ALLOWED`. A
   client that could send `renewal` for a draft would skip the checkout transition. A BR-2.8 trial's
   first payment is therefore a `renewal` order — mechanically right; `P3-08`'s invoice wording should
   not call it a renewal.
3. **Extra body fields are a 400**, not ignored. The card's intent — the client's amount is never used
   — holds more strongly, and the codebase's mass-assignment convention stays uniform.
4. **Idempotency records in Redis** (`CachePort`, `idem:orders`, 24 h, keyed by user id + SHA-256 of
   the key, holding the order id and a fingerprint of invitation + package + sorted addons). Written
   **inside** the transaction while the lock is held, so a concurrent replay waiting on the lock finds
   it. Redis unavailable degrades a replay to the 409 naming the same order — never a duplicate. No
   new table, so no schema change beyond the index.
5. **Pricing reads on the order transaction's connection.** Pricing through the pool while the
   transaction held a connection starved a 5-connection pool at ten concurrent checkouts.

**Alternatives considered** — an `idempotency_keys` table (durable, but a new table and a doc
amendment for a 24-hour convenience the lock already makes safe); `SELECT … FOR UPDATE SKIP LOCKED`
(would turn the second click into a silent success path); accepting `order_type` and validating it
(two sources for one fact).

### ADR-075 — The payment port verifies a parsed body; Midtrans has no webhook secret

**Date** 2026-09-14 · **Task** `P3-03` · **Status** Accepted · **Amends** `docs/API/07`, `docs/BACKEND/05`, `deploy/SECRETS.md`, `.env.example`

**Context** — `docs/BACKEND/05` and `docs/API/07` describe webhook verification as
`verifySignature(rawBody, signatureHeader, providerSecretKey)`, and `P0-18` added
`MIDTRANS_WEBHOOK_SECRET` for it. Midtrans's documentation (fetched 2026-09-14; pages listed in
`MEMORY/specs/P3-03-payment-gateway-port.md` § 14) has neither: `signature_key` is a **field in the
JSON body**, `SHA512(order_id + status_code + gross_amount + ServerKey)`, signed with the **server
key**. Card step 2 says the provider's documentation wins over the specification's illustration.

**Decisions**

1. **`PaymentGatewayPort.verifyNotification(body)`** takes the parsed body and returns either
   `valid: false` with a reason, or a verified event. There is no unverified event type, so no
   handler can read a status it forgot to verify.
2. **`MIDTRANS_WEBHOOK_SECRET` is removed** from the env schema, `.env.example` and the rotation
   table. A variable nobody reads is one somebody rotates during an incident believing it matters.
3. **A fourth outcome, `ignored`**, beside the card's `pending | success | failed`: refunds, partial
   refunds, chargebacks, card pre-authorisations and unknown statuses. They must not move payment
   state automatically (BR-5.4 makes refunds an admin action); `P3-05` records and flags them.
4. **The endpoint follows the key**: an `SB-` key talks to `*.sandbox.midtrans.com`, any other key to
   production. With `P0-18`'s environment rules, a sandbox key can never reach the live API.
5. **Gateway selection**: a configured server key → Midtrans; development or test without one → a
   fake with a random per-process signing key; any deployed environment without one → a gateway
   that refuses every call. **Production refuses to boot without a server key** (`secret-rules.ts`).
6. **`provider_reference_id` is the `order_id` we send Midtrans** — the Snap response carries no
   transaction id, and every notification carries `order_id`.
7. **A status-query response is verified with the same signature rule**. Midtrans documents that the
   status response has the notification's shape including `signature_key`; if sandbox shows the
   field computed differently, `queryStatus` fails closed (throws) rather than trusting it.

**Consequences** — The Midtrans name and payload shape exist only under `modules/payment/midtrans/`,
the composition root and configuration, enforced by `payment-gateway-fake.spec.ts`. Switching
provider is a new adapter folder and a selection line.

### ADR-076 — One payment page per order at a time; the provider is called outside the lock

**Date** 2026-09-14 · **Task** `P3-04` · **Status** Accepted · **Amends** `docs/API/07`, `docs/DATABASE/08`

**Context** — `docs/API/07` and `docs/BACKEND/05` describe one initiation. They do not say what a
second click, a refresh or a second tab does. Creating a provider transaction each time would leave
several live payment pages for one order, and a customer who pays on two of them pays twice. Reusing a
page needs its URL, and `payments` had nowhere to keep one.

**Decisions**

1. **Migration `0011`**: `payments.checkout_url` and `payments.checkout_token`, nullable.
2. **Initiation reuses** the order's newest `pending` payment that has a checkout, while the order is
   `pending` and before its deadline. No second provider transaction.
3. **Two steps, the provider outside the transaction**: (a) lock the order owner-scoped, decide, commit
   a `pending` row with a fresh reference `<order id>-<8 hex>`; (b) call the provider unlocked; store the
   checkout, or mark the row `failed` on error. A slow provider holds no database connection.
4. **In flight**: a `pending` row without a checkout younger than 30 s → 409 `PAYMENT_IN_PROGRESS`;
   older → it died mid-call, is marked `failed`, and a new attempt starts.
5. **`failed` from initiation** only for a still-`pending` row with no checkout — a payment page that
   never existed. Never `success`, and never a row that already has a page.
6. **Response** `{ redirect_url, token, expires_at }`, no status, no provider name.

**Alternatives considered** — a new provider transaction per click (double-payment exposure); holding
the order lock across the provider call (the `P3-02` pool-starvation shape); a partial unique index on
one pending payment per order (would make the dead-initiation recovery an error path rather than a
rule).

### ADR-077 — Payment webhook: a notification log, synchronous processing, a late-payment edge, and a metrics endpoint

**Date** 2026-09-14 · **Task** `P3-05` · **Status** Accepted · **Amends** `docs/API/07`, `docs/DATABASE/08`, `docs/PLAN/06`, `docs/DEVOPS/07`

**Context** — The webhook is the most security-critical path in the project. Implementing it found four
places the documents did not close:

1. `docs/DATABASE/08` keeps forged callbacks through `payments.signature_valid`, but a forged callback
   has no payment row of its own, and the unique `(provider, reference)` index forbids a second row.
   Writing the forged claim onto the real payment it names would let a forger overwrite a genuine record.
2. `docs/SECURITY/07` requires a success after expiry to be processed, but by then the invitation is
   `draft`, and the state machine has no `draft → paid`.
3. `P3-05` DoD 5 requires a metric with an alert rule; the API exposed no metrics at all.
4. The rate-limit exemption named `/api/v1/webhooks/`, while `docs/API/07` puts the route at
   `/api/webhooks/payment/:provider` — so the real webhook would have been rate limited, and the test of
   the exemption asserted an invented path.

**Decisions**

1. **`payment_notifications`** (migration `0012`): one row per arrival, genuine or forged, written before
   processing in its own statement. Append-mostly by permission (INSERT/SELECT; UPDATE only the four
   processing columns; no DELETE). `payments.signature_valid` is set only from a verified notification.
2. **Synchronous processing in the API**, in one transaction: lock the payment by `(provider, reference)`,
   check the amount, apply the outcome, mark the notification processed. `docs/BACKEND/08` allows it; the
   provider's 200 then means "committed". `payment.webhook_process` stays in the job catalogue with no
   producer.
3. **Three independent idempotency guards**: the row lock, the early `status = 'success'` check, and an
   update conditional on `status <> 'success'` whose result is checked. Mutation runs showed each of the
   first two alone was not what the tests proved; removing all three fails them.
4. **`draft → paid`, SYSTEM only**, "late payment confirmed after the order expired", flagged for review.
   Order `expired` or `failed` → `paid`. A second success for a paid order is flagged `duplicate_charge`,
   never granted twice. A refunded order is flagged and untouched.
5. **A verified failure** sets the order `failed` and the invitation `draft` (BR-5.3) only if the order has
   no other pending or successful payment; a success is never downgraded.
6. **200 for every verified notification** (the provider has nothing to retry), 401 for invalid, 404 for a
   provider that is not configured, 500 only when processing rolled back.
7. **Metrics**: a dependency-free counter registry, `GET /metrics` behind `METRICS_TOKEN` (404 without
   it), `wi_payment_webhook_signature_invalid_total`, `wi_payment_webhook_processed_total`,
   `wi_payment_needs_review_total`; rules in `deploy/prometheus/alerts.yml`, checked by a spec against
   the registry.
8. **Rate-limit exemption corrected** to `/api/webhooks/`.
9. **Renewal orders** are marked paid without touching the invitation; `P3-13` must extend `expiry_date`
   and move `expired → published` for paid renewal orders.

**Alternatives considered** — recording forged callbacks only in logs (no queryable evidence, log
retention is shorter); async processing through the job (the provider's 200 would no longer mean the
payment is recorded); a client library for metrics (a dependency for three counters); rejecting a late
success (contradicts `docs/SECURITY/07`, and the customer's money is real).

### ADR-078 — Domain jobs run in an API jobs process; provider queries share the webhook's transition path

**Date** 2026-09-15 · **Task** `P3-06` · **Status** Accepted · **Amends** `docs/API/07`, `docs/BACKEND/05`, `docs/BACKEND/08`, `docs/ARCHITECTURE/07`, `docs/DATABASE/08`

**Context** — `P3-06` adds two new sources of a verified payment outcome (the status endpoint's provider
query, and daily reconciliation), and the first scheduled job whose work is payment domain logic. The
card requires one code path for transitions. `docs/ARCHITECTURE/07` requires workers to run separately
from the API process — but `backend/worker` has none of the payment, order or status-machine code, and
copying it there would create a second rulebook for the most sensitive state in the product.

**Decisions**

1. **`PaymentWebhookService.applyVerified(event, source)`** is the single transition path; the webhook,
   the polling query and reconciliation all call it. `payment_notifications.source` (migration `0013`)
   records which.
2. **Domain jobs are consumed by an API jobs process** — `node dist/jobs/main.js`, the API image without
   an HTTP server, compose service `api-jobs` — which boots `AppModule` as an application context.
   **Scheduling stays in `worker-cron`** (leader election, one schedule per job). `DOMAIN_JOBS` lists what
   the API consumes; `backend/worker` registers no handler for those names, checked by
   `domain-jobs.spec.ts` against the worker's source.
3. **Polling query**: only for a pending payment older than 120 s, at most once per 30 s per reference,
   failures ignored. The response is always the database's state after any applied answer.
4. **Reconciliation** queries candidates individually (no provider listing): pending 10 min–48 h, success
   in the last 48 h. It never downgrades a success; disagreements are flagged findings. Scheduled daily,
   `low` priority and droppable because each run's 48-hour lookback covers a failed run.
5. **Empty environment variables are unset** in `loadEnv`, so compose's `${VAR:-}` for an optional key
   (Midtrans, metrics) no longer stops the API booting; a required variable set to `""` still fails.

**Alternatives considered** — a shared `@wi/domain` package imported by the worker (a large extraction of
Nest-wired services for one job today); running the job inside the HTTP API process (a cron sweep
competing with request latency, and duplicated per API replica); an internal HTTP endpoint the worker
calls (a new authenticated surface for server-to-server traffic).

### ADR-079 — Invoices: a dependency-free PDF, stored once in the database, generated after payment

**Date** 2026-09-15 · **Task** `P3-08` · **Status** Accepted · **Deviates from** ADR-017 (PDF library) · **Amends** `docs/API/06`, `docs/DATABASE/07`, `docs/PLAN/09` · **Raises** `OQ-29`

**Context** — `P3-08` needs a downloadable invoice after payment, generated outside the request. ADR-017
chose `@react-pdf/renderer`; it is not installed, and would bring React and a layout engine into the API
for a dozen lines of text. Object storage has no private bucket for documents, and the card requires that
a generation failure cannot affect payment state. No document names the seller.

**Decisions**

1. **A small PDF 1.4 writer** (`simple-pdf.ts`): one A4 page, built-in Helvetica/Helvetica-Bold, text and
   rules at fixed positions, an exact cross-reference table (tested offset by offset). Characters outside
   WinAnsi become `?` — stated limit; an invoice needing other scripts needs an embedded font and a library.
2. **Stored in a new `invoices` table** (migration `0014`), inserted once, INSERT/SELECT only for the
   application role. Not object storage: private by construction, no bucket to add.
3. **Generated by `invoice.generate`**, queued by the webhook after it commits and consumed by the API jobs
   process (ADR-078); the owner's first download generates it if the job has not run. Both go through
   `InvoiceService.generate`, so the document is the same either way.
4. **One line at `orders.amount_total`**: per-item prices at purchase are not stored, and current catalogue
   prices might not add up to what was paid.
5. **"Publikasi" vs "Perpanjangan"** from whether an earlier order for the invitation was paid, not from
   `order_type` — closing the `P3-02` note that a trial's first payment is typed `renewal`.
6. **Seller identity is configuration** (`INVOICE_SELLER_NAME`, default the domain; `INVOICE_SELLER_ADDRESS`),
   and the document makes no legal or tax claim, pending `OQ-29`.

**Alternatives considered** — `@react-pdf/renderer` as specified (cost above); `pdfkit` (smaller, still a
dependency and font handling for the same output); rendering on every download without storing (a later
catalogue or template change could alter a document already sent).

### ADR-080 — Publish: the trial edge, completeness against the canonical document, and a trial notice

**Date** 2026-09-15 · **Task** `P3-09` · **Status** Accepted · **Amends** `docs/API/04`, `docs/API/08`, `docs/PLAN/06`

**Context** — Publishing needed three things the code did not have, and turned up one defect that made
publishing impossible:

1. The state machine allowed `published` only from `paid`; BR-2.8's trial needs `draft → published`.
2. The public page ignored `display.watermark`, so a trial looked like a paid invitation to guests.
3. `P3-09` must be live within five seconds; there is no public cache yet (`P3-12`).
4. **Defect**: the publish check and the change-template check resolved canonical `required_fields`
   (`events.*.date`, `gift.accounts.*`, `gallery.photos`) against the editor API's detail DTO, which names
   that data `event_date`, `bank_accounts` and a flat `gallery`. Those paths were missing for every
   invitation: nothing on the reference template could pass `publish-check` or be published. Found by the
   publish E2E; the `P2-06` suite had only tested those paths while empty.

**Decisions**

1. **`draft → published` (USER)** in the machine, with eligibility — never reached `paid` or `published` in
   `invitation_status_history` — enforced by `PublishService` under the invitation lock. The machine cannot
   see history; `PublishService` is the only caller of that edge (`check-status-writes` confines status
   writes to the status service, and no other service asks for it).
2. **`toCompletenessDocument`**: one canonical document for BR-4.2, used by `publish-check`, the publish gate
   and `change-template`. Tested against every requirement of the real reference template.
3. **Strict mode** for the gate: an unreadable template definition refuses to publish (503-shaped) instead
   of the checklist's "ready".
4. **`expiry_date`** is a WIB calendar date: today in Asia/Jakarta plus the paid package's months, or 3 days.
5. **A small trial notice** ("Undangan versi uji coba", `role="note"`, not themeable) when
   `display.watermark` is true. Deliberately minimal pending `OQ-13`.
6. **No cache warming here**: the public fetch is `no-store`, so the page is live as soon as the transaction
   commits (E2E-measured). `P3-12` adds caching and must invalidate on publish.
7. The owner's confirmation is queued as `notification.send` `invitation_published` for `P4-06`.

### ADR-081 — Unpublish: a trial returns to `draft`, and no republish adds validity

**Date** 2026-09-15 · **Task** `P3-10` · **Status** Accepted (extends ADR-052 — for the project owner's review) · **Amends** `docs/API/04`, `docs/PLAN/02` BR-2.5, `docs/PLAN/06`, `docs/BACKEND/06`

**Context** — BR-2.5 and `docs/BACKEND/06` say unpublish returns an invitation to `paid`. They were written
before BR-2.8's trial existed, and three gaps follow:

1. A trial was never paid. Returning it to `paid` would hand out the product: the next publish would take
   the paid path with a full package's validity.
2. BR-2.8 allows one trial. It does not say what unpublishing inside the three days and publishing again is.
3. `P3-09` set `expiry_date = today + package months` on every paid publish, so unpublish-then-republish
   renewed a paid invitation for free, indefinitely. A defect in `P3-09`, found while specifying this task.

**Decisions**

1. **`published → draft` (USER)** is a new edge, used by `UnpublishService` only when
   `invitation_status_history` never reached `paid`. A paid invitation still returns to `paid`.
2. **A trial unpublished inside its window resumes.** Republishing a never-paid `draft` that was published
   before is allowed while its stored `expiry_date` has not passed (WIB), and keeps that date; after it,
   `TRIAL_ALREADY_USED`. "Once" is read as one three-day window, not one click — an owner who hides a page to
   fix a typo has not used a second trial, and cannot gain a day by doing so.
3. **A republish keeps `expiry_date`.** A `paid` invitation with a `published_at` republishes with its
   existing dates unless a paid order newer than `published_at` exists (a fresh purchase, e.g. after a
   refund), which grants the package's months from today. A kept date that has passed → `RENEWAL_REQUIRED`.
   `EntitlementsService` now exposes `purchasedAt` (the latest paid order's `created_at`) for this.
4. **A refunded invitation (`draft`, history reached `paid`)** answers `PAYMENT_REQUIRED` rather than
   `TRIAL_ALREADY_USED` — the way back is paying, and the old message would have been wrong.
5. **Slug change after publish** returns `slug_change: { previous_slug, links_broken: true }` so the client can
   warn; confirmation (`P1-14`) and the `slug-change` rate limit are unchanged.
6. **Cache invalidation** is queued as `cache.invalidate` `{ slug, invitationId, reason }` on unpublish and on
   a post-publish slug change. Nothing consumes it yet: the public read is `no-store`, so the page 404s on the
   next request (E2E-proven through the production public-invite build). `P3-12` must consume the job and add
   the "404 through the cache layer" test the `P3-10` card asks for.

**Alternatives rejected** — Trial unpublish to `paid` with a flag: a second field to consult on every publish.
Refusing every trial republish: punishes a harmless unpublish and is not what "once" protects. Extending
`expiry_date` by the time spent unpublished: rewards unpublishing and needs a new column.

**Consequences** — `published → draft` by USER exists in the machine; only `UnpublishService` requests it,
guarded by history. The `P3-09` test "refuses a trial for a draft that was ever published before" now backdates
the expiry, because inside the window that is a resume.

---

### ADR-082 — Public page caching: versioned keys, pointer-based slug index, and singleflight stampede protection

**Date** 2026-10-17 · **Task** `P3-12` · **Status** Accepted · **Amends** `docs/ARCHITECTURE/06`, `docs/API/08`

**Context** — Public invitations experience spiky traffic (family & guests opening links within minutes). Serving directly from origin PostgreSQL is susceptible to cache stampedes (R3) when cold or after cache expiry. A naive slug-only cache key would serve stale HTML if the invitation switches template versions. Additionally, unpublishing must take the page down immediately (`P3-10` obligation), and Redis failures must never bring down public invitation pages.

**Decisions**

1. **Two-level cache keying with slug pointer**:
   - `slug:{slug}` stores `{ invitationId, templateVersionId }`.
   - `{invitationId}:{templateVersionId}` stores the serialized public invitation DTO.
   - Keying payload on `invitation_id + template_version_id` guarantees that changing template version never serves stale HTML or mismatched sections.
2. **In-process singleflight stampede protection**:
   - Cold cache misses on the same slug collapse into a single running promise via `Singleflight`.
   - Exactly one origin database query and entitlement check is executed; all 100 concurrent callers share the resulting DTO. Verified by integration test.
3. **Fail-open resilience**:
   - Cache reads and writes are wrapped in safe fallbacks. If Redis is unreachable, timeouts, or errors, the API logs a warning and transparently falls back to origin DB queries. Guests never see 500 due to Redis outages.
4. **Immediate and asynchronous invalidation**:
   - Synchronous in-process invalidation in `UnpublishService` and `PublishService` ensures the public page immediately 404s after unpublish through the cache layer (`P3-10` obligation).
   - Asynchronous `cache.invalidate` BullMQ jobs in the `general` pool clean up Redis wildcard keys across cache generations.
5. **Observability**:
   - Prometheus metrics `wi_public_invitation_cache_hits_total` and `wi_public_invitation_cache_misses_total` track cache performance.
   - Alert `PublicInvitationCacheHitRatioLow` alerts if hit ratio drops below 50% under sustained traffic (> 1 req/s for 5m).
6. **Immutable asset caching**:
   - Caddy reverse proxy sets `Cache-Control: public, max-age=31536000, immutable` for `/_next/static/*` and static media assets, relying on UUID/hash versioning.

---

### ADR-083 — Scheduled invitation expiry, renewal validity extension (`GREATEST`), and two-tier retention cleanup

**Date** 2026-10-17 · **Task** `P3-13` · **Status** Accepted · **Amends** `docs/PLAN/02` (BR-2.6, BR-9.1), `docs/BACKEND/06`, `docs/ARCHITECTURE/05`

**Context** — An invitation's lifecycle after publish includes expiry, potential renewal, and data retention/purge:
1. Per `docs/PLAN/06` and BR-2.6, status mutations must never happen on-the-fly during HTTP requests; an overdue invitation must only transition to `expired` through an autonomous scheduled sweep (`invitation_expiry_check` at 00:05 WIB).
2. Per BR-2.6 and `docs/BACKEND/06` § Renewal, when a renewal order is paid, validity must be extended from whichever is later: the existing future `expiry_date` (for an early renewal) or `now() AT TIME ZONE 'Asia/Jakarta'` (for an expired invitation). Furthermore, if the invitation was `expired`, it must be restored to `published` atomically with an audit log record.
3. Per BR-9.1, invitations expired for 90 days without renewal transition to `soft_deleted`. 30 days after soft deletion, hard deletion permanently purges personal data and removes all associated storage objects (`thumbnail`, `medium`, `large` variants) from Cloudflare R2 / MinIO.
4. Per `P1-19` obligation and `docs/PLAN/11` § Deletion, individually removed gallery photos soft-deleted for more than 7 days must also be physically purged from storage and database.

**Decisions**

1. **Daily Expiry Sweep (`invitation_expiry_check`)**:
   - Runs daily at 00:05 WIB in the `api-jobs` process (ADR-078).
   - Queries `published` invitations where `expiry_date < (now() AT TIME ZONE 'Asia/Jakarta')::date`.
   - Transitions status via `InvitationStatusService.transitionWithin` with actor `SYSTEM` and reason `"expiry_date passed, daily job"`.
   - Invalidates public invitation cache synchronously and emits `notification.send` (`invitation_expired`).
2. **Renewal Entitlement Application (`GREATEST` logic)**:
   - When a renewal order settles (`OrderService.settlePaid`), validity is computed in SQL:
     `expiry_date = (GREATEST(expiry_date, (now() AT TIME ZONE 'Asia/Jakarta')::date) + (validity_months || ' months')::interval)::date`.
   - If the current status is `expired`, `OrderService` transitions the invitation back to `published` with actor `SYSTEM`.
3. **Foreign Key Integrity on Hard Delete (`orders.invitation_id` RESTRICT)**:
   - Financial audit rules require order records to be kept permanently. If an invitation has associated orders, `hardDeleteInvitation` scrubs all child entities (`people`, `events`, `gallery`, `guestbook`, `rsvps`, `settings`, `media`) and purges storage objects, leaving a minimal tombstone row with status `deleted`. If no orders exist, the invitation row is deleted outright.
4. **Two-Tier Media Retention Cleanup (`invitation_soft_delete_cleanup`)**:
   - Runs daily at 01:00 WIB.
   - Sweep 1: Identifies expired invitations past 90 days and moves them to `soft_deleted`.
   - Sweep 2: Identifies soft-deleted invitations past 30 days, deletes their storage objects across all image variants, and executes hard deletion.
   - Sweep 3 (`P1-19` obligation): Queries media rows with `status = 'ready' AND deleted_at < now() - interval '7 days'`, deletes storage objects for `thumbnail`, `medium`, and `large` variants, and removes the media records from the database.
5. **Observability**:
   - Added Prometheus counters: `wi_invitations_expired_total`, `wi_invitations_renewed_total`, `wi_invitations_soft_deleted_total`, `wi_invitations_hard_deleted_total`, and `wi_media_orphans_cleaned_total`.


---

### ADR-084 — Frontend checkout security: URL parameter disregard, server-authoritative status polling, and in-app browser escape

**Date** 2026-10-17 · **Task** `P3-14` · **Status** Accepted · **Amends** `docs/UI-UX/13`, `docs/SECURITY/07`, `docs/FRONTEND/01`

**Context** — Payment checkout in `web-app` (`/checkout/:invitationId` and `/checkout/:invitationId/payment/:orderId`) faces two primary challenges:
1. Per the Golden Rule of Payment Security (`docs/SECURITY/07`), any status in a return URL query string (`?status=success`, `?transaction_status=settlement`, etc.) is untrusted and must never alter application state or grant access.
2. In Indonesia, invitation links and checkout actions are frequently launched inside in-app WebViews (WhatsApp, Instagram, Facebook, Line, TikTok). These WebViews frequently block popups (e.g. Midtrans Snap modals) and deep links, trapping users in broken checkout funnels.
3. At MVP, there is only one active package (ADR-023: Rp 139.000 / 12 months) and no active addons. A multi-column pricing table with one column is poor UX.

**Decisions**

1. **Complete disregard of return URL status**:
   - The UI never inspects or branches on `status`, `transaction_status`, or similar query parameters.
   - The only query parameter inspected is `?returning=true` (per `docs/FRONTEND/01`), which serves only as a trigger to initiate immediate server polling.
2. **Server-authoritative status polling**:
   - Payment status is determined solely by polling `GET /orders/:id/payment/status`.
   - Polling runs at 3-second intervals for up to 60 seconds.
   - Transitions to success only when the server returns `payment_status === 'success'`.
3. **60-Second Timeout Fallback**:
   - If polling reaches 60 seconds without a final settlement, the spinner is replaced by an informational banner: *"Pembayaran masih diproses. Kami akan mengirimkan konfirmasi ke email Anda segera setelah pembayaran berhasil diverifikasi."*
   - Includes a manual *"Cek Status Lagi"* button, avoiding perpetual spinning without leaving the user in doubt (`docs/UI-UX/18`).
4. **In-app browser detection and escape**:
   - `lib/in-app-browser.ts` identifies WhatsApp, Instagram, Facebook, Line, and TikTok User-Agents.
   - When detected, renders an alert banner alerting the user to open in Chrome or Safari for gateway compatibility, with an automated intent/scheme fallback.
5. **Single package card presentation**:
   - Clear display of the single MVP package (price, 12 months active period, full features list) alongside trust signals (QRIS, BCA, Mandiri, BNI, BRI, Visa/Mastercard badges) and server-calculated totals.

**Consequences** — Zero risk of URL parameter tampering granting publication entitlements. WhatsApp/Instagram in-app users are protected from stuck payment popups. Polling ceases gracefully after 60 seconds with clear user communication.

---

### ADR-085 — Frontend publish and unpublish UX: inline slug conflict recovery, field navigation, and consequence-first unpublish modal

**Date** 2026-10-17 · **Task** `P3-15` · **Status** Accepted · **Amends** `docs/PLAN/04` § F8, `docs/UI-UX/05`, `docs/UI-UX/12`

**Context** — Publishing and unpublishing invitations in `web-app` involves several user-facing edge cases:
1. When required fields are missing according to server-authoritative rules, users need a direct way to navigate to the specific incomplete field rather than an abstract error.
2. If an invitation is complete but unpaid, the flow must seamlessly route to checkout without confusion.
3. If a chosen slug conflicts with an existing published invitation (`409 SLUG_TAKEN`), forcing the user to exit the modal to settings loses publish intent and creates churn.
4. Unpublishing deactivates public URLs; users must understand the exact consequences before confirming.

**Decisions**

1. **Navigable missing-fields modal**:
   - The publish CTA checks completeness against the server (`GET /invitations/:id/publish-check`).
   - If fields are missing, renders a modal listing human-readable Indonesian labels.
   - Clicking an item sets `activeSectionKey` on `EditorStore`, scrolls the section into view, and focuses the matching input field (`[name="..."]`).
2. **Inline slug conflict recovery**:
   - When `publishInvitation` encounters a 409 `SLUG_TAKEN`, `PublishCta` captures the server's suggestion and switches to an inline retry state within the confirmation modal.
   - Users can accept the suggestion with one click or edit the slug with immediate validation, then save via `PATCH /settings` and re-publish in place without abandoning the dialog.
3. **Checkout redirection on payment required**:
   - On `PAYMENT_REQUIRED` or `PAYMENT_PENDING`, the modal presents a dedicated activation prompt explaining the tier (Rp 139.000 for 12 months) with a direct link to `/checkout/:invitationId`.
4. **Publish success and share screen**:
   - Renders `PublishSuccessModal` showing the verified live public URL, a one-click copy button, and a pre-formatted WhatsApp share link (`https://wa.me/?text=...`).
5. **Consequence-first unpublish confirmation**:
   - `UnpublishAction` renders only when `invitationStatus === 'published'`.
   - The confirmation modal plainly states: *"Tautan publik akan berhenti bekerja. Tamu yang sudah punya link tidak akan bisa mengaksesnya."*
   - On confirmation, executes `POST /unpublish` (reverting to `paid` or `draft`) and invokes `onUnpublished()` to refresh editor state.

**Consequences** — Zero dead-ends during the publish flow. Slug conflicts are resolved in-context. Unpublishing provides explicit consequence warnings to avoid accidental guest lockout.

---

### ADR-086 — RSVP management: tenancy repository encapsulation, CSV formula sanitization, and notification dispatch

**Date** 2026-10-17 · **Tasks** `P4-01`, `P4-02` · **Status** Accepted · **Amends** `docs/PLAN/02` § BR-7, `docs/API/04` § Guests, `docs/SECURITY/05`

**Context** — Public RSVP submissions and owner RSVP management touch the `invitation_guests` table, which is guarded under `scripts/check-tenant-scope.mjs`. In addition, public submissions need to trigger asynchronous owner notifications without blocking the HTTP request, and CSV exports of attendee lists present formula injection risks (`=SUM(...)`, `+CMD`, etc.) when opened in spreadsheet software.

**Decisions**
1. **Tenancy repository encapsulation**:
   - `RsvpRepository` lives in `backend/api/src/shared/tenancy/rsvp-repository.ts`.
   - Dual interface: public writes (`insertPublicRsvp`) are scoped to published invitations, while owner operations (`findManyByInvitation`, `updateGuestStatus`, `deleteGuest`, `getRsvpStats`) are strictly tenant-scoped (`WHERE invitations.owner_id = scope`).
2. **Notification job dispatch**:
   - Asynchronous `rsvp.submitted` jobs are enqueued to BullMQ `general` queue with idempotency keys (`rsvp.submitted:${guest.id}`).
   - Failure to enqueue logs a warning but never fails the guest submission.
3. **CSV formula injection neutralization**:
   - Free-text fields (`name`, `notes`, `dietary_requirements`) starting with `=`, `+`, `-`, `@`, `\t`, or `\r` are prefixed with `'` and enclosed in quotes per OWASP guidelines.

**Consequences** — Zero risk of cross-tenant guest leaks. Spreadsheets opening attendee exports are immune to remote code execution and formula evaluation.

---

### ADR-087 — Public guestbook: repository boundary, duplicate content spam guard, and approved-only public listing

**Date** 2026-10-17 · **Task** `P4-03` · **Status** Accepted · **Amends** `docs/PLAN/02` § BR-7, `docs/API/08` § Guestbook, `docs/SECURITY/10`

**Context** — Public guestbook submissions allow visitors to write wedding wishes. Two challenges exist:
1. Spammers or bots flooding weddings with duplicate messages across different proxies.
2. The `invitation_guestbook` table is guarded under `scripts/check-tenant-scope.mjs`, but public visitors have no owner scope while owner moderation (`P4-04`) will require strict owner scoping.

**Decisions**
1. **Centralized GuestbookRepository**:
   - `GuestbookRepository` in `backend/api/src/shared/tenancy/guestbook-repository.ts` encapsulates all `invitation_guestbook` queries.
   - Public queries (`findPublishedGuestbookTarget`, `hasRecentDuplicateMessage`, `insertGuestbookEntry`, `findApprovedEntries`) filter on published, non-deleted status without owner scope.
2. **Duplicate content spam guard**:
   - When a visitor posts a message identical to another entry created on the same invitation within 5 minutes (300 seconds) from a different IP hash, its status is forced to `pending` regardless of whether `guestbook_moderation` is turned off.
   - Genuine distinct entries proceed directly to `approved` when moderation is off, or `pending` when on.
3. **Strict approved-only public listing**:
   - `GET /public/i/:slug/guestbook` enforces SQL `status = 'approved'`, ordered newest first (`created_at DESC`).
   - Visitor IP hashes (`submitted_ip_hash`), moderator IDs, and moderation timestamps are stripped from public responses.

**Consequences** — Sybil/proxy duplicate message spam is trapped in the moderation queue without disrupting legitimate guests. Architectural tenancy guards remain strictly enforced.




---

### ADR-088 — Owner guestbook moderation: query-level scoping, bidirectional cache invalidation, and parent-child isolation

**Date** 2026-10-17 · **Task** `P4-04` · **Status** Accepted · **Amends** `docs/PLAN/02` § BR-7, `docs/API/04` § Sub-resource: Guestbook (owner side), `docs/SECURITY/05`

**Context** — Invitation owners need to view, approve, reject, and delete guestbook messages left by wedding visitors. This introduces several constraints:
1. Multi-tenancy and IDOR: Access must be strictly isolated to the invitation owner at the database query level (`WHERE owner_id = :scope AND deleted_at IS NULL`), returning 404 for non-owners (never 403) and 404 for cross-invitation entry IDs (`docs/SECURITY/05`).
2. Cache consistency: The public invitation page is cached in Redis (`PublicInvitationCache`). When an owner approves a pending message, rejects an approved message, or deletes an approved message, the public page must reflect the change immediately rather than waiting for cache TTL (`docs/ARCHITECTURE/06`).
3. Audit trail: Who made the decision and when must be preserved (`moderated_by` and `moderated_at`).

**Decisions**
1. **Query-level tenant scoping in `GuestbookRepository`**:
   - `getInvitationOwnerScope(scope, invitationId)` checks `eq(invitations.ownerId, scope)` and `isNull(invitations.deletedAt)` returning `{ slug } | null`.
   - `findGuestbookForOwner`, `moderateGuestbookEntryForOwner`, and `deleteGuestbookEntryForOwner` require this owner check and ensure `invitation_id = :invitationId`. Non-owners and attempts to touch another invitation's entries yield 404.
2. **Bidirectional cache invalidation**:
   - Moderating an entry from `pending` to `approved` invalidates the public cache so the message immediately appears.
   - Moderating an entry from `approved` to `rejected`, or deleting an `approved` entry, invalidates the public cache so the revoked message immediately disappears.
   - Moderating `pending` to `rejected` or deleting a non-approved entry skips cache invalidation since public visitors could not see it anyway.
3. **Audit and toggle semantics**:
   - Updates always stamp `moderated_by = moderatorUserId` and `moderated_at = new Date()`.
   - Per `docs/API/04`, the moderation toggle in settings does not alter historical entries: toggling moderation ON does not retroactively hide existing approved entries, and toggling it OFF does not auto-approve the pending queue.

**Consequences** — Zero cross-tenant leakage or child ID confusion; instant public consistency upon owner moderation; full auditability of moderation actions.

---

### ADR-089 — Public abuse controls: adaptive Turnstile CAPTCHA velocity trigger and profanity-filter routing to pending

**Date** 2026-10-17 · **Task** `P4-05` · **Status** Accepted · **Amends** `docs/SECURITY/10` § Abuse Prevention & Content Moderation, `docs/DATABASE/04`, `OQ-14`

**Context** — Public wedding guestbooks and RSVP forms are open write surfaces vulnerable to automated flooding, scraping, and abusive text. Three challenges exist:
1. CAPTCHA friction: Forcing every ordinary wedding guest to solve a challenge creates unacceptable friction for elderly relatives and non-technical visitors.
2. Attack mitigation: Automated floods can exhaust server resources and pollute guest lists.
3. Offensive language: Abusive text must not appear publicly on couples' wedding pages, but outright rejection can trigger false-positive denial of service for innocent guests whose wishes contain unusual slang or names.

**Decisions**
1. **Adaptive CAPTCHA velocity circuit breaker (`OQ-14`)**:
   - Both public write endpoints (`POST /public/i/:slug/rsvp` and `POST /public/i/:slug/guestbook`) share a Redis rolling sliding window (`abuse:submissions:<slug>`).
   - Ordinary traffic experiences zero CAPTCHA requirement (`abuse:captcha:<slug>` key is absent).
   - If 20 submission attempts occur within 10 minutes (600 seconds) on a slug, `abuse:captcha:<slug>` is activated with TTL 1800 seconds (30 minutes). Subsequent requests require a valid Cloudflare Turnstile token (`captcha_token`).
   - Probe endpoint `GET /public/i/:slug/captcha-status` allows frontends to know whether Turnstile rendering is currently required for the slug.
2. **Profanity filter routing to `pending` queue**:
   - Added `profanity_filter_enabled` boolean column to `invitation_settings` (migration `0015_profanity_filter.sql`), defaulting to false.
   - When enabled, free-text submissions are checked against `slug_blocklist` terms with `category = 'profanity'` using leetspeak normalization (`foldLeet`).
   - Flagged guestbook entries are saved with `status = 'pending'`, preserving the wish for owner moderation review while keeping the public page clean.
3. **Escalating blocks and admin manual unblock in `RateLimiter`**:
   - Repeat rate limit violations escalate block durations (15m -> 30m -> 1h -> max 24h).
   - Added `unblockKey(policyName, key)` and `unblockIp(ip)` to allow administrator manual overrides to clear blocks immediately.

**Consequences** — Seamless frictionless experience for normal wedding guests; automatic defense-in-depth against bot floods; clean public pages without destructive rejection of visitor submissions.

---

### ADR-090 — Transactional email delivery architecture, EmailPort abstraction, and non-opt-outable security notifications

**Date** 2026-10-17 · **Task** `P4-06` · **Status** Accepted · **Amends** `docs/BACKEND/07-NOTIFICATION.md`, `docs/PLAN/13-NOTIFICATION-SYSTEM.md`, `docs/ARCHITECTURE/07`

**Context** — Transactional emails must be reliably delivered without blocking HTTP requests or leaking vendor details into application code. Four constraints govern the architecture:
1. Vendor abstraction: Resend is the chosen transactional provider (ADR-013), but Amazon SES is the expected future migration target when volume increases.
2. Centralized, typed templates: Email markup must render reliably across diverse desktop and mobile email clients, styled with Momen Bahagia branding, with localized copy in Bahasa Indonesia (ADR-001).
3. Delivery reliability: Worker jobs on pool `general` must handle intermittent provider failures (e.g., 429 rate limits, 5xx server errors) with exponential backoff and dead-letter queue (DLQ) preservation.
4. Preference enforcement vs security controls: Users can opt out of notification emails (`rsvp_email`, `guestbook_email`), but critical security notices (`password_changed`, `bank_account_changed`) must never be suppressed (ADR-025, `docs/PLAN/13`).

**Decisions**
1. **`EmailPort` abstraction with `ResendEmailAdapter` and `MemoryEmailAdapter`**:
   - `EmailPort` defines `send(message: EmailMessage): Promise<EmailSendResult>`.
   - `ResendEmailAdapter` utilizes native Node.js 24 `fetch` to POST to `https://api.resend.com/emails` with Bearer auth, avoiding heavy third-party SDK dependencies. Transient errors (429/5xx) throw `ResendEmailError` to trigger BullMQ retries.
   - `MemoryEmailAdapter` captures sent messages in an in-memory array (`getSent()`, `findSentTo()`, `clear()`) for deterministic, zero-network unit and integration testing.
2. **Centralized React Email components in `packages/ui/src/email/`**:
   - 11 typed transactional email templates (`email_verification`, `password_reset`, `password_changed`, `registration_attempt_existing_account`, `account_deletion_requested`, `order_paid`, `bank_account_changed`, `invitation_published`, `invitation_expired`, `rsvp_submitted`, `guestbook_submitted`).
   - Standard `EmailLayout` using responsive table-based layout, Momen Bahagia branding, and compliant footer (including notification preferences and unsubscribe links).
   - `renderEmail` produces valid HTML with `<!DOCTYPE html>` DOCTYPE and clean, stripped plaintext versions.
3. **Event-driven BullMQ consumer in `backend/worker`**:
   - `makeNotificationSendHandler` handles `notification.send` on queue `general`.
   - Idempotent execution with 3 attempts and exponential backoff (`delay: 10_000`), preserving permanent failures in `dead-letter`.
4. **Strict preference rules**:
   - `rsvp_submitted` and `guestbook_submitted` inspect `user_notification_preferences`. If `rsvp_email` or `guestbook_email` is false, delivery is cleanly skipped and logged.
   - Security alerts (`bank_account_changed`, `password_changed`) and direct account lifecycle notifications unconditionally bypass preference checks.

**Consequences** — Zero vendor lock-in across the application; verified cross-client email rendering in Bahasa Indonesia; guaranteed delivery of security-critical notices; complete deliverability documentation in `docs/DEVOPS/09-EMAIL-DELIVERABILITY.md`.

---

### ADR-091 — Transactional email subpath export `@wi/ui/email` and 3-stage retention warning schedule

**Date** 2026-10-17 · **Task** `P4-07` · **Status** Accepted · **Amends** `docs/PLAN/13`, `docs/PLAN/02` § BR-9.1, `packages/ui`

**Context** — Two challenges emerged while implementing P4-07:
1. Next.js Turbopack client components: Exporting `renderEmail` (which imports `react-dom/server`) directly from `@wi/ui` root index polluted client component imports in `web-app`, causing SSR/client bundling errors during `next build`.
2. Data retention warnings (BR-9.1): BR-9.1 requires sending warnings to couples before their expired invitations are soft-deleted at Day 90, but did not specify exact intervals.

**Decisions**
1. **Decoupled subpath export `@wi/ui/email`**:
   - Root `packages/ui/src/index.ts` exports only email types (`export type * from "./email/types.js"`).
   - Server rendering logic and templates are exported via dedicated subpath `./email` in `packages/ui/package.json`.
   - Consumers doing email rendering (`backend/worker`) import from `@wi/ui/email`, keeping client web bundles free of `react-dom/server`.
2. **3-stage retention warning schedule**:
   - Stage 1 at Day 30 expired (60 days remaining before soft delete).
   - Stage 2 at Day 60 expired (30 days remaining before soft delete).
   - Stage 3 at Day 83 expired (7 days remaining before soft delete).
   - Each warning is dispatched with an explicit stage-tagged idempotency key (`invitation.retention_warning:${stage}:${id}`) preventing duplicate alerts.

**Consequences** — Zero SSR bundle pollution in frontend apps; predictable, actionable warnings for couples prior to permanent data loss.

---

### ADR-092 — Email delivery monitoring, bounce suppression (`email_bounces`), DLQ alerting, and daily RSVP digest alternative (`rsvp_digest`)

**Date** 2026-10-19 · **Task** `P4-08` · **Status** Accepted · **Amends** `docs/BACKEND/07-NOTIFICATION.md`, `docs/DATABASE/02-USERS.md`, `docs/DEVOPS/07-ALERTING.md`, `docs/PLAN/13`

**Context** — Delivering transactional and social emails involves three reliability and UX requirements:
1. RSVP frequency fatigue: High-guest-count weddings produce hundreds of RSVP submissions. Forcing one email per guest response causes inbox overload for couples.
2. Deliverability and domain reputation: Sending to non-existent or hard-bouncing addresses or recipients who reported spam degrades domain reputation across mailbox providers (Gmail, Yahoo, Microsoft).
3. Dead-letter visibility: Delivery failures for critical transactional notifications (such as invoice receipts and account recovery) must trigger alerts, while non-critical notifications should not page on-call.

**Decisions**
1. **Daily morning RSVP digest (`rsvp_digest`)**:
   - Added `rsvp_digest` boolean column to `user_notification_preferences` (migration `0016_notification_digest_and_bounces.sql`), defaulting to false.
   - Couples can toggle digest mode in preferences. When active, per-submission RSVP emails are skipped.
   - Scheduled daily job `rsvp_daily_digest` at 09:00 WIB queries RSVPs from the past 24 hours and sends a consolidated summary via `RsvpDailyDigestEmail`.
2. **Automated bounce suppression (`email_bounces`)**:
   - Webhook endpoint `POST /api/webhooks/email/:provider` processes delivery status callbacks (Resend, simulated).
   - Hard bounces and spam complaints are stored in `email_bounces`. The worker checks `isSuppressed()` before sending to suppress subsequent sends to dead addresses.
   - Soft/transient bounces (e.g. temporary mailbox full) are recorded for observability but do not trigger permanent suppression.
3. **DLQ alerting for critical transactional emails**:
   - Increments Prometheus counter `wi_notification_dead_letter_total{template}` on permanent delivery failure in `dead-letter` queue.
   - Prometheus alert `CriticalEmailDeadLettered` fires if any critical email (`order_paid`, `email_verification`, `password_reset`, `bank_account_changed`) permanently fails.
4. **Mandatory notifications bypass preferences**:
   - Invoices, password resets, account verification, and bank account change security alerts unconditionally bypass preference checks.

**Consequences** — Couples have flexible notification options; bounce suppression preserves domain reputation; failures in critical transactional mail are immediately alertable.

---

### ADR-093 — Page view counter with in-memory Redis write-behind, atomic batching, and privacy-preserving daily aggregation

**Date** 2026-10-19 · **Task** `P4-09` · **Status** Accepted · **Amends** `docs/PLAN/14-ANALYTICS.md`, `docs/DATABASE/11-ANALYTICS.md`, `docs/ARCHITECTURE/07-BACKGROUND-PROCESSING.md`

**Context** — Public wedding invitation pages experience spiky traffic patterns (hundreds of guest visits within minutes of sending digital invitations or during wedding receptions).
1. Primary DB protection: Performing synchronous SQL writes on public visitor requests creates serious denial-of-service and database contention risks during traffic surges.
2. Visitor privacy: Privacy requirements forbid storing visitor IPs, user agents, cookies, or unique fingerprints.
3. Reliability & fail-open: Page rendering must never be degraded or delayed by analytics collection. Flush failures must be explicitly best-effort.

**Decisions**
1. **In-memory Redis increment (`HINCRBY`)**:
   - `POST /public/i/:slug/view` increments pending hash `analytics:views:pending` under key `${invitationId}:${viewDate}` (`Asia/Jakarta` WIB calendar date).
   - Redis errors fail open: the endpoint logs a warning, increments `wi_page_views_total{status="failed"}`, and returns `{ success: true, data: { recorded: false } }` without failing visitor experience.
2. **Atomic batch write-behind flush (`analytics_counter_flush`)**:
   - Scheduled domain job runs every 1 minute (`* * * * *`).
   - Uses atomic `RENAME analytics:views:pending analytics:views:flushing:<uuid>` so concurrent requests immediately seed a fresh pending hash without race conditions or lost counts.
   - Reads batch via `HGETALL`, batch upserts to `invitation_view_counts` via `ON CONFLICT (invitation_id, view_date) DO UPDATE SET view_count = invitation_view_counts.view_count + EXCLUDED.view_count`, and deletes the flushing key.
   - Best-effort execution: flush errors log and increment `wi_analytics_flush_total{status="failure"}` without crashing worker or throwing unhandled exceptions.
3. **Frontend beacon `<PageViewTracker />`**:
   - Fires once on initial mount in `frontend/public-invite/src/app/[slug]/page.tsx` via `navigator.sendBeacon` (falling back to `fetch(..., { keepalive: true })`).
   - Proxied via same-origin route `src/app/public/i/[slug]/view/route.ts` with forwarded-for headers and payload capped at 1KB.
4. **Tenant-scoped repository isolation**:
   - `AnalyticsRepository` implemented in `shared/tenancy/analytics-repository.ts` under guarded tenant boundaries.
   - Organizers view daily aggregates via `getViewSummary(scope, invitationId)` scoped strictly by `i.owner_id = scope`.

**Consequences** — Zero primary database writes occur synchronously on page requests; visitors receive instant response; visitor privacy is preserved with zero PII stored; database load is amortized into 1-minute atomic upsert batches.

---

### ADR-094 — Owner analytics summary endpoint (`GET /api/v1/invitations/:id/analytics`), brief Redis caching, and honest metric presentation

**Date** 2026-10-19 · **Task** `P4-10` · **Status** Accepted · **Amends** `docs/PLAN/14-ANALYTICS.md`, `docs/API/04-INVITATIONS-API.md`, `docs/ARCHITECTURE/06-CACHING-ARCHITECTURE.md`

**Context** — In the final days before a wedding reception, anxious couples refresh their dashboard frequently to monitor RSVP responses, guest attendance, and messages.
1. Heavy DB queries: Aggregating view counts, RSVP attendance sums, and guestbook moderation totals on every page load would burden PostgreSQL during high-anxiety refresh cycles.
2. Honest metrics: In the MVP, page views are passive aggregate opens. Labeling them as "pengunjung unik" or "unique visitors" would mislead couples.
3. Object-level authorization: Non-owners attempting to access analytics for another invitation must unconditionally receive 404 (zero IDOR tolerance).

**Decisions**
1. **Unified analytics summary endpoint (`GET /api/v1/invitations/:id/analytics`)**:
   - Controller `OwnerAnalyticsController` mounted at `/api/v1/invitations/:id/analytics`, protected by `requireAuth()`.
   - Requires valid tenant scope (`tenantScope(user.id)`). Validates invitation ownership via `RsvpRepository.ownsInvitation(scope, id)`. Returns 404 if not owned or soft-deleted.
   - Aggregates three data groups in parallel: page views (`AnalyticsRepository.getViewSummary`), RSVPs (`RsvpRepository.getRsvpSummaryForOwner`), and guestbook entries (`GuestbookRepository.getGuestbookSummaryForOwner`).
   - Merges unflushed today's in-memory Redis views from `analytics:views:pending` so owners see near real-time updates.
2. **Brief Redis caching (`30s TTL`)**:
   - Cache key `analytics:${invitationId}` via `CachePort.setJson` with 30-second TTL.
   - Fails open on Redis cache error, directly querying database repositories.
3. **Dedicated frontend dashboard (`/dashboard/[invitationId]/analytics`)**:
   - Clean, accessible page with honest labeling note: *"Angka di atas adalah total berapa kali halaman dibuka, bukan jumlah orang atau tamu unik."*
   - Displays daily visit breakdown (last 14 days), RSVP status counters + total attending guest count, and guestbook status badges.
   - Accessible "Statistik" link added to `InvitationCard`.

**Consequences** — Protects database from dashboard refresh storms; enforces strict tenant isolation; transparently informs couples of what is measured without false claims of uniqueness.

---

### ADR-095 — Frontend engagement screens (RSVP & Guestbook dashboards), editor feature toggles, and live public interactive sections

**Date** 2026-10-19 · **Task** `P4-11` · **Status** Accepted · **Amends** `docs/UI-UX/10-DASHBOARD-SPEC.md`, `docs/UI-UX/03-USER-PERSONAS.md`, `docs/API/08-PUBLIC-INVITATION-API.md`, `docs/PLAN/07-TEMPLATE-SYSTEM.md`

**Context** — After invitations are published, couples need to manage RSVPs and moderate guestbook entries from their dashboard, while invited guests need accessible, interactive forms on the public invitation page:
1. Owner RSVP management: Couples need an at-a-glance attendance summary (attending guest headcounts, declines, unconfirmed), status filtering, expandable long messages, and authenticated CSV download. On mobile (<640px down to 360px), a standard HTML table causes horizontal scrolling and is unusable; a stacked card layout is required.
2. Owner Guestbook moderation: Couples need filter tabs with live counts (`pending`, `approved`, `rejected`) and 1-click moderation actions so they can quickly approve heartfelt wishes while hiding inappropriate remarks (Rina persona, `docs/UI-UX/03`).
3. Editor settings: Couples need simple toggles for `rsvp_enabled`, `guestbook_enabled`, `guestbook_moderation`, and `profanity_filter_enabled` with clear explanations in Indonesian.
4. Public interactive sections: The public invitation page must render live RSVP forms and guestbook walls without violating the rule that `@wi/template-renderer` remains 100% generic and forbidden from making network requests (`check-renderer-is-generic.mjs`). Failed submissions must preserve all typed input (DoD requirement) and provide screen-reader announcements.

**Decisions**
1. **Dedicated owner dashboard screens (`web-app`)**:
   - `RsvpTable` + `/dashboard/[invitationId]/rsvps`: Header summary cards with real-time totals, status filters (`all`, `attending`, `declined`, `tentative`), authenticated CSV export using in-memory access token, expandable messages, and delete confirmations. Responsive layout renders a semantic table on desktop (>=640px) and accessible stacked cards on mobile (<640px down to 360px).
   - `GuestbookModerationList` + `/dashboard/[invitationId]/guestbook`: Pending queue banner, status tabs with badge counts, 1-click approve/reject actions, and delete confirmations.
   - `InvitationCard`: Accessible links added for "RSVP" and "Buku Tamu" with descriptive aria-labels.
2. **Editor engagement settings (`PropertiesPanel.tsx`)**:
   - Toggles for `rsvp_enabled`, `guestbook_enabled`, `guestbook_moderation`, and `profanity_filter_enabled` under section settings with plain-language Indonesian descriptions, compliant with `check-no-hardcoded-fields.mjs`.
3. **Same-origin proxy routes (`public-invite`)**:
   - Next.js route handlers `/public/i/[slug]/rsvp`, `/public/i/[slug]/guestbook`, and `/public/i/[slug]/captcha-status` forward client requests to backend API with client IP headers (`x-forwarded-for`).
4. **Live interactive public components (`public-invite`)**:
   - `PublicRsvpForm` and `PublicGuestbookWall` registered dynamically in `Invitation.tsx` lazy component registry.
   - Inert in `live`/`demo` preview mode; fully interactive in `public` mode.
   - Automatically pre-fills `guest_name` from URL query parameter (`?to=...` or `?guest=...`) via `readGuestName()`.
   - On submission failure (validation or rate limiting), user inputs are strictly preserved and an accessible `role="alert"` announces the error.
   - On success, `PublicRsvpForm` renders a `role="status"` confirmation, and `PublicGuestbookWall` optimistically appends approved entries or confirms routing to the moderation queue.

**Consequences** — Maintains the strict boundary separating static template rendering from interactive network operations; provides couples with mobile-friendly RSVP & guestbook management; guarantees guests never lose typed wishes or RSVP responses on transient network errors.

---

### ADR-096 — Admin application shell, host-level session isolation, and network-level restriction strategy

**Date** 2026-10-19 · **Task** `P5-01` · **Status** Accepted · **Amends** `docs/SECURITY/02-TRUST-BOUNDARIES.md`, `docs/SECURITY/03-AUTHENTICATION-SECURITY.md`, `docs/PLAN/12-ADMIN-PANEL.md`, `docs/FRONTEND/01-ROUTING.md`

**Context** — The administrative panel controls all platform resources: user account suspensions, template schema deployments, financial orders and manual refunds, content moderation, and immutable audit logs (Trust Boundary 3→4, `docs/SECURITY/02`):
1. **Host & Session Isolation**: An end-user session compromise or XSS vulnerability on `app.vizunicum.my.id` must never provide lateral movement or token reuse against the administrative boundary.
2. **Session Lifespan Cap**: Normal user sessions persist up to 30 days via rotating refresh cookies. For administrative staff, `docs/SECURITY/03` sets a mandatory 4-hour maximum session lifespan.
3. **Transparent Route Guards**: Standard authenticated users arriving at an admin URL must receive an explicit, informative 403 Unauthorized page (`docs/FRONTEND/01`), not a misleading 404 or an infinite redirect loop.
4. **Network Restrictions vs Defense-in-Depth**: Relying solely on IP allowlisting or VPN risks administrator lockout during on-call emergencies and does not protect against SSRF or internal network pivots. A defense-in-depth model is necessary.

**Decisions**
1. **Dedicated administrative origin (`admin.vizunicum.my.id` / port 3300)**:
   - Built as an independent Vite SPA (`@wi/admin`), served statically by nginx in production with zero SSR overhead.
   - Separate in-memory access token store (`accessTokenStore`); tokens are never written to `localStorage`, `sessionStorage`, or client-accessible cookies (`check-token-storage.mjs`).
2. **Hardened Content Security Policy (CSP)**:
   - Configured in `deploy/Caddyfile.production` and `admin/nginx.conf`.
   - Anti-clickjacking enforced via `frame-ancestors 'none'` and `X-Frame-Options: DENY`.
   - Third-party iframe embeds, external script CDNs, and untrusted network endpoints are strictly forbidden.
3. **Strict 4-hour max session lifespan**:
   - `MAX_ADMIN_SESSION_MS = 4 * 60 * 60 * 1000` enforced in `AdminAuthProvider`.
   - Tracks active remaining session time and displays a visual indicator in the desktop sidebar.
   - Automatically clears tokens and terminates session state when the 4-hour cap expires.
4. **Desktop-first shell & explicit route guards**:
   - Desktop sidebar navigation covering all 6 core modules: Dashboard (`/`), Users (`/users`), Templates (`/templates`), Orders (`/orders`), Moderation (`/moderation`), and Audit Logs (`/audit-logs`).
   - `RequireAdmin` guard displays an accessible `UnauthorizedPage` (403) with clear Indonesian copy and a return link to the user application (`app.vizunicum.my.id`) when an authenticated standard user (`role: 'user'`) is encountered.
5. **Network restriction strategy**:
   - Cloudflare Zero Trust / Access tunnel forms the first perimeter layer in production; application-layer RBAC (`@Roles('admin', 'super_admin')`) and verified session checks form the mandatory second layer.

**Consequences** — Guarantees complete session and origin separation between end-user and administrative boundaries; enforces strict 4-hour administrative timeboxing; prevents clickjacking; provides staff with a dedicated desktop-first operational interface.

---

### ADR-097 — Mandatory Admin 2FA (TOTP RFC 6238), Application-Layer AES-256-GCM Secret Encryption, and Step-Up Re-Authentication

**Date** 2026-10-19 · **Task** `P5-02` · **Status** Accepted · **Amends** `docs/SECURITY/03-AUTHENTICATION-SECURITY.md`, `docs/PLAN/12-ADMIN-PANEL.md`, `docs/DATABASE/02-DATABASE-SCHEMA.md`

**Context** — Administrative accounts have broad privileges over system configuration, user accounts, and financial transactions. A stolen password must never grant administrative access (`docs/SECURITY/03` § Admin Session):
1. **Mandatory 2FA for Staff**: `admin` and `super_admin` accounts must complete TOTP verification on every login. Standard users (`user`) continue to log in via standard email/password or Google OAuth.
2. **Secret Encryption at Rest**: Compromise of a database backup or SQL injection must not leak plaintext TOTP secrets. Application-layer AES-256-GCM encryption is required.
3. **Recovery Code Lifecycle**: Lost authenticator devices must not permanently lock staff out. 8 single-use recovery codes must be generated, stored hashed (SHA-256), and invalidated immediately upon first use.
4. **Step-Up Re-Authentication**: Highly sensitive actions (such as manual refunds or user suspensions) require re-authentication within the last 10 minutes to prevent unattended browser session abuse.

**Decisions**
1. **RFC 6238 TOTP Implementation (`MfaService`)**:
   - Generates 160-bit (20-byte) Base32 secrets.
   - Computes standard 6-digit numeric OTPs with 30-second steps.
   - Permits ±1 step drift tolerance (30 seconds before/after) to absorb client device clock skew.
2. **Application-Layer AES-256-GCM Encryption**:
   - `user_mfa_factors.secret_encrypted` stores `[12 bytes IV] + [16 bytes AuthTag] + [Ciphertext]`.
   - Secret key derived deterministically via SHA-256 HKDF-like construction from `JWT_SIGNING_KEY`.
   - Any tampering with the ciphertext or auth tag throws an authentication error.
3. **Single-Use Recovery Codes**:
   - 8 unique alphanumeric codes in `XXXX-XXXX` format generated during setup.
   - Stored hashed via SHA-256 in `user_recovery_codes`.
   - On redemption during login or step-up, marked `used_at = NOW()` and cannot be replayed.
4. **Login Interception & Signed Challenge Tickets**:
   - When an `admin` or `super_admin` logs in with valid credentials, `LoginService` returns `{ requires_mfa: true, mfa_ticket }` (if enrolled) or `{ requires_mfa_setup: true, setup_ticket }` (if unenrolled).
   - Tickets are signed, short-lived (5-minute) HS256 JWTs carrying `sub: userId`, `role`, and `purpose`.
   - No session access token or refresh cookie is minted until valid TOTP or recovery verification completes.
5. **Step-Up Token & Guard (`StepUpGuard`)**:
   - Issues 10-minute validity `step_up_token` upon successful 2FA verification.
   - Sensitive endpoints require the `X-MFA-Step-Up` header or request body claim; returns HTTP 403 `MFA_STEP_UP_REQUIRED` if absent or expired.
6. **Frontend Integration (`@wi/admin`)**:
   - `MfaEnrollPage`: Displays secret key with 1-click copy, 8 recovery codes with explicit acknowledgment checkbox, and 6-digit confirmation test.
   - `MfaVerifyPage`: 6-digit challenge input with seamless toggle to single-use recovery code.
   - `StepUpModal`: Reusable modal prompting for TOTP verification prior to executing sensitive mutations.

**Consequences** — Satisfies BR-MFA.1 through BR-MFA.6; guarantees zero credential-stuffing vulnerability for administrative sessions; ensures recovery fallback without compromising security invariants; protects against unattended desk session abuse via 10-minute step-up tokens.

---

### ADR-098 — Admin Authorization Path, Mandatory Action Reasons, and Content Editing Boundaries

**Date** 2026-10-19 · **Task** `P5-03` · **Status** Accepted · **Amends** `docs/SECURITY/05-MULTI-TENANCY-SECURITY.md`, `docs/API/09-ADMIN-API.md`, `docs/DATABASE/10-AUDIT-LOGS.md`, `docs/PLAN/03-AUTHORIZATION.md`

**Context** — Administrative endpoints possess platform-wide capabilities. To ensure accountability, eliminate privilege creep, and protect customer privacy:
1. **Role Gating & Least Privilege**: `docs/PLAN/03` dictates that `admin` does not imply `super_admin`. Regular users must receive immediate, consistent HTTP 403 Forbidden without leaking resource existence. Highly sensitive diagnostic endpoints (like raw gateway payment logs) must be restricted exclusively to `super_admin`.
2. **Mandatory Action Reasons**: Administrative interventions affecting users (e.g. account suspension, manual order refunds) cannot be executed anonymously or without context. A non-empty reason string must be enforced in the request schema.
3. **Same-Transaction Audit Records**: Any state mutation must write to `audit_logs` inside the exact same database transaction as the change (`P0-14`). If the mutation rolls back, the audit entry must roll back; no phantom audit rows may exist.
4. **Content Boundary Enforcement**: In accordance with `docs/API/09` § Admin-Specific Principles and `docs/SECURITY/09`, staff must never have the ability to alter customer invitation content (couple names, stories, photos, event schedules). Administrative writes are strictly restricted to lifecycle actions (refund, suspension) and content moderation.

**Decisions**
1. **Administrative Mount & Role Guarding (`AdminModule`)**:
   - All admin endpoints reside under `/api/v1/admin/*`, guarded by `@UseGuards(requireAuth(), requireRole("admin", "super_admin"))`.
   - Regular users (`role: 'user'`) receive HTTP 403 Forbidden (`FORBIDDEN`).
2. **Super Admin Isolation for Sensitive Operations**:
   - `GET /api/v1/admin/payments/:id/raw-log` is restricted exclusively to `super_admin`. Access by a standard `admin` returns HTTP 403.
   - Every raw log access is recorded in `audit_logs` (`action: "payment.raw_log_read"`) and logged as a high-priority security event (`admin.sensitive_data_access`).
3. **Mandatory Action Reason Schema**:
   - `adminActionReasonSchema` enforces `reason: z.string().trim().min(5).max(500)`. Blank or whitespace reasons are rejected with HTTP 400 `VALIDATION_ERROR`.
4. **Audited Tenant-Isolation Bypass**:
   - Cross-tenant reads required for support operate through dedicated `adminFind*` methods (such as `adminFindInvitationBypassingOwnership`) which record an audit trail entry (`action: "invitation.admin_read"`) inside the transaction.
5. **Architectural Absence of Content Editing Routes**:
   - No route exists under `/api/v1/admin/invitations` accepting `PATCH` or `PUT` for user content fields. This is enforced as an architectural absence verified by automated test assertions.

**Consequences** — Strictly implements BR-Admin.1 through BR-Admin.7; eliminates unauthorized administrative access; guarantees audit completeness for all administrative writes; protects customer personal wedding data from unauthorized staff modifications.

---

### ADR-099 — Dynamic Template and Version Management with Immutability and Referencing Checks

**Date** 2026-10-19 · **Task** `P5-04` · **Status** Accepted · **Amends** `docs/API/03-TEMPLATE-API.md`, `docs/PLAN/07-TEMPLATE-SYSTEM.md`, `docs/PLAN/02-BUSINESS-RULES.md`, `docs/DATABASE/03-TEMPLATES.md`

**Context** — Digital wedding invitations in the platform are driven by data templates (`templates` and `template_versions`). Under `docs/PLAN/00` § Constraints, adding or updating templates must never require a code deployment. To support this:
1. **Dynamic CRUD**: Administrators need full management API endpoints (`/api/v1/admin/templates/*`) for templates and versions.
2. **Schema Enforcement**: Section and theme definitions must be strictly validated against `@wi/schema` (`validateTemplateVersion`) before persisting to Postgres JSONB columns (`docs/DATABASE/03`), rejecting unknown components and invalid field paths.
3. **Version Immutability (BR-3.1)**: An invitation references a specific `(template_id, template_version_id)`. Published and deprecated versions must never be modified in-place; edits to released designs violate data integrity for existing invitations. Only `draft` versions may be modified.
4. **Referential Integrity & Safe Deletion**: `docs/DATABASE/01` sets `ON DELETE RESTRICT` from `invitations` to `templates`. Deleting a template referenced by any invitation must be rejected with HTTP 409 `TEMPLATE_IN_USE` rather than surfacing an unhandled DB constraint violation.
5. **Catalog Cache Invalidation**: Publishing or deprecating a version must bump the Redis `tpl` cache generation counter via `templateService.invalidate()`.
6. **Mandatory Auditing**: All template writes require a valid reason (5-500 chars) and record an audit row in the same transaction.

**Decisions**
1. **Admin Template Endpoints**:
   - `GET /api/v1/admin/templates`: lists all templates with full version histories.
   - `GET /api/v1/admin/templates/:id`: retrieves template detail with versions.
   - `POST /api/v1/admin/templates`: creates template in `draft` status.
   - `PATCH /api/v1/admin/templates/:id`: updates metadata.
   - `DELETE /api/v1/admin/templates/:id`: pre-checks invitation references; refuses with HTTP 409 `TEMPLATE_IN_USE` if referenced; otherwise deletes versions and template in a transaction.
   - `POST /api/v1/admin/templates/:id/versions`: validates definition with `validateTemplateVersion`; creates draft version.
   - `PATCH /api/v1/admin/templates/:id/versions/:vid`: enforces draft status check; rejects published/deprecated with 409 `VERSION_IMMUTABLE`; validates merged definition with `validateTemplateVersion`.
   - `POST /api/v1/admin/templates/:id/versions/:vid/publish`: transitions version to `published`, sets `releasedAt`, promotes draft parent template to `published`, invalidates cache.
   - `POST /api/v1/admin/templates/:id/versions/:vid/deprecate`: transitions version to `deprecated`, invalidates cache.
2. **Dual-Identifier Lookup for Versions (`:vid`)**:
   - Version endpoints accept either the version UUID or semver string (e.g. `1.0.0`), resolving `(id = vid OR version = vid) AND template_id = templateId`.
3. **Guard Compliance**:
   - Mentions and invokes `validateTemplateVersion` on version writes, satisfying `scripts/check-template-version-writes.mjs`.
   - Exemption registered in `test/idor-sweep-inventory.spec.ts` pointing to `test/admin-templates.spec.ts`.

**Consequences** — Satisfies all requirements of BR-3.1 and BR-3.3; guarantees template versions can be introduced and published with zero downtime and no deploy; preserves visual stability of existing wedding invitations forever.

---

### ADR-100 — Template Editor UI Architecture, WCAG AA Contrast Guard, and Direct Production Renderer Integration

**Date** 2026-10-19 · **Task** `P5-05` · **Status** Accepted · **Amends** `docs/PLAN/07-TEMPLATE-SYSTEM.md`, `docs/PLAN/12-ADMIN-PANEL.md`, `docs/UI-UX/17-ACCESSIBILITY.md`

**Context** — Authoring template versions without requiring developer deploys or direct JSON database editing (`docs/PLAN/00` § Constraints) requires a dedicated admin UI in `@wi/admin`. Specifically:
1. **Typo Prevention at Authoring Time**: Free text typing for component names or canonical field paths causes downstream rendering failures. Components must be selected from registered section components (`componentsForSection`), and data fields must be picked from the canonical schema registry (`FIELD_LABELS`).
2. **Accessibility Verification (docs/UI-UX/17)**: Wedding invitations with poor text-to-background contrast create unreadable invitations for guests. Template authors must be immediately warned when color combinations fail WCAG 2.1 AA standards (< 4.5:1 for normal text).
3. **High-Fidelity Preview**: Rather than maintaining a separate mock preview renderer that could diverge from the public invitation page, the real production `@wi/template-renderer` should be mounted directly in `@wi/admin` and driven by seeded dummy invitation data in `demo` mode.
4. **Informed Deprecation**: Deprecating a template version removes it from the public catalog while preserving rendering for existing locked invitations (BR-3.3). Operators must see the count of active invitations referencing the version before confirming deprecation.

**Decisions**
1. **Direct Renderer Package Integration**:
   - Added `"@wi/template-renderer": "workspace:*"` to `admin/package.json`.
   - Admin live preview wraps `<TemplateRenderer mode="demo" />` with responsive mobile (375px) and desktop frame controls.
2. **WCAG 2.1 AA Luminance & Contrast Checker (`contrast.ts`)**:
   - Implemented sRGB relative luminance conversion and contrast ratio calculation.
   - When text and secondary (background) color contrast is below 4.5:1, `ThemeEditor` displays a visible warning alert banner naming the exact ratio and WCAG requirement.
3. **Constrained Selection Model (`SectionEditor.tsx`)**:
   - Section keys, component names, and data field paths are selected strictly via dropdowns and checkboxes derived from `@wi/schema` exports. Text input for canonical fields is completely disallowed.
4. **Version Usage Aggregation in API Service**:
   - `AdminTemplatesService` computes `invitation_count` grouped by `template_version_id`.
   - The UI displays the blast radius count both in the version toolbar and in the deprecation confirmation dialog.

**Consequences** — Zero manual JSON editing required to author, test, and release templates; 100% render fidelity between preview and public invitations; eliminates typos in section and field definitions; enforces WCAG accessibility standards before designs can be released to couples.

---

### ADR-101 — Administrative User Management, Suspension Invariants, and Customer Privacy Boundaries

**Date** 2026-10-19 · **Task** `P5-06` · **Status** Accepted · **Amends** `docs/PLAN/12-ADMIN-PANEL.md`, `docs/API/09-ADMIN-API.md`, `docs/SECURITY/09-PRIVACY-DATA-PROTECTION.md`

**Context** — Administrative support staff require visibility into customer accounts to diagnose billing and access issues. However:
1. **Separation of Operational Support from Invasive Access (docs/SECURITY/09)**: Support staff need to confirm account status, email verification, total invitation counts, and transaction amounts. They do NOT need access to passwords, OAuth credentials, session tokens, or the couple's private bank account numbers.
2. **Account Suspension Semantics (BR-Admin.5 & BR-Admin.6)**: When an account is suspended due to fraud or Terms of Service violations:
   - The user must be immediately barred from logging in or using existing active sessions.
   - **Crucially, published wedding invitations must stay live and accessible to wedding guests (BR-Admin.6)**. Taking down an active wedding invitation as a side effect of an account action could ruin a couple's real-world wedding day if an administrative suspension is mistaken or contested.
3. **Mandatory Auditing (docs/SECURITY/05)**: Every suspension and unsuspension is an impactful administrative action that requires a verified, non-empty reason recorded directly in the audit log.

**Decisions**
1. **Dual Enforced Suspension Invariants**:
   - `users.status = 'suspended'` and revocation of all active refresh tokens in `refresh_tokens`.
   - `SessionService.loadActiveUser` queries `users.status = 'active'`, causing any ongoing JWT access tokens to be rejected immediately (HTTP 401).
   - `LoginService.login` validates `status === 'active'`, blocking subsequent authentication attempts (HTTP 403).
   - Invitation public delivery query in `public-invitation.service.ts` only evaluates `invitations.status = 'published'` and does not check user suspension status, fulfilling BR-Admin.6.
2. **Response DTO Minimization**:
   - `AdminUsersService` explicitly selects and whitelists fields, stripping all credential and sensitive banking data from API payloads.
**Consequences** — Support operations are fully unblocked while preserving customer privacy and guaranteeing zero disruption to wedding guests attending ceremonies with published invitations.

---

### ADR-102 — Administrative Order and Payment Management, Fraud Signals, and Payment Log Access Gating

**Date** 2026-10-19 · **Task** `P5-07` · **Status** Accepted · **Amends** `docs/PLAN/12-ADMIN-PANEL.md`, `docs/API/09-ADMIN-API.md`, `docs/SECURITY/07-PAYMENT-SECURITY.md`

**Context** — Diagnosing stuck customer orders and disputed payments requires access to transaction statuses, gateway callbacks, and timeline transitions. However:
1. **Separation of Routine Support from Sensitive Log Inspection**: Routine support only requires order metadata, customer names, payment methods, transaction amounts, and gateway status. Revealing raw provider callback payloads (`raw_callback_payload` in `payments`) by default risks exposing provider-specific customer identifiers or headers.
2. **Payment Fraud Signal Visibility (docs/DEVOPS/07)**: When an attacker attempts to forge payment provider webhooks (e.g. spoofing a Midtrans settlement notification with an invalid SHA-512 signature), the system records the forgery in `payment_notifications` with `signature_valid = false` and `rejection_reason = 'signature_mismatch'`. Support and security teams must see this fraud signal surfaced prominently to understand why an order remains unpaid despite customer claims.
3. **No Database Access Required**: Support operators should never need to SSH into the database or inspect server logs to diagnose whether a payment failed, was ignored, or is waiting on provider settlement.

**Decisions**
1. **Order List & Detail Whitelist**:
   - `GET /api/v1/admin/orders` returns filtered summary records with `PageMeta` pagination, omitting provider secrets.
   - `GET /api/v1/admin/orders/:id` aggregates order details, customer contact info, invitation slug, payment attempts from `payments`, and the complete notification timeline from `payment_notifications`.
   - `rawCallbackPayload` is strictly omitted from the standard `payments` DTO.
2. **Restricted Raw Log Access**:
   - Raw callback payloads remain accessible only to `super_admin` through `GET /api/v1/admin/payments/:id/raw-log` (implemented in P5-03), generating an `audit_logs` record and `admin.sensitive_data_access` security event.
3. **Fraud Signal Surfacing**:
   - `AdminOrdersService.getOrder` sets `hasFraudAlert: true` if any notification linked to the order has `signatureValid === false` or `rejectionReason === 'signature_mismatch'`.
   - `@wi/admin` renders a prominent warning banner when `hasFraudAlert` is detected.

**Consequences** — Stuck orders and webhook discrepancies are readily diagnosable in seconds from `@wi/admin`; raw payload secrets are protected by role-gated access logging; forged callbacks are surfaced as actionable fraud signals.

---

### ADR-103 — Administrative Manual Refund, Entitlement Revocation, and Money Movement Boundaries

**Date** 2026-10-19 · **Task** `P5-08` · **Status** Accepted · **Amends** `docs/PLAN/02-BUSINESS-RULES.md`, `docs/API/09-ADMIN-API.md`, `docs/SECURITY/07-PAYMENT-SECURITY.md`

**Context** — Customers may request refunds due to wedding cancellations, package downgrades, or accidental double payments.
1. **Entitlement Revocation & State Transition (ADR-019 & BR-5.4)**: When a refund is processed for a paid order, all publication and premium entitlements tied to that order must be revoked immediately. The associated invitation status must revert to `draft` (unpublishing the invitation if it was published), and any cached public pages at the edge or in Redis must be instantly purged.
2. **2FA Step-Up Re-Authentication (docs/SECURITY/03)**: Processing a refund is a destructive, high-risk financial and content action. Per admin session security requirements, performing a refund requires a valid 2FA step-up verification (`StepUpGuard`), either via an active step-up JWT token (`X-MFA-Step-Up`) or a fresh 6-digit TOTP code passed in the request body.
3. **Explicit Separation of System State from Gateway Money Movement**: In Midtrans and Indonesian payment rails (QRIS, Virtual Accounts), refunds cannot be issued automatically via simple reverse webhook or charge API without special escrow arrangements. Therefore, setting an order to `refunded` in the platform updates the database entitlements and audit log, but money disbursement must be performed manually by the finance operator via the payment gateway portal. Clear warnings must prevent operator misunderstandings.

**Decisions**
1. **Atomic Refund Transaction**:
   - `AdminOrdersService.refundOrder` executes in a database transaction with `FOR UPDATE` row locks on both the `orders` and `invitations` records.
   - Refuses refund with `409 ORDER_NOT_PAID` if the order is not currently in `paid` status.
   - Sets `orders.status = 'refunded'`.
   - Sets `invitations.status = 'draft'` per ADR-019.
   - Appends a lifecycle audit record to `invitation_status_history` and a governance log to `audit_logs`.
   - Purges public edge cache synchronously via `PublicInvitationCache.invalidate()` and dispatches background cache invalidation job if the invitation was previously published.
2. **Step-Up Authentication Enforcement**:
   - `POST /api/v1/admin/orders/:id/refund` is guarded by `StepUpGuard`. Missing or invalid 2FA credentials reject with `403 MFA_STEP_UP_REQUIRED`.
3. **Clear Operational UI Guardrails**:
   - The admin UI features explicit ADR-019 unpublish warnings and blue callout notices clarifying manual bank disbursement requirements before the confirmation button can be pressed.

**Consequences** — Guarantees complete consistency between billing status and invitation availability; protects against unauthorized rogue refunds via mandatory 2FA re-auth; avoids real-world financial reconciliation confusion.

---

### ADR-104 — Platform Moderation Queue, Public Guestbook Reporting, and Real-Time Content Takedown

**Date** 2026-10-19 · **Task** `P5-09` · **Status** Accepted · **Amends** `docs/PLAN/12-ADMIN-PANEL.md`, `docs/API/09-ADMIN-API.md`, `docs/API/08-PUBLIC-INVITATION-API.md`, `docs/DATABASE/06-INVITATION-CHILDREN.md`

**Context** — Public wedding invitations accept attendee guestbook messages. Despite profanity filters and couple moderation options, offensive, spammy, or defamatory content can be submitted.
1. **Public Guest Reporting Channel (docs/API/08)**: Guests and attendees viewing a live invitation need an abuse reporting mechanism to flag offending messages to platform administrators without requiring an account or session.
2. **Centralized Platform Moderation**: Support teams need an administrative view across all invitations to review flagged comments, distinguish user-reported items from profanity-flagged or owner-moderated items, inspect report reasons, and take action.
3. **Real-Time Edge Cache Eviction**: Once a message is rejected or deleted by an administrator, it must not linger in CDN or Redis caches. The public view must update immediately.
4. **Mandatory Audit Logging**: Approving, rejecting, or permanently deleting guestbook messages must be recorded in `audit_logs` with the acting admin's ID and decision reason.

**Decisions**
1. **Reporting Data Model (Migration 0017)**:
   - Added `guestbook_reports` table cascading on `invitation_guestbook.id` deletion, storing optional `reason` (max 500 chars), hashed IP, and creation timestamp.
2. **Public Endpoint & Abuse Protections**:
   - `POST /public/i/:slug/guestbook/:entry_id/report`: Validates that the target invitation exists, is published, and that the specified entry belongs to it. Rate limited to prevent griefing.
3. **Admin Moderation API**:
   - `GET /api/v1/admin/moderation/guestbook`: Paginated listing with search across name/message/slug, status filters (`all`, `pending`, `approved`, `rejected`), and source categorization (`reported`, `auto_flagged`, `owner_moderation`).
   - `PATCH /api/v1/admin/moderation/guestbook/:id`: Approves or rejects an entry, writes to `audit_logs`, and immediately invalidates public edge/Redis caches if the invitation is published.
   - `DELETE /api/v1/admin/moderation/guestbook/:id`: Permanently removes an entry and its associated reports, records `audit_logs`, and purges public caches.
4. **Admin UI Implementation (`ModerationPage.tsx`)**:
   - Provides full management UI with visitor report inspection modals, filter chips, message badges, and confirmation dialogs with required reason inputs.

**Consequences** — Platform staff possess complete visibility and responsive controls to maintain safety and compliance across public wedding invitations, backed by comprehensive audit trails and immediate cache eviction.

---

### ADR-105 — Complete operational admin contracts and protect mutable slug configuration

**Date** 2026-11-25 · **Tasks** P5-10–P5-13 · **Status** Accepted for implementation; verification recorded per task · **Amends** docs/API/09-ADMIN-API.md

**Context** — Phase 5 task cards require searchable operational invitation data, dashboard figures, audit export and mutable slug terms, while API/09 only lists minimal reads and omits the blocklist contract. The owner explicitly approved the proposed blocklist CRUD/test endpoints in the implementation conversation. Task cards already require resource-id audit filtering and audited bulk exports.

**Decision** — Document GET/POST `/admin/slug-blocklist`, PATCH/DELETE `/:id`, and POST `/test`; reasons and atomic before/after audits are mandatory on writes. Exact `preview`/`public` terms cannot be removed or renamed because they protect public routes. Existing matches expose only id/slug/status and are audited; adding a term never unpublishes an invitation. Add an exact-seed public-route gate to local verification. Cache entries use a DB-computed blocklist fingerprint so failed Redis invalidation cannot approve newly forbidden terms. Complete resource-id audit filtering and bounded (10,000-row) JSON export with atomic export audit. Metrics and read-only invitation responses remain explicit snake_case operational DTOs.

**Alternatives considered** — Code constants require deploying to change profanity. Unversioned TTL-only caching can accept newly blocked slugs after invalidation failures. Automatically unpublishing matched invitations would violate DATABASE/12 governance. Unlimited audit export risks resource exhaustion and silent truncation gives investigators incomplete evidence. Adding a chart dependency is unnecessary for this operational surface.

**Consequences** — Slug checks retain one authoritative DB fingerprint query even on cache hits; this deliberately prioritizes fresh enforcement over avoiding all DB reads. Matching reads may create up to 100 audit rows per mutation. Export overflow requires narrower filters. UI and focused tests do not replace Phase 5 acceptance or the unresolved repository-wide MFA/session verification and CI gates; those remain recorded explicitly.

**Metrics definition** — Summary periods use UTC and order creation dates because the documented order model has no settlement-date accounting contract. Only currently paid order amounts contribute revenue; refunds are excluded once. The lifetime paid cohort includes distinct invitations with paid or refunded order history; the published paid cohort intersects those invitations with `published_at`. This avoids counting renewals twice or mislabelling free trials as purchases. Values are labelled as operational revenue before fees, not accounting settlement revenue. Fixed windows (30 days/six months) and a 30-second cache bound dashboard work.

### ADR-106 — Persist admin session MFA provenance across authentication and rotation

**Date** 2026-11-25 · **Task** P5-14 · **Status** Implemented, verification pending · **Amends** DATABASE/02-USERS, API/01, SECURITY/03

**Context** — Password login challenged administrators, but Google authentication minted ordinary sessions and refresh tokens did not record whether their session passed MFA. Enrollment does not prove authentication. A user promoted to admin could also inherit authority through an older token because the session resolver reloads roles.

**Decision** — Apply the same MFA challenge gate to password and Google login, reject administrative session issuance without factor proof, sign `mfa_verified_at` into access tokens, and require it against the current database role. Add nullable `refresh_tokens.mfa_verified_at` in additive migration 0018; preserve its original value and four-hour absolute expiry across rotations. Legacy admin tokens require MFA login again. Ordinary user sessions keep their existing lifetime. Only successful MFA confirmation/verification calls the proof-bearing session issuance path.

**Alternatives** — Checking a confirmed factor permits pre-MFA sessions to bypass the challenge. Requiring MFA at every 15-minute access refresh needlessly interrupts the session. Cache-only proof loses provenance on cache failure/restart. Database session provenance is explicit and survives rotation without changing endpoint shapes beyond applying the already documented MFA response to Google admin login.

**Consequences** — Apply migration 0018 before the new API; existing admin sessions are intentionally invalidated. No production migration was run in this session. Testcontainer bootstrap now creates the application role only in newly created disposable containers, resolving migration 0006's missing-role failure without altering external database roles. The phase remains under review until named tests and broader acceptance pass.

### ADR-107 — Remediate production dependencies within the approved major versions

**Date** 2026-11-26 · **Task** P5-14 · **Status** Accepted maintenance implementation; regression evidence recorded separately · **Amends** ADR-008's Zod minor-version constraint

**Context** — The Phase 5 dependency gate reported 32 production advisories. Retaining known vulnerable versions would prevent satisfying the global Definition of Done. The selected architecture requires the existing major versions and shared validation vocabulary, not vulnerable patch releases.

**Decision** — Keep the existing libraries and major versions while updating Nest packages to 12.6.2, Express to 5.3.0, Next to 16.4.6, Zod to 4.6.7, sharp to 0.35.5, and sanitize-html to 2.18.2 with their resolved dependency subtrees. Zod remains the single shared schema implementation; ADR-008's 4.5.x minor pin is superseded by 4.6.x. Retain four exact-version release-age exceptions for the Nest 12.6.2 packages needed by this remediation; do not disable release-age or install-script protections globally.

**Alternatives considered** — Lockfile-only refresh cannot remediate direct dependencies outside their existing constraints. Broad major upgrades introduce unnecessary migration risk. Deferring all remediation leaves the dependency gate failing. Disabling release-age checks globally weakens unrelated future installs; bounded exceptions affect only these reviewed releases.

**Consequences** — The post-install production audit reports zero advisories; this is a registry audit result, not proof that the application has no vulnerabilities. Framework, validation, sanitizer and native-image regressions must be exercised after installation. Exact-version exceptions require deliberate review for future upgrades. No endpoint, authorization policy, payment-state source or upload acceptance rule is intentionally changed.

**Specification impact** — No product/API/database contract changes. ADR-008 is annotated above; the existing architecture and shared validation design remain in force. The dependency change record and parent acceptance record contain the actual tests and remaining gates. No production deployment or migration is authorized by this decision.

### ADR-108 — Enforce local correctness, coverage and security gates while CI remains deferred

**Date** 2026-11-26 · **Task** P5-14 continuation / P0-17 local gate follow-up · **Status** Implemented locally; acceptance results recorded separately

**Context** — All thirteen workspace lint commands were echo placeholders. API service coverage already defined 80% line/statements/functions and 75% branch thresholds, but the local verifier did not invoke it, integration suites, SAST or dependency auditing. This left the global Definition of Done unenforced even when `verify` exited successfully. ADR-028 defers the hosted pipeline; it does not waive these checks.

**Decision** — Use Oxlint correctness rules across source, tests and tooling with warnings denied, retaining unused-name detection and only targeted intentional exceptions. The attempted ESLint/typescript-eslint combination has a TypeScript peer range below this repository's pinned TypeScript 7; adopting an unsupported parser or downgrading the compiler is unnecessary. Use digest-pinned Semgrep in Docker with checked-in rules, positive/negative rule fixtures, offline analysis and failure on scanner errors, empty scans or findings. The full local verifier invokes workspace integration, existing combined API coverage, all-dependency auditing and SAST; fast mode explicitly excludes these slow checks.

**Alternatives considered** — Keeping successful echo scripts provides no verification. A blanket lint disable or automatic broad stylistic cleanup weakens correctness or obscures the change. Scanning only production dependencies hides toolchain advisories. Lowering coverage thresholds to fit an unmeasured suite would change the acceptance criterion. A new GitHub Actions pipeline is outside the still-deferred P0-17 scope.

**Consequences** — Docker and isolated PostgreSQL/Redis/MinIO/ClamAV services are prerequisites for full local acceptance. Integration workspaces execute serially because API fixture resets can otherwise truncate worker test data; integration connection variables are explicitly passed through Turbo's strict environment filter. Dependency scanning may fail on development-only advisories, and coverage may expose pre-existing gaps; neither is waived or hidden. Local gates still require a person to run them and do not replace independent reviewer approval. Bounded Semgrep rules supplement the dedicated authorization/payment/upload/runtime tests; they do not prove those controls by themselves. No API, database, authorization policy or product contract changes.

### ADR-109 — Retain bounded development dependency overrides with consumer compatibility evidence

**Date** 2026-11-26 · **Task** P5-14 continuation · **Status** Existing maintenance configuration reviewed; application regression recorded separately

**Context** — The current shared working tree already contains development-tool updates and four scoped transitive overrides beyond the dependency state described by ADR-108. Fresh all-dependency and production-only audits both return zero advisories. This continuation did not author or reinstall those changes; their earlier edit sequence is not reconstructed. Several overrides cross a consumer's declared major range, so a clean advisory result alone is insufficient compatibility evidence.

**Decision** — Retain the existing consumer-scoped resolutions: `@esbuild-kit/core-utils>esbuild` 0.25.4, `dockerode>uuid` 11.1.1, `archiver-utils>glob` 14.0.2 and `glob>minimatch` 11.0.1. Verify the APIs through each actual consumer on Node 24: typed-source transform, CommonJS UUID generation/validation, `file.expand` include/exclude patterns, minimatch positive/negative matches, Testcontainers tar generation and an actual Dockerode daemon ping. Keep frozen installs and all-dependency auditing effective, with no advisory suppression, global override or install-script relaxation. The [dependency evidence record](./records/2026-11-26-P5-14-development-dependency-remediation.md) identifies installed direct versions and exact executed checks.

**Alternatives considered** — Removing every inherited override without evaluating its consumer would restore known vulnerable chains and discard working maintenance changes. Treating an audit result as complete runtime verification ignores API compatibility. A broad global major override changes unrelated consumers. Replacing the ORM/container stack solely for transitive tooling would exceed this acceptance repair.

**Consequences** — The bounded APIs exercised by current consumers pass, but this does not certify every upstream API or future release. Keep these overrides visible during Drizzle/Testcontainers upgrades and prefer supported upstream ranges when available. The complete application/SQL/native-media regressions remain required separately. No stack major, database schema, endpoint contract or business rule changes in this decision; no deployment or merge approval is implied.

### ADR-110 — Share a per-user rate limit across administrative invitation and user searches

**Date** 2026-12-14 · **Task** P5-10 step 5 · **Status** Implemented at HEAD, reviewed in Lane C

**Context** — Support reads cross tenant boundaries. P5-10 requires detectable, slower bulk enumeration. At 100 rows per page the general authenticated allowance of 300 requests per minute could return 30,000 rows per minute.

**Decision** — Apply `admin-search` after authentication and role checks on both controllers. The default Redis sliding window allows 60 requests per 60 seconds per authenticated user across both controllers. Use the existing policy registry and override mechanism. Retain the attributed search and per-invitation audit trail required by SECURITY/05.

**Alternatives considered** — Keeping the general allowance permits high-volume paging. Independent route budgets let a caller multiply the allowance. IP limits combine unrelated support staff behind one office address.

**Consequences** — At full page size the default permits up to 6,000 rows per minute. Detail requests and user suspension and unsuspension share the controller budget. Exhaustion returns 429 before service execution. Monitor denials and invitation search volume together. The standard noncredential limiter fails open during Redis outages. Invitation audit failures still prevent disclosure. See the [Lane C review](records/2026-12-14-lane-c-p5-10-p5-11-review.md).




