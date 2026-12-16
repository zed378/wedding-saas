# Backlog — Open Questions, Specification Gaps, and Deferrals

Three kinds of entry live here:

- **Open Questions (OQ)** — decisions `docs/` does not contain. `CLAUDE.md` is explicit that inventing a convention which conflicts with the rest of the specification is worse than flagging the gap. These are raised, not resolved unilaterally.
- **Specification Gaps (PG)** — things `docs/` implies but does not specify, or where two documents disagree. Each needs an amendment or a documented decision before the task depending on it can start.
- **Deferred (DF)** — explicitly out of scope, recorded so the decision is not quietly reversed later.

Every entry names the task it blocks or affects, so nothing here is a note without a consequence.

**Status as of 2026-09-09**: **all 17 specification gaps are resolved** and `docs/` has been amended accordingly (ADR-018 through ADR-022). The stack decision answered six open questions (ADR-004 through ADR-017); pricing and the publishing address answered two more (ADR-023, ADR-024); the gift account data question answered another (ADR-025). **Four open questions remain, and none of them blocks a task.**

| | Total | Resolved | Open |
|---|---|---|---|
| Open Questions | 19 | 11 | 8 |
| Specification Gaps | 17 | 17 | 0 |
| Deferred | 9 | — | 9 (by design) |

Nothing on the board is `BLOCKED`. The remaining questions shape work rather than stopping it, and `OQ-12` is worth answering early because it decides whether the roadmap's timeline is achievable at all.

**2026-09-13**: `OQ-23` is answered by ADR-061 (`P2-06`). Answering it raised `OQ-24` — the confirmation-step half it deliberately left to `P3-15` — so the open count is unchanged at four.

**2026-09-13**: `P2-13` raised `OQ-25` (theme web fonts are named but never loaded) and `OQ-26` (which "4G" the LCP target means). Six open questions; still none blocks a task.

**2026-09-13**: `P2-14` raised `OQ-27` (how dates and times display, and which timezone an event is in). Seven open questions; none blocks a task, though `OQ-27` should be answered before launch.

**2026-09-14**: `P3-02` answered `OQ-18` (ADR-074). **2026-09-14**: `P3-01` raised `OQ-28` (no endpoint tells checkout what a package costs). Eight open questions; `OQ-28` must be answered before `P3-14`.

**2026-09-15**: `P3-08` raised `OQ-29` (who the invoice names as seller, and what an Indonesian invoice must carry). Eight open questions.

---

## Open Questions — Remaining

### OQ-29 — Who issues the invoice, and what must it carry?

**Affects**: `P3-08` (built with a placeholder), `P6` launch — **not blocking development; blocking launch**.

`docs/PLAN/09` says an invoice is generated and downloadable; nothing names the seller. An invoice needs the issuing business's legal name and address, and — if the business is a VAT-registered entity (PKP) — its NPWP and the tax treatment, which change what the document must show and may make a plain receipt insufficient.

