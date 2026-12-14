import { describe, expect, it } from "vitest";

import {
  containsPattern,
  escapeLike,
} from "../src/shared/db/escape-like";

describe("escapeLike / containsPattern (admin and catalog search)", () => {
  it("escapes the LIKE wildcards and the escape character itself", () => {
    expect(escapeLike("100%")).toBe("100\\%");
    expect(escapeLike("a_b")).toBe("a\\_b");
    expect(escapeLike("back\\slash")).toBe("back\\\\slash");
  });

  it("leaves ordinary slugs, names and emails untouched", () => {
    expect(escapeLike("budi-ani-2026")).toBe("budi-ani-2026");
    expect(escapeLike("budi@example.com")).toBe("budi@example.com");
  });

  it("wraps the escaped term for a contains match", () => {
    expect(containsPattern("_")).toBe("%\\_%");
    expect(containsPattern("ani")).toBe("%ani%");
  });
});
