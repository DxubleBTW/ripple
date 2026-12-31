import { describe, expect, it } from "vitest";

import { type FeedItem } from "~/lib/feed";
import {
  beforeGap,
  bubbleSize,
  dayToX,
  gapToX,
  HORIZON_DAYS,
  layoutPond,
} from "~/lib/pond";

const today = new Date(2027, 0, 10, 12);
const due = (days: number) => new Date(Date.UTC(2027, 0, 10 + days));

const item = (id: string, patch: Partial<FeedItem> = {}): FeedItem => ({
  id,
  kind: "need",
  title: id,
  description: "",
  category: "tutoring",
  credits: 4,
  createdAt: new Date(2027, 0, 1),
  neededBy: null,
  ownerId: "owner",
  ownerName: "Owner",
  claimedById: null,
  claimedByName: null,
  ...patch,
});

describe("layoutPond", () => {
  it("places sooner needs further left", () => {
    const nodes = layoutPond(
      [item("a", { neededBy: due(1) }), item("b", { neededBy: due(9) })],
      today,
    );
    expect(nodes[0]!.x).toBeLessThan(nodes[1]!.x);
  });

  it("puts undated needs and offers to the right of dated needs", () => {
    const nodes = layoutPond(
      [
        item("dated", { neededBy: due(HORIZON_DAYS) }),
        item("anytime"),
        item("offer", { kind: "offer" }),
      ],
      today,
    );
    const [dated, anytime, offer] = nodes;
    expect(anytime!.x).toBeGreaterThan(dated!.x);
    expect(offer!.x).toBeGreaterThan(anytime!.x);
  });

  it("gives each category its own lane and keeps nodes inside the pond", () => {
    const nodes = layoutPond(
      [item("t", { category: "tutoring" }), item("o", { category: "other" })],
      today,
    );
    expect(nodes[0]!.y).toBeLessThan(nodes[1]!.y);
    for (const node of nodes) {
      expect(node.x).toBeGreaterThan(0);
      expect(node.x).toBeLessThan(100);
      expect(node.y).toBeGreaterThan(0);
      expect(node.y).toBeLessThan(100);
    }
  });

  it("is deterministic for the same input", () => {
    const items = [item("same", { neededBy: due(3) })];
    expect(layoutPond(items, today)).toEqual(layoutPond(items, today));
  });

  it("grows bubbles with credits up to a cap", () => {
    expect(bubbleSize(2)).toBeLessThan(bubbleSize(8));
    expect(bubbleSize(50)).toBe(bubbleSize(12));
  });
});

describe("gap markers", () => {
  it("maps the gap date onto the day axis", () => {
    expect(gapToX(due(7), today)).toBeCloseTo(dayToX(7));
    expect(gapToX(null, today)).toBeNull();
    expect(gapToX(due(40), today)).toBeNull();
  });

  it("finds the needs that land before the gap opens", () => {
    const pool = [
      item("early", { neededBy: due(2) }),
      item("late", { neededBy: due(10) }),
      item("mine", { neededBy: due(2), ownerId: "me" }),
      item("taken", { neededBy: due(2), claimedById: "x" }),
      item("anytime"),
    ];
    const ids = beforeGap(pool, due(5), "me", today).map((i) => i.id);
    expect(ids).toEqual(["early"]);
  });
});
