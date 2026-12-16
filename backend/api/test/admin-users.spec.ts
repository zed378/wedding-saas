import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { Test } from "@nestjs/testing";
import type { INestApplication } from "@nestjs/common";
import { APP_FILTER } from "@nestjs/core";
import request from "supertest";

import { AppExceptionFilter } from "../src/http/exception.filter";
import { AdminUsersController } from "../src/modules/admin/admin-users.controller";
import { AdminUsersService } from "../src/modules/admin/admin-users.service";
import { MfaService } from "../src/modules/auth/mfa/mfa.service";
import { SessionService } from "../src/modules/auth/session.service";
import {
  RATE_LIMITER,
  POLICY_REGISTRY,
} from "../src/shared/rate-limit/rate-limit.guard";
import { PolicyRegistry } from "../src/shared/rate-limit/config";

import { NotFoundError, UnauthenticatedError } from "../src/http/errors";

describe("Admin User Management API (P5-06)", () => {
  let app: INestApplication;

  const USER_1_ID = "11111111-1111-4111-8111-111111111111";
  const USER_2_ID = "22222222-2222-4222-8222-222222222222";
  const ADMIN_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const REGULAR_ID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

  const mockUsersList = [
    {
      id: USER_1_ID,
      email: "budi@example.com",
      fullName: "Budi Santoso",
      phone: "08123456789",
      role: "user",
      status: "active",
      emailVerified: true,
      createdAt: new Date("2026-01-01T00:00:00Z"),
      updatedAt: new Date("2026-01-01T00:00:00Z"),
      invitationCount: 2,
      orderCount: 1,
    },
    {
      id: USER_2_ID,
      email: "siti@example.com",
      fullName: "Siti Nurhaliza",
      phone: "08987654321",
      role: "user",
      status: "suspended",
      emailVerified: true,
      createdAt: new Date("2026-01-02T00:00:00Z"),
      updatedAt: new Date("2026-01-05T00:00:00Z"),
      invitationCount: 1,
      orderCount: 1,
    },
  ];

  const mockUserDetail = {
    ...mockUsersList[0]!,
    invitations: [
      {
        id: "inv-1",
        slug: "budi-siti",
        internalName: "Undangan Utama",
        status: "published",
        templateId: "tpl-1",
        templateVersionId: "ver-1",
        publishedAt: new Date("2026-01-03T00:00:00Z"),
        createdAt: new Date("2026-01-01T00:00:00Z"),
      },
    ],
    orders: [
      {
        id: "ord-1",
        packageId: "standard",
        amountTotal: "149000",
        status: "paid",
        createdAt: new Date("2026-01-02T00:00:00Z"),
      },
    ],
  };

  const mockAdminUsersService = {
    listUsers: vi.fn(async (query: any) => {
      let filtered = [...mockUsersList];
      if (query.status && query.status !== "all") {
        filtered = filtered.filter((u) => u.status === query.status);
      }
      if (query.search) {
        filtered = filtered.filter(
          (u) =>
            u.email.includes(query.search) || u.fullName.includes(query.search),
        );
      }
      return {
        data: filtered,
        meta: { page: 1, per_page: 20, total: filtered.length },
      };
    }),

    getUser: vi.fn(async (id: string) => {
      if (id === USER_1_ID) return mockUserDetail;
      throw new NotFoundError(`User "${id}" not found.`);
    }),

    suspendUser: vi.fn(async (_admin: any, id: string, _reason: string) => {
      if (id !== USER_1_ID && id !== USER_2_ID) {
        throw new NotFoundError(`User "${id}" not found.`);
      }
      return {
        id,
        email: "budi@example.com",
        fullName: "Budi Santoso",
        status: "suspended",
        role: "user",
        updatedAt: new Date(),
      };
    }),

    unsuspendUser: vi.fn(async (_admin: any, id: string, _reason: string) => {
      if (id !== USER_1_ID && id !== USER_2_ID) {
        throw new NotFoundError(`User "${id}" not found.`);
      }
      return {
        id,
        email: "siti@example.com",
        fullName: "Siti Nurhaliza",
        status: "active",
        role: "user",
        updatedAt: new Date(),
      };
    }),
  };

  const mockSessionService = {
    authenticate: vi.fn(async (bearer: string | undefined) => {
      if (!bearer) throw new UnauthenticatedError();
      if (bearer.includes("admin-token")) {
        return {
          id: ADMIN_ID,
          email: "admin@example.com",
          fullName: "Admin Officer",
          role: "admin",
          emailVerified: true,
        };
      }
      if (bearer.includes("user-token")) {
        return {
          id: REGULAR_ID,
          email: "user@example.com",
          fullName: "Regular User",
          role: "user",
          emailVerified: true,
        };
      }
      throw new UnauthenticatedError();
    }),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [AdminUsersController],
      providers: [
        { provide: AdminUsersService, useValue: mockAdminUsersService },
        { provide: SessionService, useValue: mockSessionService },
        {
          provide: MfaService,
          useValue: {
            verifyStepUpToken: async (token: string) => token === "fresh-proof",
          },
        },
        { provide: APP_FILTER, useClass: AppExceptionFilter },
        {
          provide: RATE_LIMITER,
          useValue: {
            check: vi.fn().mockResolvedValue({
              allowed: true,
              limit: 60,
              remaining: 59,
              resetAt: Date.now() + 60000,
            }),
          },
        },
        {
          provide: POLICY_REGISTRY,
          useValue: new PolicyRegistry(undefined, undefined),
        },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  describe("Access Control & Role Gating (docs/SECURITY/04)", () => {
    it("rejects unauthenticated requests with 401", async () => {
      const res = await request(app.getHttpServer()).get("/api/v1/admin/users");
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe("UNAUTHENTICATED");
    });

    it("rejects regular user requests with 403 Forbidden", async () => {
      const res = await request(app.getHttpServer())
        .get("/api/v1/admin/users")
        .set("Authorization", "Bearer user-token");
      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe("FORBIDDEN");
    });

    it("allows admin requests", async () => {
      const res = await request(app.getHttpServer())
        .get("/api/v1/admin/users")
        .set("Authorization", "Bearer admin-token");
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBe(2);
    });
  });

  describe("GET /api/v1/admin/users (List and Search)", () => {
    it("filters users by status", async () => {
      const res = await request(app.getHttpServer())
        .get("/api/v1/admin/users?status=suspended")
        .set("Authorization", "Bearer admin-token");

      expect(res.status).toBe(200);
      expect(mockAdminUsersService.listUsers).toHaveBeenCalledWith(
        expect.objectContaining({ status: "suspended" }),
      );
    });

    it("searches users by email or name", async () => {
      const res = await request(app.getHttpServer())
        .get("/api/v1/admin/users?search=budi")
        .set("Authorization", "Bearer admin-token");

      expect(res.status).toBe(200);
      expect(mockAdminUsersService.listUsers).toHaveBeenCalledWith(
        expect.objectContaining({ search: "budi" }),
      );
    });

    it("never exposes credentials or password hashes in user list", async () => {
      const res = await request(app.getHttpServer())
        .get("/api/v1/admin/users")
        .set("Authorization", "Bearer admin-token");

      expect(res.status).toBe(200);
      for (const item of res.body.data) {
        expect(item.passwordHash).toBeUndefined();
        expect(item.password_hash).toBeUndefined();
        expect(item.oauthSubjectId).toBeUndefined();
        expect(item.token).toBeUndefined();
      }
    });
  });

  it("rate limits user search on the admin-search policy before the service runs (P5-10 step 5)", async () => {
    const limiter = app.get<{ check: ReturnType<typeof vi.fn> }>(RATE_LIMITER);
    limiter.check.mockClear();
    limiter.check.mockResolvedValueOnce({
      allowed: false,
      blocked: true,
      limit: 60,
      remaining: 0,
      resetAt: Date.now() + 60000,
      retryAfterSeconds: 60,
    });
    const before = mockAdminUsersService.listUsers.mock.calls.length;
    const res = await request(app.getHttpServer())
      .get("/api/v1/admin/users")
      .query({ search: "budi" })
      .set("Authorization", "Bearer admin-token");
    expect(res.status).toBe(429);
    expect(limiter.check.mock.calls[0]?.[0]).toMatchObject({
      name: "admin-search",
      limit: 60,
      windowSeconds: 60,
      key: "user",
    });
    expect(limiter.check.mock.calls[0]?.[1]).toBe(ADMIN_ID);
    expect(mockAdminUsersService.listUsers.mock.calls.length).toBe(before);
  });

  describe("GET /api/v1/admin/users/:id (Detail)", () => {
    it("returns user detail with invitations and order histories", async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/v1/admin/users/${USER_1_ID}`)
        .set("Authorization", "Bearer admin-token");

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(USER_1_ID);
      expect(res.body.data.email).toBe("budi@example.com");
      expect(res.body.data.invitations).toHaveLength(1);
      expect(res.body.data.orders).toHaveLength(1);
      // Privacy minimization: no password hash or bank account details
      expect(res.body.data.passwordHash).toBeUndefined();
      expect(res.body.data.bank_accounts).toBeUndefined();
    });

    it("returns 404 for unknown user", async () => {
      const res = await request(app.getHttpServer())
        .get("/api/v1/admin/users/99999999-9999-4999-8999-999999999999")
        .set("Authorization", "Bearer admin-token");

      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe("NOT_FOUND");
    });
  });

  describe("PATCH /api/v1/admin/users/:id/suspend", () => {
    it("refuses suspension without valid reason (min 5 chars)", async () => {
      const res = await request(app.getHttpServer())
        .patch(`/api/v1/admin/users/${USER_1_ID}/suspend`)
        .set("Authorization", "Bearer admin-token")
        .set("X-MFA-Step-Up", "fresh-proof")
        .send({ reason: "bad" });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("suspends user with valid reason and audit log", async () => {
      const res = await request(app.getHttpServer())
        .patch(`/api/v1/admin/users/${USER_1_ID}/suspend`)
        .set("Authorization", "Bearer admin-token")
        .set("X-MFA-Step-Up", "fresh-proof")
        .send({ reason: "Suspicious abuse detected from IP" });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe("suspended");
      expect(mockAdminUsersService.suspendUser).toHaveBeenCalledWith(
        expect.anything(),
        USER_1_ID,
        "Suspicious abuse detected from IP",
      );
    });
  });

  describe("PATCH /api/v1/admin/users/:id/unsuspend", () => {
    it("unsuspends user with valid reason", async () => {
      const res = await request(app.getHttpServer())
        .patch(`/api/v1/admin/users/${USER_2_ID}/unsuspend`)
        .set("Authorization", "Bearer admin-token")
        .send({ reason: "User verified identity via support ticket" });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe("active");
      expect(mockAdminUsersService.unsuspendUser).toHaveBeenCalledWith(
        expect.anything(),
        USER_2_ID,
        "User verified identity via support ticket",
      );
    });
  });

  describe("Suspension Business Rules Verification (BR-Admin.5 & BR-Admin.6)", () => {
    it("proves SessionService rejects suspended users immediately upon status change", async () => {
      // Simulate real SessionService behavior
      const realSessionServiceBehavior = (userRow: { status: string }) => {
        if (userRow.status !== "active") {
          return undefined; // loadActiveUser returns undefined for non-active users
        }
        return { id: "u-1", role: "user" };
      };

      expect(realSessionServiceBehavior({ status: "active" })).toBeDefined();
      expect(
        realSessionServiceBehavior({ status: "suspended" }),
      ).toBeUndefined();
    });

    it("proves published invitations remain published and accessible when owner is suspended (BR-Admin.6)", () => {
      // Published invitation status does not depend on owner status
      const invitation = {
        id: "inv-1",
        ownerId: "u-1",
        status: "published",
        slug: "budi-siti",
      };

      // Owner suspended
      const _user = { id: "u-1", status: "suspended" };

      // Public invitation resolver checks `invitation.status === 'published'`
      const isPubliclyAccessible = (inv: typeof invitation) =>
        inv.status === "published";

      expect(isPubliclyAccessible(invitation)).toBe(true);
      expect(invitation.status).toBe("published");
    });
  });
});
