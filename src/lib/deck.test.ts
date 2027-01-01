import { describe, expect, it } from "vitest";

import {
  dealOrder,
  decideSwipe,
  stampOpacity,
  swipeThreshold,
  tiltFor,
} from "~/lib/deck";
import { type FeedItem } from "~/lib/feed";

const swipe = (patch: Partial<Parameters<typeof decideSwipe>[0]>) =>
  decideSwipe({
    offset: 0,
    velocity: 0,
    width: 350,
    claimable: true,
    ...patch,
  });

const item = (id: string, patch: Partial<FeedItem> = {}): FeedItem => ({
  id,
  kind: "need",
  title: id,
  description: "",
  category: "tutoring",
  credits: 3,
  createdAt: new Date(2027, 0, 1),
  neededBy: null,
  ownerId: "owner",
  ownerName: "Owner",
  claimedById: null,
  claimedByName: null,
  ...patch,
});

describe("decideSwipe", () => {
  const edge = swipeThreshold(350);

  it("stays put for a small nudge", () => {
    expect(swipe({ offset: edge - 1 })).toBe("stay");
    expect(swipe({ offset: -(edge - 1) })).toBe("stay");
  });

  it("claims to the right and skips to the left past the threshold", () => {
    expect(swipe({ offset: edge })).toBe("claim");
    expect(swipe({ offset: -edge })).toBe("skip");
  });

  it("accepts a short fast flick", () => {
    expect(swipe({ offset: 40, velocity: 900 })).toBe("claim");
    expect(swipe({ offset: -40, velocity: -900 })).toBe("skip");
    expect(swipe({ offset: 10, velocity: 900 })).toBe("stay");
  });

  it("cancels when the card is thrown back", () => {
    expect(swipe({ offset: 200, velocity: -900 })).toBe("stay");
  });

  it("never claims a card that cannot be claimed", () => {
    expect(swipe({ offset: 300, claimable: false })).toBe("stay");
    expect(swipe({ offset: -300, claimable: false })).toBe("skip");
  });
});

describe("card feel", () => {
  it("tilts with the drag up to a limit", () => {
    expect(tiltFor(0)).toBe(0);
    expect(tiltFor(70)).toBe(5);
    expect(tiltFor(-9000)).toBe(-14);
  });

  it("fades each stamp in on its own side only", () => {
    expect(stampOpacity(0, 1, 350)).toBe(0);
    expect(stampOpacity(200, 1, 350)).toBe(1);
    expect(stampOpacity(200, -1, 350)).toBe(0);
    expect(stampOpacity(-200, -1, 350)).toBe(1);
  });

  it("shows a solid stamp only once letting go would count", () => {
    for (const width of [320, 350, 384]) {
      const edge = swipeThreshold(width);
      expect(stampOpacity(edge, 1, width)).toBe(1);
      expect(stampOpacity(edge - 1, 1, width)).toBeLessThan(1);
    }
  });
});

describe("dealOrder", () => {
  it("deals claimable cards first and keeps their order", () => {
    const dealt = dealOrder(
      [
        item("mine", { ownerId: "me" }),
        item("a"),
        item("taken", { claimedById: "x" }),
        item("b"),
      ],
      "me",
    );
    expect(dealt.map((i) => i.id)).toEqual(["a", "b", "mine", "taken"]);
  });
});
