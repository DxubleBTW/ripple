import { type FeedItem } from "~/lib/feed";

// A favor replaces a purchase. The cash that stays in a student's account is
// cash they do not have to borrow, and GradBuddy's plan says what a borrowed
// dollar costs by the time it is paid back.

export type Loan = {
  monthlyPayment: number;
  totalBorrowed: number;
  repaymentMonths: number;
};

export type PlanFigures = {
  monthlyPayment: number | null;
  totalBorrowed: number | null;
  repaymentMonths: number | null;
};

const DAYS_PER_MONTH = 365.25 / 12;

export function toLoan(plan: PlanFigures | null | undefined): Loan | null {
  if (!plan?.monthlyPayment || !plan.totalBorrowed || !plan.repaymentMonths) {
    return null;
  }
  return {
    monthlyPayment: plan.monthlyPayment,
    totalBorrowed: plan.totalBorrowed,
    repaymentMonths: plan.repaymentMonths,
  };
}

/** What one borrowed dollar costs by the last payment. Never below 1. */
export const costOfADollar = (loan: Loan) =>
  Math.max(
    1,
    (loan.monthlyPayment * loan.repaymentMonths) / loan.totalBorrowed,
  );

export function rippleOf(cash: number, loan: Loan) {
  const notBorrowed = Math.min(Math.max(0, cash), loan.totalBorrowed);
  const neverRepaid = notBorrowed * costOfADollar(loan);
  const months = Math.min(
    loan.repaymentMonths,
    neverRepaid / loan.monthlyPayment,
  );
  return { notBorrowed, neverRepaid, months, days: months * DAYS_PER_MONTH };
}

export function soonerLabel(days: number) {
  if (days <= 0) return "0 days";
  if (days < 1) return "under a day";
  const whole = Math.round(days);
  return `${whole.toLocaleString("en-US")} ${whole === 1 ? "day" : "days"}`;
}

/**
 * Offers the student can afford now that replace the most cash per credit,
 * stopping once the shortfall is covered.
 */
export function coverWithFavors(
  items: FeedItem[],
  userId: string | null,
  credits: number,
  shortBy: number,
) {
  const ranked = items
    .filter(
      (item) =>
        item.kind === "offer" && item.ownerId !== userId && !!item.cashValue,
    )
    .sort(
      (a, b) => (b.cashValue ?? 0) / b.credits - (a.cashValue ?? 0) / a.credits,
    );

  const picks: FeedItem[] = [];
  let left = credits;
  let cash = 0;
  for (const offer of ranked) {
    if (cash >= shortBy) break;
    if (offer.credits > left) continue;
    picks.push(offer);
    left -= offer.credits;
    cash += offer.cashValue ?? 0;
  }
  return { picks, cash, creditsUsed: credits - left };
}

export function aidOfficeNote(amount: number, collegeName?: string) {
  const dollars = `$${Math.round(amount).toLocaleString("en-US")}`;
  return [
    `Hello ${collegeName ? `${collegeName} ` : ""}financial aid office,`,
    `I need ${dollars} less than I accepted in federal loans this term. Please reduce my upcoming disbursement by ${dollars}, taking it from my unsubsidized loan first. If the loan has already paid out, please tell me how to return ${dollars} within 120 days of disbursement.`,
    "Thank you.",
  ].join("\n\n");
}
