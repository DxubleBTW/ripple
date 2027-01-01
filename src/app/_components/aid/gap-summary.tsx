import { formatDate, formatMoney, type GapResult } from "~/lib/gap";
import { type RouterOutputs } from "~/trpc/react";

type GapSummaryProps = {
  plan: NonNullable<RouterOutputs["aid"]["get"]>;
  gap: GapResult;
};

export function GapSummary({ plan, gap }: GapSummaryProps) {
  if (!gap.firstGapDate) {
    return (
      <div>
        <h2 className="font-display tracking-display text-3xl leading-tight font-extrabold">
          You are covered until your aid arrives.
        </h2>
        <p className="mt-tight text-base">
          The {formatMoney(plan.billAmount)} bill and{" "}
          {formatMoney(plan.weeklyLiving)} a week fit inside your savings.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="font-display tracking-display text-3xl leading-tight font-extrabold">
        Your gap reaches {formatMoney(gap.amount)}.
      </h2>
      <p className="mt-tight text-base">
        A {formatMoney(plan.billAmount)} bill lands this week and living costs
        take {formatMoney(plan.weeklyLiving)} more every week. You run short by{" "}
        {formatDate(gap.firstGapDate)} and stay short for {gap.gapWeeks} of{" "}
        {gap.totalWeeks} weeks.
      </p>
      {plan.firstYearLoans ? (
        <p className="mt-tight text-base">
          GradBuddy expects about {formatMoney(plan.firstYearLoans)} in
          first-year loans. That money arrives with your aid, not before your
          bill.
        </p>
      ) : null}
    </div>
  );
}
