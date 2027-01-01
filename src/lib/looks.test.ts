import { describe, expect, it } from "vitest";

import { lookOf, seeded } from "~/lib/looks";

describe("lookOf", () => {
  it("gives one person the same look every time", () => {
    expect(lookOf("Ana Ruiz")).toEqual(lookOf("Ana Ruiz"));
  });

  it("copes with a missing name", () => {
    expect(lookOf(null).skin).toMatch(/^#/);
  });

  it("never dresses legs and top the same", () => {
    for (let n = 0; n < 200; n += 1) {
      const look = lookOf(`Student ${n}`);
      expect(look.legs).not.toBe(look.top);
    }
  });
});

describe("seeded", () => {
  it("repeats for the same seed and stays below one", () => {
    const [a, b] = [seeded(42), seeded(42)];
    for (let n = 0; n < 50; n += 1) {
      const value = a();
      expect(value).toBe(b());
      expect(value).toBeLessThan(1);
    }
  });
});
