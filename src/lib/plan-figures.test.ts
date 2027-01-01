import { describe, expect, it } from "vitest";

import { readFigures } from "~/lib/plan-figures";
import { toLoan } from "~/lib/ripple";

describe("readFigures", () => {
  it("reads a normal payoff plan", () => {
    expect(
      readFigures({
        kind: "plan",
        monthly_payment: 1276.87,
        total_borrowed: 68154.41,
        repayment_months: 77,
      }),
    ).toEqual({
      monthlyPayment: 1276.87,
      totalBorrowed: 68154.41,
      repaymentMonths: 77,
    });
  });

  it("keeps the loan when payments are over budget", () => {
    const figures = readFigures(
      { kind: "infeasible", borrowed: { borrowed: 113994 } },
      { kind: "monthly", need: 1750 },
    );
    expect(toLoan(figures)).toEqual({
      monthlyPayment: 1750,
      totalBorrowed: 113994,
      repaymentMonths: 120,
    });
  });

  it("does not guess a payment it was not given", () => {
    const figures = readFigures({
      kind: "infeasible",
      borrowed: { borrowed: 113994 },
    });
    expect(figures.totalBorrowed).toBe(113994);
    expect(toLoan(figures)).toBeNull();
  });
});
