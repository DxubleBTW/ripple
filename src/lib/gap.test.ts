import { describe, expect, it } from "vitest";

import {
  computeGap,
  isGapSoon,
  projectGapAfterHelping,
  CREDIT_VALUE_USD,
} from "~/lib/gap";

const day = (iso: string) => new Date(`${iso}T00:00:00Z`);
const localNoon = (y: number, m: number, d: number) =>
  new Date(y, m - 1, d, 12, 0, 0);

const base = { billAmount: 1000, weeklyLiving: 200, savings: 1200 };

describe("computeGap", () => {
  it("counts whole weeks from today to disbursement", () => {
    const gap = computeGap(
      { ...base, disbursementDate: day("2027-02-12") },
      localNoon(2027, 1, 29),
    );
    expect(gap.daysUntilAid).toBe(14);
    expect(gap.totalWeeks).toBe(2);
  });

  it("rounds a partial week up", () => {
    const gap = computeGap(
      { ...base, disbursementDate: day("2027-02-13") },
      localNoon(2027, 1, 29),
    );
    expect(gap.totalWeeks).toBe(3);
  });

  it("is not thrown off by daylight saving changes", () => {
    const spring = computeGap(
      { ...base, disbursementDate: day("2027-03-28") },
      localNoon(2027, 3, 7),
    );
    const fall = computeGap(
      { ...base, disbursementDate: day("2027-11-14") },
      localNoon(2027, 10, 31),
    );
    expect(spring.totalWeeks).toBe(3);
    expect(fall.totalWeeks).toBe(2);
  });

  it("reports the lowest balance as the gap", () => {
    const gap = computeGap(
      { ...base, disbursementDate: day("2027-02-26") },
      localNoon(2027, 1, 29),
    );
    expect(gap.weeks.map((w) => w.balance)).toEqual([0, -200, -400, -600]);
    expect(gap.amount).toBe(600);
    expect(gap.gapWeeks).toBe(3);
  });

  it("dates the first gap at the end of the first short week", () => {
    const gap = computeGap(
      { ...base, disbursementDate: day("2027-02-26") },
      localNoon(2027, 1, 29),
    );
    expect(gap.firstGapDate?.toISOString().slice(0, 10)).toBe("2027-02-12");
  });

  it("caps the last week at the disbursement date", () => {
    const gap = computeGap(
      { ...base, disbursementDate: day("2027-02-03") },
      localNoon(2027, 1, 29),
    );
    expect(gap.weeks[0]?.endsOn.toISOString().slice(0, 10)).toBe("2027-02-03");
  });

  it("returns no gap when savings cover everything", () => {
    const gap = computeGap(
      { ...base, savings: 99_999, disbursementDate: day("2027-02-26") },
      localNoon(2027, 1, 29),
    );
    expect(gap.amount).toBe(0);
    expect(gap.firstGapDate).toBeNull();
  });

  it("returns an empty result when aid lands today or earlier", () => {
    const gap = computeGap(
      { ...base, disbursementDate: day("2027-01-29") },
      localNoon(2027, 1, 29),
    );
    expect(gap.totalWeeks).toBe(0);
    expect(gap.amount).toBe(0);
  });
});

describe("isGapSoon", () => {
  const today = localNoon(2027, 1, 1);

  it("is true when the gap opens inside 30 days", () => {
    const gap = computeGap(
      { ...base, disbursementDate: day("2027-03-15") },
      today,
    );
    expect(isGapSoon(gap, today)).toBe(true);
  });

  it("is false when the gap opens later than 30 days", () => {
    const gap = computeGap(
      {
        billAmount: 0,
        weeklyLiving: 100,
        savings: 1000,
        disbursementDate: day("2027-06-30"),
      },
      today,
    );
    expect(isGapSoon(gap, today)).toBe(false);
  });

  it("is false without a gap", () => {
    const gap = computeGap(
      { ...base, savings: 99_999, disbursementDate: day("2027-03-15") },
      today,
    );
    expect(isGapSoon(gap, today)).toBe(false);
  });
});

describe("projectGapAfterHelping", () => {
  const gap = computeGap(
    { ...base, disbursementDate: day("2027-02-26") },
    localNoon(2027, 1, 29),
  );

  it("subtracts the dollar value of earned credits", () => {
    const result = projectGapAfterHelping(gap, 20);
    expect(result.offset).toBe(20 * CREDIT_VALUE_USD);
    expect(result.remaining).toBe(400);
    expect(result.closed).toBe(false);
  });

  it("never goes below zero", () => {
    const result = projectGapAfterHelping(gap, 500);
    expect(result.remaining).toBe(0);
    expect(result.closed).toBe(true);
  });
});
