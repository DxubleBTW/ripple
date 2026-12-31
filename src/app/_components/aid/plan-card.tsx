import { ButtonLink, Arrow } from "~/app/_components/ui/button";
import { formatMoney } from "~/lib/gap";
import { type RouterOutputs } from "~/trpc/react";

type Plan = NonNullable<RouterOutputs["aid"]["get"]>;

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-display text-3xl font-extrabold tracking-tight text-purple-700">
        {value}
      </p>
      <p className="text-[11px] font-bold tracking-widest text-purple-900/50 uppercase">
        {label}
      </p>
    </div>
  );
}

export function PlanCard({ plan }: { plan: Plan }) {
  if (!plan.planTitle || !plan.planUrl) return null;

  return (
    <div className="rounded-3xl border border-purple-100 bg-white p-6 md:p-8">
      <p className="text-xs font-bold tracking-widest text-purple-600 uppercase">
        GradBuddy repayment plan
      </p>
      <h3 className="font-display mt-2 text-2xl leading-tight font-bold tracking-tight md:text-3xl">
        {plan.planTitle}
      </h3>
      {plan.planLead && (
        <p className="mt-2 text-purple-950/65">{plan.planLead}</p>
      )}
      <div className="mt-6 grid grid-cols-3 gap-4">
        <Figure
          label="Per month"
          value={plan.monthlyPayment ? formatMoney(plan.monthlyPayment) : "–"}
        />
        <Figure
          label="Borrowed"
          value={plan.totalBorrowed ? formatMoney(plan.totalBorrowed) : "–"}
        />
        <Figure
          label="Months"
          value={plan.repaymentMonths ? String(plan.repaymentMonths) : "–"}
        />
      </div>
      <a
        href={plan.planUrl}
        target="_blank"
        rel="noreferrer"
        className="mt-6 inline-block text-sm font-semibold text-purple-700 underline underline-offset-4"
      >
        Open this plan on GradBuddy
      </a>
    </div>
  );
}

export function EarnCta() {
  return (
    <ButtonLink href="/#board" className="w-full py-4 text-base">
      Earn credits this week <Arrow />
    </ButtonLink>
  );
}