What exists now: `INVOICE_SELLER_NAME` (default `vizunicum.my.id`, the product's domain from ADR-042 — a fact, not an invented company) and optional `INVOICE_SELLER_ADDRESS`. The document says "INVOICE / KUITANSI", "LUNAS", and "generated automatically", and deliberately makes **no** claim about legal validity or tax.

**Who decides**: the project owner, with whoever handles the business's tax registration. The answer is configuration plus, possibly, a few lines on the document.

### OQ-28 — Where does the checkout read a package's price?

**Affects**: `P3-14` — **blocks it** unless answered; nothing before it.

`docs/API/06` defines order creation and order reads, and `docs/API/03` the template catalogue. **No
endpoint returns the packages and their prices.** `P3-14`'s checkout must show "Rp 139.000 · 12
bulan" before an order exists, and `P3-01` made a price literal in application code a `pnpm verify`
failure (ADR-073, `scripts/check-price-literals.mjs`) — so the web app has no permitted way to
display the price.

Candidate answer (not adopted): `GET /api/v1/packages` — public, cached briefly, returning active
packages with `id`, `name`, `price`, `duration_months`, `max_photos`, `has_watermark`, plus active
addons. Read from the same `CatalogRepository` as pricing, so the displayed and charged prices share
one source. It is a new API contract, so it needs `docs/API/06` amended rather than invented while
coding.

### OQ-27 — How are event dates and times shown, and in which timezone is an event? *(answered — ADR-070, ADR-072)*

**Affects**: `P2-03` renderer sections, `P2-09` link-preview text, `P4-*` reminders — **not blocking**, but visible on every published invitation.

Two gaps found in `P2-13`'s visual baselines and confirmed in `P2-14`:

1. **Format.** The hero and the event cards print the stored ISO date — `2027-05-15` — and the link preview description does the same. `docs/UI-UX/14` asks for "the date" and nothing more. An Indonesian reader expects something like *Sabtu, 15 Mei 2027*; many Muslim invitations also print the Hijri date. Which, and whether the Hijri date is optional per invitation, is a product choice.
2. **Timezone.** `docs/PLAN/08` § Entity: Event has no timezone. The renderer labels every time `WIB` and computes the countdown as `+07:00`, which is wrong by an hour for a wedding in Bali or Makassar (WITA) and by two in Papua (WIT) — the countdown would reach zero before or after the ceremony. Options: an `events.timezone` field (`Asia/Jakarta` | `Asia/Makassar` | `Asia/Jayapura`), a per-invitation timezone, or keeping WIB and saying so in the editor.

Neither is decided in code. The renderer's date output is a single place (`EventCardDouble`, `HeroClassic`) once the answer exists.

**Timezone half answered 2026-09-13 by the project owner**: detect the zone from the event's map pin and let the couple choose it in the form. Implemented by `P2-16` (ADR-070). The owner also asked for a database of every province, city/regency, district and village (`P2-17`). **Format half answered 2026-09-13 by the project owner**: *"only use 15 Mei 2027"* — no weekday, no Hijri date. Implemented by `P2-18` (ADR-072). **`OQ-27` is fully answered.**

### OQ-26 — Which "simulated 4G" does the public page's LCP target mean?

**Affects**: `P2-13`, `P2-14` step 3, `P6-*` launch performance checks — **not blocking**.

`docs/FRONTEND/09` and `docs/PLAN/17` require LCP under 2.5s "tested on a simulated 4G connection" and name no profile. Chrome DevTools ships two with that name, and Lighthouse's mobile default uses the slower one. `P2-13` measured the reference template, with representative photos and a 4x CPU slowdown, on both:

| Profile | RTT / down / up | LCP measured |
|---|---|---|
| DevTools **Fast 4G** | 60ms / 9Mbps / 1.5Mbps | 0.78–1.01s (Playwright, 6 runs) |
| DevTools / Lighthouse **Slow 4G** | 150ms / 1.6Mbps / 750Kbps | 2.9–3.3s (Playwright); 2.78–2.83s (Lighthouse simulated, 3 runs) |

The suite asserts 2.5s on Fast 4G and a 4s regression ceiling on Slow 4G. The Slow 4G gap is the framework: ~120KB of React DOM and App Router runtime share the link with an 84KB cover photo (ADR-067). Closing it means one of: accept Fast 4G as the meaning; lower the cover's quality or size for the hero; or reduce framework JavaScript on the public page, which is an architecture decision (ADR-004 chose Next.js). Needs a product/engineering decision; the measurements are in `MEMORY/records/2026-09-13-P2-13-performance-budget.md`.

### OQ-25 — How are a template's web fonts delivered?

**Affects**: `P2-14`, `P5-*` template authoring — **not blocking**; pages render in fallback fonts today.

Templates name fonts as data — the reference template sets `typography.heading_font: "Playfair Display"` and `body_font: "Lato"` — and the renderer emits them as `--typography-*-font` custom properties. **Nothing loads them.** A guest sees Playfair Display only if it happens to be installed on their phone; everyone else gets Georgia and the system sans-serif. `docs/FRONTEND/09` asks for "subset & preload critical fonts, `font-display: swap`" and says nothing about where fonts come from.

The choice is not only technical. Google Fonts' CDN is the easy answer and sends every guest's IP address to Google on a page `docs/SECURITY/09` treats as personal data; self-hosting keeps it first-party but makes the font catalogue something the platform ships and licenses. It also decides whether a template may name any font or only fonts from a fixed list, which is a template-schema question (`P0-20`). Fonts would also spend part of the LCP budget `OQ-26` is already short of on Slow 4G.

### OQ-24 — Should changing the template of a published invitation require a confirmation field?

**Affects**: `P3-15` — **not blocking**; the template change is allowed today without one.

The half of `OQ-23` that its answer deliberately did not decide. BR-6.2 requires `confirm_slug_change: true` when a user changes a slug they have already shared, and the reason it gives — the user is changing something already in other people's hands — applies just as directly to changing the design of a live invitation.

Against adding one: the two acts are not equally destructive. A slug change **breaks** every link already sent; a template change does not, and the invitation stays complete because `OQ-23`'s answer now guarantees it. A confirmation dialog on a non-breaking change is the kind of friction that trains users to click through confirmations that matter.

Needs a product decision, not an engineering one. `P3-15` builds the screen where it would live.

### OQ-22 — Is the (email, IP) login key the right one against a distributed attacker?

**Affects**: `P1-07` — **not blocking**; implemented exactly as `docs/SECURITY/10` specifies.

`docs/SECURITY/10` § Rate Limiting keys `POST /auth/login` on **(email, IP)**: 5 failed attempts per 15 minutes. That is implemented.

The weakness is structural rather than a bug. An attacker rotating IPs against one account gets a **fresh budget per IP**, because the IP is part of the key. Against a botnet or a proxy pool, a per-(email, IP) limit is close to no limit on the email at all.

The obvious tightening — a per-email limit regardless of IP — has its own failure mode, and it is nastier than it sounds: **anyone could lock a victim out of their own account** by failing five logins against their address. A login endpoint that a stranger can use to deny you service is a worse product than one that is slow to stop a botnet.

The usual answers are all partial: a much higher per-email ceiling on top of the per-(email, IP) one, so a distributed attack is bounded but a single actor cannot lock anybody out; CAPTCHA after a per-email threshold (`P4-05` brings Turnstile); or device/ASN reputation, which is a different project.

**Why it matters that this gets a real answer**: the limit reads as protection against credential stuffing, and against the form credential stuffing actually takes — distributed, one attempt per address per account — it is weak. Anyone reasoning about the auth posture from the document's table would overestimate it.

**Who decides**: whoever owns the security posture, ideally with `P4-05` (adaptive CAPTCHA) on the table, since that is the mitigation that does not create a lockout vector.

### OQ-21 — Should refresh-token rotation have a grace window?

**Affects**: `P1-03` — **not blocking**; implemented strictly as `docs/SECURITY/03` describes.

`docs/SECURITY/03` § Tokens: "the refresh token **rotates on every use** — the old token is immediately marked `revoked_at`, and reuse is detected (if a revoked token is used again -> indicates theft -> revoke ALL of that user's active sessions)."

Implemented exactly that. The consequence the document does not mention: **two legitimate concurrent refreshes are indistinguishable from theft.** Two browser tabs whose access tokens expire in the same second, or one client retrying a request that timed out after the server had already committed the rotation, both present the same refresh token twice. The second presentation finds it revoked, and the user is logged out of every device.

The integration test `"survives two simultaneous rotations of the same token"` documents this behaviour rather than working around it: one rotation succeeds, and the family is then revoked by the loser.

The usual mitigation is a short grace window — for perhaps 10-30 seconds after a rotation, presenting the spent token returns its already-issued successor again instead of raising the alarm. It costs a `replaced_by` column on `refresh_tokens` and narrows the theft-detection window to that interval.

**Why it matters that this gets a real answer**: the current behaviour is correct and is also a plausible source of "the app keeps logging me out" reports that would be very hard to diagnose from the outside — they would look random, because they depend on tab timing. If those reports appear, this is the cause.

**Who decides**: whoever owns the security posture. A grace window is a deliberate weakening of a control `docs/SECURITY/03` states without qualification, so it should not be added because support tickets are annoying — it should be added, or not, on the evidence.

### OQ-20 — What are the allowed values of `border_radius` and `typography.scale`?

**Affects**: `P0-20` — **not blocking**; decided provisionally in ADR-038 so the phase could continue.

`docs/PLAN/07` § Theme Variables shows a theme by example and gives exactly one value for each of these two keys: `"border_radius": "rounded"` and `"scale": "default"`. For `spacing` the prose names all three (`compact | comfortable | spacious`), so only these two are underspecified.

`P0-20` enumerates them as `none | subtle | rounded | full` and `compact | default | large`. The alternative — accepting any string — was rejected because a theme value becomes a CSS custom property, and an unknown one renders as nothing rather than as an error: `border_radius: "roundeed"` would give square corners on every invitation using the template, with no signal anywhere.

**Why it matters that this gets a real answer**: these are stored values in a `JSONB` column. Widening the enum later is free. Narrowing it is a data fix across every `template_versions` row — cheap today with one template, not cheap once an admin has authored several.

**Who decides**: whoever owns the design system (`docs/UI-UX/06`–`09`). If the answer differs from ADR-038, the change is two `z.enum` calls plus a data fix, and `docs/PLAN/07` should gain the vocabularies so the next reader does not have to find the ADR.

### ~~OQ-18 — Should "one pending order per invitation" be a database constraint?~~ — ANSWERED 2026-09-14

**Answer**: both — the service check under a row lock for the named error, and the partial unique index for the guarantee (`P3-02`, ADR-074, migration `0010`).

**Affects**: `P3-01` — not blocking; the schema ships exactly as documented.

`docs/DATABASE/07` § Notes calls this an **application-level** constraint, checked in the service before insert and reported as `ACTIVE_ORDER_EXISTS` (`docs/API/06`).

A partial unique index would make it structural:

```sql
CREATE UNIQUE INDEX idx_orders_one_pending
  ON orders(invitation_id) WHERE status = 'pending';
```

The argument for adding it: a race between two checkout requests can pass the service check twice and create two pending orders, each with its own payment intent. The argument against: the database would then reject the second insert with an opaque `23505` where the API contract specifies a named error, so the service check is still needed and the constraint only changes what happens when it is bypassed.

`P0-10` left it out rather than deviating from the document. Decide in `P3-01`, when the checkout race is real rather than hypothetical — the answer is probably "both", with the service check for the message and the index for the guarantee.

### OQ-17 — `invitations.template_id` is denormalized alongside `template_version_id`

**Affects**: `P0-11`, `P2-*` — not blocking; the schema ships exactly as documented.

`docs/DATABASE/04` stores both `template_id` and `template_version_id` on `invitations`, each with its own `ON DELETE RESTRICT`. The version row already knows its template, so the parent id is redundant — and nothing stops the two disagreeing: an invitation can point at template A while its version belongs to template B.

That state is unreachable through any sensible service code, and reachable through a hand-written data fix during an incident, which is exactly when nobody checks.

Options: leave it and enforce consistency in the repository layer; add a composite foreign key on `(template_id, template_version_id)` against a matching unique key on `template_versions`; or drop the column and join. The middle one is the only one that makes the invariant structural.

`P0-09` kept it exactly as documented rather than deviating. Decide in `P0-11`, when the repository layer decides how invitations are loaded.

### OQ-16 — Should `media.purpose` have a CHECK constraint?

**Affects**: `P1-17` — not blocking; the column ships exactly as documented.

`docs/DATABASE/06` gives `media.purpose` as `VARCHAR(30) NOT NULL` with the four expected values in a **comment**: `'gallery' | 'profile' | 'cover' | 'template_asset'`. Every comparable column in the schema — `status`, `role`, `type` — carries a real CHECK. This one does not.

`P0-08` left it unconstrained rather than inventing a rule the document does not state. The cost of guessing wrong in either direction is real: a CHECK that omits a value nobody thought of blocks a legitimate write, and no CHECK at all lets a typo create a category of media that no query will ever find.

Decide in `P1-17`, when the upload pipeline actually writes the column and the full set of purposes is known.

### ~~OQ-15 — Should a Google identity be unique across accounts?~~ — ANSWERED 2026-09-12

**Yes.** `P1-04` made `idx_users_oauth` a unique partial index over active rows (ADR-049, migration `0005`).

The entry below deferred this until "the linking behaviour is actually designed". `P1-04`'s step 3 designs it — *"Match on `(oauth_provider, oauth_subject_id)` **first**"* — which makes the subject id a login key, and this entry's own reasoning then settles it: a duplicate makes login ambiguous.

It also deviates from `docs/DATABASE/02`, which writes the index as non-unique; see ADR-049.

Original entry, for the reasoning:

> **Affects**: `P1-05` — not blocking; the schema ships exactly as documented.
>
> `docs/DATABASE/02` indexes `(oauth_provider, oauth_subject_id)` **non-uniquely**, so nothing at the database level stops two accounts carrying the same Google subject id. `docs/API/01` says an OAuth login is matched or registered by the verified Google **email**, so it cannot arise through the documented flow today — the email index already prevents two active accounts on one address.
>
> It becomes a real question the moment account linking is designed: if a user can attach a Google identity to an existing account, subject id becomes a login key and a duplicate makes login ambiguous.
>
> `P0-07` left the index exactly as specified rather than adding a unique constraint the documents do not state — an invented constraint would have been discovered later as an unexplained migration failure. Decide it in `P1-05`, when the linking behaviour is actually designed.

### ~~OQ-11 — Account deletion with live invitations~~ — ANSWERED 2026-09-12

**The recommendation below was adopted** (ADR-051, `P1-08`): soft-delete the account and revoke every session immediately; published invitations keep serving until their own expiry; everything is hard-deleted together under BR-9.

**Still a legal question.** Adopting the recommendation does not confirm it. If counsel disagrees, the change is in `UserService.requestDeletion`, and the test `"published invitations keep serving, and are counted"` is the one to invert.

Original entry:

> **Affects**: `P1-08` — implementable under the recommendation below, but the recommendation needs confirming before launch, not after.
>
> `docs/API/02` offers account deletion and `docs/SECURITY/09` frames it as a data subject right. `docs/DATABASE/01` sets `invitations.owner_id` to `ON DELETE RESTRICT`. What happens when someone requests deletion while their invitation is published and their wedding is next week is not specified. Immediate takedown may destroy something guests are actively using; refusing outright may not satisfy the right.
>
> **Recommendation**: soft-delete the account, keep published invitations serving until their existing expiry, hard-delete everything at the end of the retention window under BR-9. Needs confirmation — it is a legal question as much as a product one.

### OQ-12 — Team size and expected timeline

**Affects**: sequencing across every phase.

`docs/PLAN/00` § Constraints assumes 1-3 engineers; `docs/PLAN/16` maps the phases onto 15 weeks. Those two are only compatible if the parallel tracks named in each phase file are actually staffed. With one engineer, the frontend and backend tracks serialize and the roadmap's week numbers do not hold. Knowing the real number changes what gets recommended for deferral.

### OQ-13 — Watermark design, and whether a credit link replaces it

**Affects**: `P2-03`, `P2-12`.

Narrowed considerably by ADR-023. With a single package that carries no watermark, a watermark now appears only on **free drafts and share-previews** — never on a published invitation. So this is no longer a question about which customers see one.

What remains: what the preview watermark looks like (`docs/UI-UX/14` asks for "small, non-intrusive"), and whether the platform wants a footer credit link on published invitations as the acquisition channel the watermark used to provide. The second is a deliberate product choice, not a leftover — a paid product that advertises on the customer's wedding page should do so on purpose or not at all.

### OQ-14 — CAPTCHA activation threshold

**Affects**: `P4-05`.

The vendor is decided (ADR-011: Cloudflare Turnstile). What is not decided is the traffic threshold at which it switches on for a given invitation. `docs/SECURITY/10` requires it to be adaptive rather than always-on, because `docs/UI-UX/03`'s elderly-guest persona is exactly who an unnecessary challenge costs. A number that is too low annoys real guests; too high and the spam lands first. Best set from observed traffic shortly after launch rather than guessed now — but it needs an initial value.

---

## Open Questions — Answered

### ~~OQ-23 — May a `published` invitation change template, and must the publish check re-run?~~ — ANSWERED 2026-09-13

**Answer**: **yes to both** — the change is allowed, and BR-4.2's required-field check now re-runs before it is applied, refusing the change with a 422 when the target template needs something the couple has not filled. Candidate answer 1, as raised. ADR-061.

The objection recorded against that answer was that it makes `P1-15` depend on `P2-06`, a phase inversion. That objection expired rather than being overruled: `P2-06` is now implemented, in the same phase, and `ChangeTemplateService` imports the check from it in the ordinary direction.

The refusal is scoped to `published` invitations only. A **draft** is expected to be incomplete — that is what a draft is — and `POST /publish` is where BR-4.2 applies to it. Refusing a draft's template change over an empty field would make the template gallery unusable before any data exists.

Candidate answer 3 (refuse while published) was rejected for the reason given when it was raised: it gives "unpublish" a second meaning, and it refuses something no rule forbids.

**Still open, and deliberately**: candidate answer 2's confirmation step. BR-6.2 requires a confirmation when a user changes a slug they have already shared, and the same argument applies to a design change under guests who hold the link — but a confirmation field is a UI and API-contract change that belongs with `P3-15`'s publish and share flow, not with the completeness rule. The `warn` line `invitation.template_changed_while_published` stays until then, with its message reworded to say what it now means. Tracked as **`OQ-24`** below.

### ~~OQ-19 — Which media variants are actually produced?~~ — ANSWERED 2026-09-12

**Answer**: three — `thumbnail` (300), `medium` (800), `large` (1600), all WebP. The raw upload is not retained. ADR-055.

The two documents were never in conflict, and the sentence that resolves them had been overlooked. `docs/PLAN/11` § Limits says *"the retained **original** is the **capped** original from the processing pipeline (BACKEND/04 step 6), not the raw upload"* — and the capped original from step 6 is `large`. So `original` in `docs/ARCHITECTURE/05` is the product's word for the file `docs/BACKEND/04` calls `large`, not a fourth object.

Retaining the raw upload would also have contradicted BR-8.2 ("all files are reprocessed before being permanently stored") and would have kept un-stripped EXIF, GPS included, in a bucket served by a CDN — which `docs/SECURITY/06` layer 7 and `docs/SECURITY/09` both forbid. The storage estimate the question asked for turned out not to be the deciding factor; the privacy rule already answered it.

`docs/ARCHITECTURE/05` § Path Structure is amended, with a note saying why. `mediaKey()` still accepts `original` as a variant and nothing produces one — `parseStoredKey` must keep accepting it, and narrowing the type would be a change to `@wi/storage` for no behavioural gain.


### ~~OQ-01 — Tech stack~~ — ANSWERED 2026-09-09

**Answer**: a TypeScript monorepo — NestJS on the backend, Next.js for the app and public invitation, Vite for admin, Drizzle ORM, BullMQ, Zod as the shared validation vocabulary.

Recorded as ADR-004 through ADR-010 and ADR-016, ADR-017. The deciding argument was specific to this product rather than general preference: the canonical field-path registry and dot-notation resolver must behave identically in the backend's publish validation and the frontend's editor checklist and renderer, and one language makes that a shared package rather than a discipline.

`CLAUDE.md` and `AGENTS.md` § Dev environment now carry the full table.

### ~~OQ-02 — Payment provider~~ — ANSWERED 2026-09-09

**Answer**: **Midtrans** (Snap), behind `PaymentGatewayPort`. Recorded as ADR-012.

Flagged honestly in the ADR: Midtrans and Xendit are close enough technically that the decision is commercial — settlement period, MDR per method, onboarding for the business entity — and those numbers belong to the project owner. Midtrans is the default because `docs/SECURITY/07` already documents its signature algorithm, and because the port makes switching an adapter rather than a redesign.

### ~~OQ-03 — Hosting target and object storage~~ — ANSWERED 2026-09-09

**Answer**: a **single VPS** (Singapore or Jakarta) running Docker Compose behind Caddy, with **Cloudflare R2** for object storage and Cloudflare for CDN, DNS, WAF and CAPTCHA. Recorded as ADR-011 and ADR-015.

This answer creates two accepted risks, both now in `docs/PLAN/18-RISK-REGISTER.md`: **R13** (one vendor carries storage, CDN, DNS and CAPTCHA) and **R14** (single host, no redundancy at MVP). R14 in particular must be re-evaluated before the platform carries weddings it cannot afford to disappoint.

### ~~OQ-04 — Email delivery provider~~ — ANSWERED 2026-09-09

**Answer**: **Resend** with React Email templates, behind `EmailPort`. Recorded as ADR-013.

Amazon SES is cheaper at volume and is the expected migration once volume justifies it; at MVP volumes the difference is a few dollars a month against a day of setup and a sandbox approval.

### ~~OQ-06 — Maps provider~~ — ANSWERED 2026-09-09

**Answer**: two treatments for two surfaces. **MapLibre GL** with OSM tiles for the editor's pin picker; **no map SDK at all** on the public page — a lazy static image plus a Google Maps deep link. Recorded as ADR-014.

The public page is the surface with unbounded traffic and a 150KB JavaScript budget, and an embedded map SDK fails both tests at once.

### ~~OQ-09 — CAPTCHA vendor~~ — ANSWERED 2026-09-09

**Answer**: **Cloudflare Turnstile**, already part of the edge stack (ADR-011), invisible by default and activated adaptively.

The activation threshold remains open as `OQ-14`.

### ~~OQ-05 — Package and addon pricing, and the free draft quota~~ — ANSWERED 2026-09-09

**Answer**: one package, **Rp 139,000 for 12 months**, 200 photos, no watermark. Free tier is **one draft** — at most one invitation per account that has never reached `paid`. Recorded as ADR-023.

The project owner's framing is worth keeping: the effort of producing a wedding invitation belongs to the couple, not to the platform, so the platform is priced not to make a couple hesitate.

Two readings were made explicit in the ADR rather than assumed silently: "subscription 1 tahun" is implemented as a 12-month validity with manual renewal, not recurring billing; and a single price means a single tier, so Basic and Premium disappear rather than one of them being priced.

Follow-on effects: `addons` ships with no active rows, checkout stops being a comparison page, and the watermark narrows to previews only (`OQ-13`).

### ~~OQ-08 — Domain name~~ — ANSWERED 2026-09-09

**Answer**: `invitation.vizunicum.my.id`, with invitations published **path-based** at `/{slug}` rather than on wildcard subdomains, because programmatic DNS is not yet in place. Per-invitation subdomains arrive later, via a Cloudflare API token creating records against a tunnel. Recorded as ADR-024.

Three fixed hostnames, no wildcards: `invitation.vizunicum.my.id` for public invitations, `app.vizunicum.my.id` for the application and API, `admin.vizunicum.my.id` for the admin panel from Phase 5. The public surface is kept on its own origin deliberately — guest-submitted content renders there, and sharing an origin with the authenticated app would give a stored XSS a path it does not currently have.

This answer creates one new risk, **R15** in `docs/PLAN/18`: with invitations at the root of their host, an unreserved application route could shadow a published invitation. Closed by construction — that host serves nothing but invitations, and CI fails on a route that is not in `slug_blocklist`.

### ~~OQ-10 — Encryption at rest for bank account numbers~~ — ANSWERED 2026-09-09

**Answer**: **no column-level encryption.** Storage-level encryption for the whole database, plus integrity controls on the field. Recorded as ADR-025.

The project owner supplied the fact that reframed the question: the account number is entered by the couple **to be published on their own invitation**, so a guest who cannot attend can send a gift directly to their bank. The platform never transacts with it. `docs/SECURITY/00` had classified it beside password hashes and tokens, which invited the wrong instinct.

Once that is clear, encryption protects only the subset that is not already public — drafts and gift-disabled invitations — inside a database that holds names, addresses, coordinates and full guest lists in plaintext beside it. Encrypting the whole store is the proportionate control.

**The reframing surfaced a risk that was not in the register.** For a number published in order to receive money, tampering beats disclosure: an attacker who swaps it on a live invitation collects every guest's gift, and the couple learns about it after the wedding from relatives asking why the money never arrived. Now **R16**, mitigated by object-level authorization, an audit trail on bank account writes, and a non-optional email to the owner when gift details change on a published invitation.

### ~~OQ-07 — Language of `TASKS/` and `MEMORY/`~~ — ANSWERED by default

Written in English to match `docs/` and ADR-001. If Indonesian is preferred for these two folders, say so and they can be translated; the structure is unaffected.

---

## Specification Gaps — All Resolved

All 17 gaps found while writing the plan were resolved on 2026-09-09, and `docs/` was amended in each case per the deviation protocol. The table is kept as the record of what changed and why.

| ID | Gap | Resolution | ADR | Documents amended |
|---|---|---|---|---|
| PG-01 | `docs/API/00` documented **both** 403 and 404 for "exists but is not yours", contradicting `SECURITY/04`, `05`, `TESTING/04` and `CLAUDE.md` | **404 always.** 403 is reserved for wrong role or unverified email, where no resource identity is revealed | ADR-018 | `API/00`, `API/05`, `SECURITY/01`, `SECURITY/11` |
| PG-02 | `PLAN/08` models `slug`/`expiry_date` in Settings; `DATABASE/04` stores them on `invitations` | Physical schema unchanged — they are lifecycle fields on the hottest query. `PLAN/08` gains an explicit domain-to-table mapping | ADR-022 | `PLAN/08` |
| PG-03 | `FRONTEND/05` polls `GET /media/:id`, which the contract never defined | Endpoint added, ownership-scoped | ADR-021 | `API/05` |
| PG-04 | Share-preview tokens had no table and no consuming endpoint | `invitation_preview_tokens` added (hashed, expiring, revocable) plus `GET /public/preview/:token` | ADR-020, ADR-021 | `DATABASE/04`, `API/04`, `API/08` |
| PG-05 | `custom_domain` addon purchasable for a Phase 7 capability | Seeded `is_active = false` until `P7-01` ships | ADR-022 | `PLAN/09`, `DATABASE/07` |
| PG-06 | No table for email verification and password reset tokens | `user_tokens` added, hashed and single-use | ADR-020 | `DATABASE/02` |
| PG-07 | Nothing said who transitions the invitation to `pending_payment` | The order service, inside the order-creation transaction. Renewal orders perform no transition | ADR-022 | `API/06` |
| PG-08 | Demo data for template preview had no home | A seeded invitation owned by a system account, rendered through the production renderer | ADR-022 | `PLAN/07` |
| PG-09 | The public renderer could not know whether to draw a watermark | `display.watermark` added to the public response, derived server-side from the paid package | ADR-021 | `API/08` |
| PG-10 | No owner-side RSVP endpoints, despite `PLAN/04` § F10 and `UI-UX/10` specifying the screen | List, summary, CSV export and delete added, with formula-injection escaping on the export | ADR-021 | `API/04` |
| PG-11 | No owner-side guestbook moderation endpoints | List, approve/reject and delete added, distinct from the admin queue | ADR-021 | `API/04`, `API/09` |
| PG-12 | Page views had nowhere to be stored | `invitation_view_counts` at daily grain, written only by the flush job | ADR-020 | `DATABASE/11` (new), `PLAN/14` |
| PG-13 | No tables for the mandatory admin 2FA | `user_mfa_factors` and `user_recovery_codes` added; TOTP secret encrypted at the application layer | ADR-020 | `DATABASE/02` |
| PG-14 | Refund sent the invitation to `draft` per `PLAN/02` and to `paid` per `BACKEND/05` — the difference being whether a refunded customer keeps the product | **`draft`.** A refund reverses the entitlement, not only the payment | ADR-019 | `BACKEND/05`, `BACKEND/09`, `PLAN/02`, `PLAN/06` |
| PG-15 | The slug blocklist had no storage despite needing to be admin-editable without a deploy | `slug_blocklist` added, with `exact` versus `substring` match types | ADR-020 | `DATABASE/12` (new), `SECURITY/10` |
| PG-16 | BR-3.2 promises an explicit template version upgrade with no endpoint to perform it | `POST /invitations/:id/upgrade-template-version`, separate from `change-template` because the two carry different warnings | ADR-021 | `API/04` |

> **PG-16 has no owning task card.** `P1-15` built `change-template` and deliberately did not build `upgrade-template-version` beside it, even though the mechanism is nearly identical: they are different user intentions carrying different warnings (`docs/API/04` line 16), and folding one into the other would hide the planning gap rather than close it. `P1-10`'s card says it "belongs with the template tasks in Phase 2", but no Phase 2 card lists it — `P2-01` is the catalogue API and the closest fit. **Raised, not decided**: BR-3.2 is a promise to users that nothing currently keeps.
| PG-18 | `P1-21`'s DoD requires slug availability to be checked **before submission**, and no endpoint existed to check it with — `docs/API/04` specified creation and settings, both of which discover a collision by failing | `GET /api/v1/invitations/slug-available`, advisory, authenticated and rate limited; the creation call stays authoritative | ADR-057 | `API/04` |
| PG-19 | The editor cannot reach the definition of the template version its invitation is locked to. `docs/API/04`'s detail response carries `template_id` and `template_version_id` as bare uuids; `docs/API/03` offers `GET /templates/:slug` (the **newest** published version, which BR-3.1 says is the wrong one for an existing invitation) and `GET /templates/:slug/versions/:version`, which needs a slug and a semver the client does not have. Without a resolution the live preview and the schema-driven properties panel have no section list to work from | The detail response gains `template: { slug, name }` and `template_version: { id, version }` — the two identifiers a client needs to call the documented catalogue endpoint. Not the whole definition: that would put a large JSON blob on every invitation read and duplicate `P2-01`'s cache | ADR-060 | `API/04` |
| PG-17 | `ARCHITECTURE/04` listed `invitation_locations`, `invitation_sections` and `template_sections`, none of which exist | Summary corrected to match `DATABASE/00`, with a note on where those concepts actually live | ADR-022 | `ARCHITECTURE/04` |

Two of these were genuine contradictions rather than omissions — `PG-01` and `PG-14` — and both would have become bugs decided endpoint-by-endpoint by whoever wrote each one first.

Resolving them also added two entries to `docs/PLAN/18-RISK-REGISTER.md` (R13, R14) arising from the hosting decision, and grew `docs/DATABASE/` from 11 files to 13.

---

## Deferred

Each of these is deliberately out of scope. They are recorded so the decision is visible rather than repeatedly re-argued — `docs/PLAN/18` R11 names editor scope creep as a high-likelihood project risk.

| ID | Item | Source | Where it goes |
|---|---|---|---|
| DF-01 | Dark mode for the application | `docs/UI-UX/08` § Dark Mode | Tokens are structured so it can be added later without refactoring |
| DF-02 | Multi-level undo/redo in the editor | `docs/PLAN/04` § F3 (optional for MVP) | Post-launch, if usability testing asks for it |
| DF-03 | In-editor crop and image adjustment | `docs/PLAN/04` § F4 (optional) | MVP ships an aspect-ratio guide only |
| DF-04 | Voucher codes at checkout | `docs/PLAN/04` § F7 (optional) | Needs a pricing decision first (`OQ-05`) |
| DF-05 | Installment payments, multi-currency | `docs/PLAN/00` § Out of Scope | Not planned |
| DF-06 | Native mobile app | `docs/PLAN/00` § Out of Scope | Not planned |
| DF-07 | AI-generated content or photos | `docs/PLAN/00` § Out of Scope | Not planned |
| DF-08 | White-label for organizers, integrated live streaming, gift tracking through the gateway | `docs/PLAN/00` § Future Scope | Revisit after the organizer persona is validated (`P7-07`) |
| DF-09 | Background music and video uploads | `docs/PLAN/11` § Media Types (Phase 2) | The music **section** may ship with an externally hosted track; user audio upload does not |
| ~~DF-11~~ | A desktop-viewport Playwright check of the editor's three-column layout | `P1-22`, reassigned by `P1-25`, **closed by `P2-05`** | **Done, and it found a real bug**: the layout never worked, because Tailwind v4's preflight gives `[hidden]` `display:none!important` and `md:block` cannot override it. Discharged on the workbench rather than at `/editor/:id`, because DF-11's question is a CSS one about the shell. Originally: jsdom evaluates no media queries, so every editor component test asserts the **mobile** arrangement. A browser check needs the editor reached with a session — and the wizard renders `templates={[]}` until the catalogue API exists, so no user can create an invitation and no editor route can be opened. Moves to `P2-05`, which is the next card that touches the editor |
| DF-10 | GitHub Actions CI pipeline | `docs/DEVOPS/01-CI-CD.md`, `P0-17` | Deferred at the owner's request (ADR-028). The `:id` gate moved to `.githooks/pre-push`; full local `scripts/verify.sh` now invokes integration, API coverage, all-dependency audit and checked-in Semgrep rules (ADR-108). Hosted automation and reviewer enforcement remain absent; executing a local command does not waive failed checks. |
| DF-12 | A "Most Popular" sort for the template catalogue | `docs/UI-UX/11` § Catalog Page ("based on usage count, **if data is available**") | Not available: the catalogue API is anonymous and has no usage count, and a count is a query over tenant invitations that must exclude the system account's demos. `P2-11` ships Newest only and says so on the page (ADR-065). Worth revisiting once there are enough templates for order to matter — likely with `P5`'s admin analytics, which will need the same count |
# 2026-11-25 — Phase 5 integration follow-ups

## 2026-11-26 latest parallel gate remediation

### Parallel final review and regression follow-up

- **Development dependency finding count superseded**: the current inherited manifest/lock graph audits zero for all dependencies and production. Frozen installation is a no-op; Node 24 exact-consumer compatibility checks pass for already present scoped overrides. ADR-109 records compatibility boundaries. No new package update or advisory waiver was needed in this continuation. The older 43-finding result below remains historical evidence.
- **Blocklist cache race corrected**: independent review found an A→B→A fingerprint/list snapshot mismatch that could cache an intermediate list under a restored version. The deterministic regression fails old source and passes the correction. Cache misses now derive a canonical SHA-256 key from the exact rows fetched; SQL/JavaScript compatibility has an added real-database test in the final combined run. See [cache correction](../MEMORY/records/2026-11-26-P5-13-blocklist-cache-race.md).
- **Coordinate typing regression corrected**: manual `-6.2088` input could become `-6.288`; string drafts preserve decimal zeros while actual external coordinates/reset synchronize. The complete corrected web-app suite passes 410 tests. See [map regression](../MEMORY/records/2026-11-26-P5-14-map-picker-regression.md).
- **Nonblocking archived-support scope limitation**: the deliberately audited repository detail lookup includes soft-deleted invitations, while completeness uses an owner lookup that excludes them and returns 404. Current P5-10 list/contract does not promise archive support. Decide an explicit deleted/completeness-unavailable representation before adding archive support; do not weaken ordinary ownership/deletion filters. Finding is source-derived, not claimed as an executed archive test. [Review](../MEMORY/records/2026-11-26-P5-10-P5-11-final-review.md).
- **Nonblocking notification ownership follow-up**: `EmailWebhookService` remains defined but unreferenced by the mounted application. New unit tests cover its actual behavior; they do not wire it up or establish provider-signature verification. Review intended ownership separately; do not remove/exclude/wire it merely to improve coverage.
- **Reproducible local storage distribution follow-up**: pinned MinIO container routes were unavailable and the official download endpoint returned an archive/410 notice. The same official release's GitHub binary remains checksum-verifiable and all nine real-storage tests pass against it. This does not certify the configured Docker image or authorize changing the S3 backend. Evaluate an approved reproducible distribution/maintenance path before relying on clean-checkout local setup. [Provenance and evidence](../MEMORY/records/2026-11-26-P5-14-storage-runtime-verification.md).
- **Current final acceptance state**: all non-API units, worker/storage integration, rebuilt Chromium acceptance, final build/types/lint/format/static/SAST/SSR and Helm checks pass. A full API run passed 2,275 tests but failed one provider-boundary guard because a new service-test fixture named the adapter provider. The fixture now uses a generic test provider, the unchanged guard and service test both pass (30 cases), and the follow-up full SQL/coverage attempt was interrupted before a final report. Thresholds/included services remain unchanged. No Phase 6 task or production deployment has begun; final board/summary will use the next complete result.

### Subsequent continuation — effective local gates

- Root and thirteen workspace lint commands now run Oxlint correctness rules. Full local `verify` invokes workspace integration, existing API coverage thresholds, all-dependency auditing and checked-in Semgrep rules; fast mode explicitly omits those checks. ADR-108 explains the TypeScript 7 tooling choice. Hosted P0-17 automation and reviewer enforcement remain deferred.
- **Dependency audit recheck**: the former 43-development-advisory blocker is currently clear: `pnpm audit --audit-level=low` reported no known vulnerabilities on 2026-11-26. No ignore or risk waiver was added. Rerun as part of final `scripts/verify.sh`; the earlier advisory counts remain historical evidence in the linked record.
- **Measured coverage gate — RESOLVED 2026-12-16**: the full combined run now passes at branches 88.36% ([close-out](../MEMORY/records/2026-12-16-P5-14-closeout-verify.md)). Historical note follows: the last complete Node 24 combined run passed 2,174 tests (including all 59 SQL files / 1,170 tests) but exited 1 on branches 69.82% against the existing 75% threshold; lines 82.73%, statements 81.72% and functions 89.67% passed. Parallel focused suites now pass orders/users (24 tests; both services 100%), moderation/templates (41 tests; 97.43%/97.61% branches), and MFA/notification (49 tests). A new combined run was stopped after about 20 minutes before its report, so no aggregate improvement is claimed. Rerun the full gate and follow the actual uncovered-branch report. `EmailWebhookService` is defined but unreferenced by application wiring; review ownership on functional grounds rather than removing or excluding it for coverage.
- Current Node 24 type/build, combined SQL/coverage and static-security evidence is recorded in [effective local gates](../MEMORY/records/2026-11-26-P5-14-effective-local-gates.md) and its linked lane records. P5-10–13 remain REVIEW and P5-14 WIP until all final requirements pass; no Phase 6 work or completed-phase summary.

### Prior continuation (historical)

- Closed measured gates: 32 production dependency advisories reduced to zero; global formatting passes after 95 mechanical file corrections and dependency-config formatting. Workspace build/types, full API 1,004 tests, full admin 84 tests, other workspace test tasks, public SSR 37 cases and all 17 static check scripts passed. ADR-107 records same-major dependency maintenance.
- Chromium acceptance now passes on Node 24.22.3 using the existing repository Playwright runner: admin moderation reaches the public guestbook, and a browser-authored/published template can immediately back a new user's API-created invitation. Screenshots of moderation, publication and the approved public message were inspected; the sidebar compression defect is fixed and checked for stable width/no page overflow. The unavailable in-app browser connector remains an environment limitation, not a reason to call these executed E2E flows untested.
- The disposable SQL harness now applies compose-equivalent default application grants before migrations; migration restrictions remain enforced. External roles are never modified. Full SQL acceptance is being verified separately; see the indexed continuation record for its final outcome.
- Still open before closing Phase 5: P5-10–13 final reviews, effective lint/SAST and coverage gates, full supported-runtime release verification beyond the executed Node 24 suites, and a phase summary only after all requirements pass. P0-17 stays deferred; no gate is waived. No Phase 6 feature was started.

## Earlier 2026-11-26 evidence (superseded where corrected above)

- Workspace types/build and public SSR (37 tests) passed; lint commands still only echo placeholders. Global Prettier check failed on 100 files, including historical files outside this change. Do not treat the lint command exit code or focused formatting as global compliance.
- Full API unit suite passed 56 files / 1,004 tests; final full admin suite passed 15 files / 82 tests. Other workspace Turbo tests passed with some cache hits. This supersedes the older full-suite failure note as current unit evidence; remaining unexecuted integration/security gates stay open.
- Nine serialized real PostgreSQL/Redis auth/admin suites passed 82 tests. Final moderation concurrency/count suites passed 4 tests: locked before-state chain, single delete audit, complete actor count/resource tuple reconciliation, and invalid-write no-audit behavior. This service integration evidence does not establish rendered browser acceptance.
- Browser bootstrap still fails before connection with missing `sandboxPolicy` metadata. P5-14 browser template/moderation acceptance and phase summary remain required. Host verification ran Node 26.10.0; repeat release checks on supported Node 24.
- Concurrent moderation race discovered and corrected: snapshot read now holds guestbook row lock within mutation/audit transaction. Named tests in `admin-moderation-audit.itest.ts` cover concurrent decisions and concurrent deletion. No concurrency guarantee is claimed for other admin services.

- **P5-14 security gate — admin MFA session provenance**: P5-10 review found that standard API access tokens carry role/email verification but no session-level MFA proof. Challenge/setup tickets have a separate audience and are rejected, but a confirmed factor alone cannot establish that every Google/refresh issuance path passed MFA. Trace and test all admin token issuance/rotation paths before Phase 5 acceptance; do not certify a factor-existence guard as a solution. Existing P5-02 completion claims do not supply this proof. No new MFA guard was added by P5-10–P5-13; these changes are REVIEW and not a deployment sign-off.
- **P5-14 / P0-17 regression gates**: full API suite exposed a pre-existing provider-name boundary failure in `payment-gateway-fake.spec.ts` (`admin-orders.service.ts` embeds a provider name); `check-price-literals.mjs` flags pre-existing mock prices in `admin/src/pages/OrdersPage.tsx`. Record these as unresolved rather than altering payment behavior during operational admin work. Broader suite execution on this Windows host needs bounded workers; parallel default worker startup/timeouts are environment failures, not passing evidence.
- **Integration harness bootstrap**: corrected in the P5-14 continuation: newly created disposable containers create `wedding_app` before migrations. External database roles are unchanged. Fresh-container verification remains required; never connect fixture cleanup to another project's database.
- **Admin visual acceptance**: browser automation could not initialize (`node_repl` sandbox metadata lacked `sandboxPolicy`); new pages have component/routing coverage but no rendered desktop/mobile screenshot verification. Required before closing P5-14.
