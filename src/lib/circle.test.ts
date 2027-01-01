import { describe, expect, it } from "vitest";

import { circleOf } from "~/lib/circle";

const me = { id: "me", name: "Maya Chen" };
const sam = { id: "sam", name: "Sam Okafor" };
const lena = { id: "lena", name: "Lena Brooks" };

describe("circleOf", () => {
  it("finds the other person on both sides, once each", () => {
    const names = circleOf(
      [
        { createdBy: me, fulfilledBy: sam },
        { createdBy: lena, claimedBy: me },
        { createdBy: sam, claimedBy: me },
      ],
      "me",
    );
    expect(names).toEqual(["Sam Okafor", "Lena Brooks"]);
  });

  it("skips posts nobody has answered", () => {
    expect(circleOf([{ createdBy: me, claimedBy: null }], "me")).toEqual([]);
  });
});
