import { describe, expect, it } from "vitest";

import { keepsakesOf } from "~/lib/keepsakes";

const maya = { id: "maya", name: "Maya Chen" };
const sam = { id: "sam", name: "Sam Okafor" };
const row = {
  title: "Stats textbook",
  category: "textbook",
  credits: 4,
  cancelled: false,
  createdAt: new Date("2026-10-01"),
};

describe("keepsakesOf", () => {
  it("turns help you got into the thing you got", () => {
    const [thing] = keepsakesOf(
      [],
      [{ ...row, id: "a", claimed: true, createdBy: sam, claimedBy: maya }],
      "maya",
    );
    expect(thing).toMatchObject({
      shape: "books",
      line: "Sam helped you",
      credits: -4,
    });
  });

  it("turns help you gave into a parcel", () => {
    const [thing] = keepsakesOf(
      [{ ...row, id: "b", fulfilled: true, createdBy: sam, fulfilledBy: maya }],
      [],
      "maya",
    );
    expect(thing).toMatchObject({
      shape: "parcel",
      line: "You helped Sam",
      credits: 4,
    });
  });

  it("leaves out favors that have not happened", () => {
    const open = { ...row, id: "c", createdBy: maya };
    expect(
      keepsakesOf(
        [{ ...open, fulfilled: false }],
        [{ ...open, claimed: false }],
        "maya",
      ),
    ).toEqual([]);
  });
});
