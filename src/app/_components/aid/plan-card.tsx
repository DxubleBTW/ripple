import { ExternalIcon } from "~/app/_components/ui/icons";
import { ButtonLink, Arrow } from "~/app/_components/ui/button";
import { formatMoney } from "~/lib/gap";
import { type RouterOutputs } from "~/trpc/react";

type Plan = NonNullable<RouterOutputs["aid"]["get"]>;

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="font-display text-2xl font-extrabold tracking-tight text-purple-800 sm:text-3xl">
        {value}
      </p>
      <p className="text-[11px] font-bold tracking-widest text-purple-900/75 uppercase">
        {label}
      </p>
    </div>
  );
}

const parseDetails = (raw: string | null) => {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value)
      ? value.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
};

export function PlanCard({ plan }: { plan: Plan }) {
  if (!plan.planTitle) return null;
  const details = parseDetails(plan.planDetails);

  return (
    <div className="rounded-3xl border border-purple-200 bg-white p-6 md:p-8">
      <p className="text-sm font-bold text-purple-800">
        GradBuddy plan for {plan.major} at {plan.collegeName}
      </p>
      <h3 className="font-display mt-2 text-2xl leading-tight font-bold tracking-tight md:text-3xl">
        {plan.planTitle}
      </h3>
      {plan.planLead && (
        <p className="mt-2 text-purple-950/80">{plan.planLead}</p>
      )}
      <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
        <Figure
          label="Per month"
          value={plan.monthlyPayment ? formatMoney(plan.monthlyPayment) : "-"}
        />
        <Figure
          label="Borrowed"
          value={plan.totalBorrowed ? formatMoney(plan.totalBorrowed) : "-"}
        />
        <Figure
          label="Months"
          value={plan.repaymentMonths ? String(plan.repaymentMonths) : "-"}
        />
      </div>
      {plan.startingSalary && plan.incomeSharePct && (
        <p className="mt-5 text-sm text-purple-950/80">
          That payment is about {Math.round(plan.incomeSharePct)}% of a{" "}
          {formatMoney(plan.startingSalary)} starting salary for this major.
        </p>
      )}
      {details.length > 0 && (
        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-purple-950/80">
          {details.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
      {plan.planUrl && (
        <a
          href={plan.planUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-purple-800 underline underline-offset-4"
        >
          Open this plan on GradBuddy <ExternalIcon />
        </a>
      )}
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
