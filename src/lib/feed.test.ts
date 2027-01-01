import { describe, expect, it } from "vitest";

import {
  beforeGap,
  daysLeft,
  pickEarners,
  sortItems,
  urgencyLabel,
  type FeedItem,
} from "~/lib/feed";

const today = new Date(2027, 0, 10, 12);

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

const due = (days: number) => new Date(Date.UTC(2027, 0, 10 + days));

describe("daysLeft and urgencyLabel", () => {
  it("counts calendar days from today", () => {
    expect(daysLeft(due(0), today)).toBe(0);
    expect(daysLeft(due(3), today)).toBe(3);
    expect(daysLeft(due(-2), today)).toBe(-2);
    expect(daysLeft(null, today)).toBeNull();
  });

  it("describes urgency in plain words", () => {
    expect(urgencyLabel(null)).toBeNull();
    expect(urgencyLabel(-1)).toBe("Overdue");
    expect(urgencyLabel(0)).toBe("Needed today");
    expect(urgencyLabel(1)).toBe("Needed tomorrow");
    expect(urgencyLabel(4)).toBe("Needed in 4 days");
  });
});

describe("sortItems", () => {
  const items = [
    item("later", { neededBy: due(6), credits: 2 }),
    item("soon", { neededBy: due(1), credits: 5 }),
    item("open", { credits: 9, createdAt: new Date(2027, 0, 5) }),
  ];

  it("puts the nearest deadline first and undated needs last", () => {
    expect(sortItems(items, "urgent", today).map((i) => i.id)).toEqual([
      "soon",
      "later",
      "open",
    ]);
  });

  it("sorts by credits", () => {
    expect(sortItems(items, "credits", today).map((i) => i.id)).toEqual([
      "open",
      "soon",
      "later",
    ]);
  });

  it("sorts newest first", () => {
    expect(sortItems(items, "newest", today)[0]?.id).toBe("open");
  });

  it("does not mutate its input", () => {
    const before = items.map((i) => i.id);
    sortItems(items, "credits", today);
    expect(items.map((i) => i.id)).toEqual(before);
  });
});

describe("beforeGap", () => {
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
    expect(beforeGap(pool, null, "me", today)).toEqual([]);
  });
});

describe("pickEarners", () => {
  const gapDate = due(10);
  const pool = [
    item("mine", { ownerId: "me", neededBy: due(1) }),
    item("taken", { claimedById: "someone", neededBy: due(1) }),
    item("offer", { kind: "offer", neededBy: due(1) }),
    item("late", { neededBy: due(30), credits: 20 }),
    item("fits-low", { neededBy: due(4), credits: 2 }),
    item("fits-soon", { neededBy: due(2), credits: 3 }),
  ];

  it("excludes own, claimed and offer posts", () => {
    const ids = pickEarners(pool, "me", gapDate, 10, today).map((i) => i.id);
    expect(ids).not.toContain("mine");
    expect(ids).not.toContain("taken");
    expect(ids).not.toContain("offer");
  });

  it("prefers needs that land before the gap, soonest first", () => {
    const ids = pickEarners(pool, "me", gapDate, 3, today).map((i) => i.id);
    expect(ids).toEqual(["fits-soon", "fits-low", "late"]);
  });
});
