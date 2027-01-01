import { describe, expect, it } from "vitest";

import {
  balanceAtDay,
  buildPile,
  coinUnit,
  firstShortDay,
  MAX_COINS,
  moundSlots,
} from "~/lib/drain";
import { computeGap, dateFromToday } from "~/lib/gap";

const today = new Date(2027, 0, 1, 12);
const plan = {
  billAmount: 900,
  weeklyLiving: 120,
  savings: 1200,
  disbursementDate: new Date(Date.UTC(2027, 1, 3)),
};
const gap = computeGap(plan, today);

describe("balanceAtDay", () => {
  it("starts with everything saved", () => {
    expect(balanceAtDay(plan, gap, 0)).toBe(1200);
  });

  it("agrees with the weekly gap math at the end of every week", () => {
    expect(gap.totalWeeks).toBe(5);
    for (const week of gap.weeks) {
      const day = Math.min((week.index + 1) * 7, gap.daysUntilAid);
      expect(balanceAtDay(plan, gap, day)).toBe(week.balance);
    }
  });

  it("only ever drains and stops at aid day", () => {
    const days = Array.from({ length: gap.daysUntilAid + 1 }, (_, day) =>
      balanceAtDay(plan, gap, day),
    );
    expect(days).toEqual([...days].sort((a, b) => b - a));
    expect(balanceAtDay(plan, gap, 999)).toBe(days.at(-1));
  });

  it("keeps the bill out of the balance until the first week closes", () => {
    for (let day = 1; day < 7; day += 1) {
      expect(balanceAtDay(plan, gap, day)).toBeGreaterThan(1200 - 120);
    }
    expect(balanceAtDay(plan, gap, 7)).toBe(1200 - 900 - 120);
  });

  it("first goes short on the same day the gap math names", () => {
    const tight = { ...plan, savings: 700 };
    const result = computeGap(tight, today);
    const day = firstShortDay(tight, result)!;
    expect(dateFromToday(day, today)).toEqual(result.firstGapDate);
    expect(firstShortDay({ ...plan, savings: 9000 }, gap)).toBeNull();
  });

  it("does not drain when aid has already landed", () => {
    const landed = computeGap({ ...plan, disbursementDate: today }, today);
    expect(balanceAtDay(plan, landed, 5)).toBe(1200);
  });
});

describe("buildPile", () => {
  it("shows savings while the balance is positive", () => {
    expect(buildPile(400, 0, 20)).toEqual({
      saved: 20,
      debt: 0,
      earned: 0,
    });
  });

  it("keeps every missing dollar of cash on show when help is earned", () => {
    expect(buildPile(-400, 8, 20)).toEqual({ saved: 0, debt: 20, earned: 4 });
  });

  it("never lets help worth more than the gap hide the gap", () => {
    expect(buildPile(-40, 8, 20)).toEqual({ saved: 0, debt: 2, earned: 4 });
  });
});

describe("coins", () => {
  it("picks a coin value that keeps the pile countable", () => {
    for (const savings of [0, 700, 12_345, 1_000_000]) {
      const rich = { ...plan, savings };
      const result = computeGap(rich, today);
      const peak = Math.max(savings, result.amount);
      expect(peak / coinUnit(rich, result)).toBeLessThanOrEqual(MAX_COINS);
    }
  });

  it("gives each coin its own fixed place in the mound", () => {
    const slots = moundSlots(MAX_COINS);
    expect(slots).toHaveLength(MAX_COINS);
    expect(new Set(slots.map((s) => `${s.x},${s.y}`)).size).toBe(MAX_COINS);
    expect(moundSlots(10)).toEqual(slots.slice(0, 10));
  });
});
