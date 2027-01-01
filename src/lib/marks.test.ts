import { describe, expect, it } from "vitest";

import { askLine, firstName } from "~/lib/marks";

describe("askLine", () => {
  it("reads as the rest of a sentence", () => {
    expect(askLine({ kind: "need", category: "ride" })).toBe("needs a ride");
    expect(askLine({ kind: "offer", category: "tutoring" })).toBe(
      "offers tutoring",
    );
  });

  it("treats an unknown category as a hand", () => {
    expect(askLine({ kind: "need", category: "juggling" })).toBe(
      "needs a hand",
    );
  });
});

describe("firstName", () => {
  it("falls back when there is no name", () => {
    expect(firstName(null)).toBe("Someone");
    expect(firstName("Maya Chen")).toBe("Maya");
  });
});
