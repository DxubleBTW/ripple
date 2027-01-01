import { ExternalIcon } from "~/app/_components/ui/icons";
import { formatMoney } from "~/lib/gap";
import { type RouterOutputs } from "~/trpc/react";

type Plan = NonNullable<RouterOutputs["aid"]["get"]>;

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="gap-cozy py-tight flex items-baseline justify-between">
      <dt className="text-base">{label}</dt>
      <dd className="font-display text-xl font-bold tabular-nums">{value}</dd>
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
    <div className="surface-elevated p-gutter md:p-panel rounded-[2rem]">
      <h2 className="font-display tracking-display text-2xl leading-tight font-bold md:text-3xl">
        {plan.planTitle}
      </h2>
      <p className="mt-tight text-base font-medium">
        GradBuddy plan for {plan.major} at {plan.collegeName}
      </p>
      {plan.planLead && <p className="mt-tight text-base">{plan.planLead}</p>}
      <dl className="mt-cozy divide-veil divide-y">
        <Figure
          label="Monthly payment"
          value={plan.monthlyPayment ? formatMoney(plan.monthlyPayment) : "-"}
        />
        <Figure
          label="Borrowed"
          value={plan.totalBorrowed ? formatMoney(plan.totalBorrowed) : "-"}
        />
        <Figure
          label="Months to repay"
          value={plan.repaymentMonths ? String(plan.repaymentMonths) : "-"}
        />
      </dl>
      {plan.startingSalary && plan.incomeSharePct && (
        <p className="mt-cozy text-base">
          That payment is about {Math.round(plan.incomeSharePct)}% of a{" "}
          {formatMoney(plan.startingSalary)} starting salary for this major.
        </p>
      )}
      {details.length > 0 && (
        <ul className="mt-cozy space-y-hair pl-gutter list-disc text-base">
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
          className="text-violet-deep hover:text-ink ease-spring mt-cozy gap-tight inline-flex min-h-11 items-center text-base font-semibold underline underline-offset-4 transition-transform duration-[120ms] active:scale-95"
        >
          Open this plan on GradBuddy <ExternalIcon />
        </a>
      )}
    </div>
  );
}
