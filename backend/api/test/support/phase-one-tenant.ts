import type { Pool } from "pg";

import {
  createTestInvitation,
  createTestTemplateVersion,
  createTestUser,
  type TestInvitation,
  type TestTemplateVersion,
  type TestUser,
} from "./factories";
import { signAccessToken } from "../../src/modules/auth/tokens/access-token.service";
import { seedMasterData } from "./harness";

/**
 * P1-25 — one tenant with **every** Phase 1 resource type on it, twice over, plus a
 * bearer token.
 *
 * `createTwoTenants` gives a user and an empty invitation, which is all a service-level
 * IDOR test needs. The HTTP sweep needs more:
 *
 * **Every sub-resource has to exist.** An endpoint that answers 404 because the child row
 * is not there proves nothing about ownership.
 *
 * **Each user needs a second invitation.** Cross-tenant is not the only way a child id
 * can be the wrong one — a user with two weddings can address the first invitation and
 * the second one's event, and a repository that constrains only the owner would happily
 * edit it. Two users cannot catch that; one user with two invitations can. `P1-19`'s
 * record makes the same point about media: "a photo from the user's *other* wedding is
 * still the wrong photo."
 *
 * The distinctive strings are deliberate. Each is unique to this tenant and is passed to
 * the sweep as a `mustNotContain` marker — a 404 whose body still carries the venue name
 * is a leak with a misleading status code, and only a value search finds it.
 */

/** One invitation and the whole aggregate hanging off it. */
export interface TenantInvitation {
  readonly invitation: TestInvitation;
  readonly eventId: string;
  readonly bankAccountId: string;
  readonly mediaId: string;
  /**
   * A second `ready` photo on the same invitation, attached to nothing.
   *
   * `POST /gallery` refuses a media id that is already in the gallery, so the attach case
   * needs a spare — without one, the owner's own request is refused for a reason that has
   * nothing to do with ownership and the positive control proves nothing.
   */
  readonly spareMediaId: string;
  readonly photoId: string;
  /** `P2-12`. A live share-preview token's id, for the revoke endpoint. */
  readonly previewTokenId: string;
  /** `P4-02`. An RSVP entry id, for RSVP owner management endpoints. */
  readonly rsvpId: string;
  /** `P4-04`. A guestbook entry id, for guestbook owner moderation endpoints. */
  readonly guestbookId: string;
  readonly markers: readonly string[];
}

export interface PhaseOneTenant extends TenantInvitation {
  readonly user: TestUser;
  readonly token: string;
  readonly template: TestTemplateVersion;
  /** A second published template, so `change-template` has somewhere to go. */
  readonly otherTemplate: TestTemplateVersion;
  /** The same user's OTHER wedding. Same owner, different invitation. */
  readonly second: TenantInvitation;
  /**
   * `P3-04`. A `pending` order, on the SECOND invitation: the first must stay free of orders so the
   * `POST /invitations/:id/orders` owner control can create one without a 409.
   */
  readonly orderId: string;
  /**
   * `P3-08`. A PAID order with a verified payment, on the first invitation — a paid order does not block
   * `POST /invitations/:id/orders` (only a pending one does), and the invoice owner control needs one.
   */
  readonly paidOrderId: string;
}

export async function createPhaseOneTenant(
  pool: Pool,
  signingKey: string,
  name: string,
): Promise<PhaseOneTenant> {
  // The orders below are priced from the seeded `standard` package. Callers that connect
  // without `startHarness` would otherwise depend on an earlier suite having seeded it,
  // and fail on a freshly migrated database when they happen to run first.
  await seedMasterData(pool);
  const user = await createTestUser(pool, {
    fullName: name,
    email: `${name.toLowerCase()}-${unique()}@example.test`,
  });

  // Verified, matching the token below. The session reads `email_verified` from the row, not
  // the claim, and from `P3-02` checkout refuses an unverified user — so a tenant whose token
  // said verified while its row did not would be refused as its own owner.
  await pool.query("UPDATE users SET email_verified = true WHERE id = $1", [
    user.id,
  ]);

  const template = await createTestTemplateVersion(pool);
  const otherTemplate = await createTestTemplateVersion(pool);

  const first = await createInvitationWithChildren(pool, user, template, name);
  const second = await createInvitationWithChildren(
    pool,
    user,
    template,
    `${name} Second`,
  );

  const token = await signAccessToken(signingKey, {
    userId: user.id,
    role: "user",
    emailVerified: true,
  });

  const { rows: orders } = await pool.query<{ id: string }>(
    `INSERT INTO orders (invitation_id, user_id, package_id, amount_total, status, expired_at)
     SELECT $1, $2, id, price, 'pending', now() + interval '1 day' FROM packages WHERE id = 'standard'
     RETURNING id`,
    [second.invitation.id, user.id],
  );

  const { rows: paidOrders } = await pool.query<{ id: string }>(
    `INSERT INTO orders (invitation_id, user_id, package_id, amount_total, status, expired_at)
     SELECT $1, $2, id, price, 'paid', now() + interval '1 day' FROM packages WHERE id = 'standard'
     RETURNING id`,
    [first.invitation.id, user.id],
  );
  await pool.query(
    `INSERT INTO payments (order_id, provider, provider_reference_id, amount, status, verified_at)
     SELECT id, 'fake', id::text || '-paid0000', amount_total, 'success', now() FROM orders WHERE id = $1`,
    [paidOrders[0]!.id],
  );

  return {
    user,
    token,
    paidOrderId: paidOrders[0]!.id,
    template,
    otherTemplate,
    second,
    orderId: orders[0]!.id,
    ...first,
  };
}

