import { describe, expect, it } from "vitest";
import { execFile } from "node:child_process";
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

  // Two real `node` processes, because the claim is about the CLI's exit status in CI.
  // Process start-up, not the check, dominates the time, and under the full parallel
  // workspace run it exceeded the unit default of 5s. Run both at once and give the
  // test the same budget as the suites that do real process or database I/O.
  it("fails the pull request check for an unreserved public route handler", async () => {
    const workflow = readFileSync("../../.github/workflows/pr.yml", "utf8");
    const script = "scripts/check-public-route-reservations.mjs";
    const roots: string[] = [];
    const check = (match_type: string) => {
      const root = mkdtempSync(join(tmpdir(), "wi-route-ci-"));
      roots.push(root);
      const route = join(root, "frontend/public-invite/src/app/wedding");
      const data = join(root, "backend/api/src/infra/db/seed-data");
      mkdirSync(route, { recursive: true });
      mkdirSync(data, { recursive: true });
      writeFileSync(join(route, "route.ts"), "");
      writeFileSync(
        join(data, "slug-blocklist.json"),
        JSON.stringify([{ term: "wedding", match_type }]),
      );
      return new Promise<{ status: number | null; stderr: string }>(
        (done, fail) => {
          execFile(
            process.execPath,
            [resolve("../..", script)],
            { cwd: root, encoding: "utf8" },
            (error, _stdout, stderr) => {
              if (error && typeof error.code !== "number") fail(error);
              else done({ status: error ? Number(error.code) : 0, stderr });
            },
          );
        },
      );
    };
    try {
      const [rejected, accepted] = await Promise.all([
        check("substring"),
        check("exact"),
      ]);
      expect(rejected.status).toBe(1);
      expect(rejected.stderr).toContain(
        "Unreserved public-host routes: wedding",
      );
      expect(accepted.status).toBe(0);
      expect(workflow.split(/\r?\n/).map((line) => line.trim())).toContain(
        `run: node ${script}`,
      );
    } finally {
      for (const root of roots) rmSync(root, { recursive: true, force: true });
    }
  }, 20_000);
});
