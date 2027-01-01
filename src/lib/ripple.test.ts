import { describe, expect, it } from "vitest";

import { type FeedItem } from "~/lib/feed";
import {
  aidOfficeNote,
  costOfADollar,
  coverWithFavors,
  rippleOf,
  soonerLabel,
  toLoan,
} from "~/lib/ripple";

const loan = {
  monthlyPayment: 1000,
  totalBorrowed: 40_000,
  repaymentMonths: 50,
};

const offer = (id: string, patch: Partial<FeedItem> = {}): FeedItem => ({
  id,
  kind: "offer",
  title: id,
  description: "",
  category: "other",
  credits: 4,
  cashValue: 40,
  createdAt: new Date(2027, 0, 1),
  neededBy: null,
  ownerId: "someone",
  ownerName: "Someone",
  claimedById: null,
  claimedByName: null,
  ...patch,
});

describe("toLoan", () => {
  it("needs all three figures", () => {
    expect(toLoan(null)).toBeNull();
    expect(toLoan({ ...loan, totalBorrowed: 0 })).toBeNull();
    expect(toLoan({ ...loan, monthlyPayment: null })).toBeNull();
    expect(toLoan(loan)).toEqual(loan);
  });
});

describe("rippleOf", () => {
  it("carries the cost of borrowing through to time saved", () => {
    expect(costOfADollar(loan)).toBeCloseTo(1.25);
    const result = rippleOf(800, loan);
    expect(result.notBorrowed).toBe(800);
    expect(result.neverRepaid).toBeCloseTo(1000);
    expect(result.months).toBeCloseTo(1);
    expect(result.days).toBeCloseTo(30.4, 0);
  });

  it("never claims more than the whole loan, or less than nothing", () => {
    expect(rippleOf(1_000_000, loan).months).toBe(50);
    expect(rippleOf(-20, loan).days).toBe(0);
  });

  it("never values a dollar below a dollar", () => {
    expect(costOfADollar({ ...loan, repaymentMonths: 10 })).toBe(1);
  });
});

describe("soonerLabel", () => {
  it("reads naturally", () => {
    expect(soonerLabel(0)).toBe("0 days");
    expect(soonerLabel(0.4)).toBe("under a day");
    expect(soonerLabel(1.1)).toBe("1 day");
    expect(soonerLabel(12.6)).toBe("13 days");
  });
});

describe("coverWithFavors", () => {
  it("takes the most cash per credit that the balance allows", () => {
    const items = [
      offer("weak", { cashValue: 10 }),
      offer("strong", { cashValue: 90 }),
      offer("pricey", { cashValue: 500, credits: 20 }),
      offer("mine", { ownerId: "me", cashValue: 400 }),
      offer("unpriced", { cashValue: null }),
      offer("need", { kind: "need", cashValue: 400 }),
    ];
    const result = coverWithFavors(items, "me", 8, 1000);
    expect(result.picks.map((p) => p.id)).toEqual(["strong", "weak"]);
    expect(result.cash).toBe(100);
    expect(result.creditsUsed).toBe(8);
  });

  it("stops once the shortfall is covered", () => {
    const items = [offer("a", { cashValue: 90 }), offer("b")];
    expect(coverWithFavors(items, null, 20, 50).picks).toHaveLength(1);
  });
});

describe("aidOfficeNote", () => {
  it("names the amount", () => {
    expect(aidOfficeNote(130.4, "Test College")).toContain("$130 less");
  });
});