const unique = (): string =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

async function createInvitationWithChildren(
  pool: Pool,
  user: TestUser,
  template: TestTemplateVersion,
  name: string,
): Promise<TenantInvitation> {
  const invitation = await createTestInvitation(pool, {
    owner: user,
    template,
    internalName: `${name}'s wedding`,
    // `P3-09`: publishable, so the publish owner-control succeeds (a slug is required to publish).
    slug: `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${unique()}`,
  });

  const venue = `${name} Grand Ballroom`;
  const { rows: events } = await pool.query<{ id: string }>(
    `INSERT INTO invitation_events
       (invitation_id, type, title, event_date, start_time, venue_name, address)
     VALUES ($1, 'akad', $2, '2027-06-12', '08:00', $3, $4) RETURNING id`,
    [invitation.id, `${name} Akad`, venue, `Jalan ${name} 1`],
  );

  const accountNumber = `9${Math.floor(Math.random() * 1_000_000_000)}`;
  const { rows: accounts } = await pool.query<{ id: string }>(
    `INSERT INTO invitation_bank_accounts
       (invitation_id, type, provider_name, account_number, account_holder)
     VALUES ($1, 'bank', 'BCA', $2, $3) RETURNING id`,
    [invitation.id, accountNumber, `${name} Account Holder`],
  );

  const media = async (suffix: string): Promise<string> => {
    const { rows } = await pool.query<{ id: string }>(
      `INSERT INTO media (invitation_id, uploaded_by, purpose, status, storage_path)
       VALUES ($1, $2, 'gallery', 'ready', $3) RETURNING id`,
      [invitation.id, user.id, `uploads/${suffix}-${unique()}.jpg`],
    );
    return rows[0]!.id;
  };

  const mediaId = await media("attached");
  const spareMediaId = await media("spare");

  const caption = `${name} caption`;
  const { rows: photos } = await pool.query<{ id: string }>(
    `INSERT INTO invitation_gallery (invitation_id, media_id, caption, display_order)
     VALUES ($1, $2, $3, 0) RETURNING id`,
    [invitation.id, mediaId, caption],
  );

  // `P1-09`'s create service writes both people rows with the invitation, and
  // `CoupleService` is an UPDATE rather than an upsert for a documented reason. A fixture
  // that inserts the invitation straight into the table has to do the same, or the couple
  // endpoint refuses its own owner and the sweep reads it as a finding.
  await pool.query(
    `INSERT INTO invitation_people (invitation_id, role, full_name, nickname)
     VALUES ($1, 'groom', $2, $3), ($1, 'bride', $4, $5)`,
    [invitation.id, `${name} Groom`, name, `${name} Bride`, name],
  );

  await pool.query(
    `INSERT INTO invitation_quote (invitation_id, text, source) VALUES ($1, $2, $3)
     ON CONFLICT (invitation_id) DO UPDATE SET text = EXCLUDED.text`,
    [invitation.id, `${name} quote text`, `${name} source`],
  );

  // `P2-12`. A hash that no token produces; the sweep only needs the row's id.
  const { rows: previewTokens } = await pool.query<{ id: string }>(
    `INSERT INTO invitation_preview_tokens (invitation_id, token_hash, created_by, expires_at)
     VALUES ($1, $2, $3, now() + interval '7 days') RETURNING id`,
    [invitation.id, `fixture-${unique()}`, user.id],
  );

  // `P4-02`. An RSVP entry for the owner management sweep.
  const { rows: rsvps } = await pool.query<{ id: string }>(
    `INSERT INTO invitation_guests (invitation_id, guest_name, attendance_status, guest_count, message)
     VALUES ($1, $2, 'attending', 1, $3) RETURNING id`,
    [invitation.id, `${name} RSVP Guest`, `${name} RSVP message`],
  );

  // `P4-04`. A guestbook entry for the owner moderation sweep.
  const { rows: guestbooks } = await pool.query<{ id: string }>(
    `INSERT INTO invitation_guestbook (invitation_id, guest_name, message, status)
     VALUES ($1, $2, $3, 'pending') RETURNING id`,
    [invitation.id, `${name} Guestbook Guest`, `${name} Guestbook message`],
  );

  return {
    invitation,
    previewTokenId: previewTokens[0]!.id,
    rsvpId: rsvps[0]!.id,
    guestbookId: guestbooks[0]!.id,
    eventId: events[0]!.id,
    bankAccountId: accounts[0]!.id,
    mediaId,
    spareMediaId,
    photoId: photos[0]!.id,
    markers: [
      `${name}'s wedding`,
      venue,
      accountNumber,
      caption,
      `${name} quote text`,
      `${name} RSVP Guest`,
      `${name} Guestbook Guest`,
    ],
  };
}
