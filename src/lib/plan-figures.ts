import { type PlanFigures } from "~/lib/ripple";

export type Headline = {
  kind: string;
  monthly_payment?: number | null;
  total_borrowed?: number | null;
  repayment_months?: number | null;
  borrowed?: { borrowed?: number | null } | null;
};

export type BudgetGap = { kind?: string | null; need?: number | null };

/** GradBuddy's word for a loan whose payments don't fit the budget. */
export const OVER_BUDGET = "infeasible";

const STANDARD_MONTHS = 120;

/**
 * When payments don't fit, GradBuddy sends no payoff plan, only the amount
 * borrowed and the lowest monthly payment. That minimum runs on the federal
 * standard plan, which is ten years.
 */
export function readFigures(
  headline: Headline,
  gap?: BudgetGap | null,
): PlanFigures {
  if (headline.kind !== OVER_BUDGET) {
    return {
      monthlyPayment: headline.monthly_payment ?? null,
      totalBorrowed: headline.total_borrowed ?? null,
      repaymentMonths: headline.repayment_months ?? null,
    };
  }
  const need = gap?.kind === "monthly" ? (gap.need ?? null) : null;
  return {
    monthlyPayment: need,
    totalBorrowed: headline.borrowed?.borrowed ?? null,
    repaymentMonths: need ? STANDARD_MONTHS : null,
  };
}
