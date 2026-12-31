import { describe, expect, it } from "vitest";

import { clientKey, consume } from "~/server/rate-limit";

const limit = { name: "test", max: 3, windowMs: 1000 };

describe("consume", () => {
  it("allows up to the maximum inside a window", () => {
    const results = [1, 2, 3, 4].map(() => consume("a", limit, 100));
    expect(results).toEqual([true, true, true, false]);
  });

  it("resets after the window passes", () => {
    for (let i = 0; i < 4; i += 1) consume("b", limit, 100);
    expect(consume("b", limit, 1200)).toBe(true);
  });

  it("tracks keys independently", () => {
    for (let i = 0; i < 4; i += 1) consume("c", limit, 100);
    expect(consume("d", limit, 100)).toBe(true);
  });
});

describe("clientKey", () => {
  it("prefers the user id", () => {
    expect(clientKey(new Headers(), "u1")).toBe("u:u1");
  });

  it("falls back to the first forwarded address", () => {
    const headers = new Headers({ "x-forwarded-for": "1.2.3.4, 5.6.7.8" });
    expect(clientKey(headers)).toBe("ip:1.2.3.4");
  });
});
