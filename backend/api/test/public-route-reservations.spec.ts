import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
// @ts-expect-error JavaScript gate intentionally has no declaration file.
import { unreservedPublicRoutes } from "../../../scripts/check-public-route-reservations.mjs";

describe("P5-13 public route reservation gate", () => {
  it("rejects a newly introduced route until exact seeded reservation exists", () => {
    const root = mkdtempSync(join(tmpdir(), "wi-route-gate-"));
    try {
      for (const route of [
        "preview/[token]",
        "public/i/[slug]",
        "[slug]",
        "(group)/pricing",
        "@modal/(group)/support",
      ]) {
        mkdirSync(join(root, route), { recursive: true });
        writeFileSync(join(root, route, "page.tsx"), "");
      }
      const seeds = [
        { term: "preview", match_type: "exact" },
        { term: "public", match_type: "exact" },
        { term: "pricing", match_type: "substring" },
      ];
      expect(unreservedPublicRoutes(root, seeds)).toEqual([
        "pricing",
        "support",
      ]);
      expect(
        unreservedPublicRoutes(root, [
          ...seeds,
          { term: "pricing", match_type: "exact" },
          { term: "support", match_type: "exact" },
        ]),
      ).toEqual([]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("fails the pull request check for an unreserved public route handler", () => {
    const workflow = readFileSync("../../.github/workflows/pr.yml", "utf8");
    const script = "scripts/check-public-route-reservations.mjs";
    const root = mkdtempSync(join(tmpdir(), "wi-route-ci-"));
    try {
      const route = join(root, "frontend/public-invite/src/app/wedding");
      const data = join(root, "backend/api/src/infra/db/seed-data");
      mkdirSync(route, { recursive: true });
      mkdirSync(data, { recursive: true });
      writeFileSync(join(route, "route.ts"), "");
      const check = (match_type: string) => {
        writeFileSync(
          join(data, "slug-blocklist.json"),
          JSON.stringify([{ term: "wedding", match_type }]),
        );
        return spawnSync(process.execPath, [resolve("../..", script)], {
          cwd: root,
          encoding: "utf8",
        });
      };
      const rejected = check("substring");
      expect(rejected.status).toBe(1);
      expect(rejected.stderr).toContain(
        "Unreserved public-host routes: wedding",
      );
      expect(check("exact").status).toBe(0);
      expect(workflow.split(/\r?\n/).map((line) => line.trim())).toContain(
        `run: node ${script}`,
      );
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
