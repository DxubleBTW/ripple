"use client";

import { useState } from "react";

import { Button } from "~/app/_components/ui/button";
import { Field, fieldClass } from "~/app/_components/ui/field";
import { formatMoney } from "~/lib/gap";
import { api, type RouterOutputs } from "~/trpc/react";

type Plan = NonNullable<RouterOutputs["aid"]["get"]>;
type Side = RouterOutputs["aid"]["compare"]["current"];

function Column({ side, label }: { side: Side; label: string }) {
  return (
    <div className="surface-base p-cozy rounded-2xl">
      <p className="font-display text-lg leading-tight font-bold">
        {side.major}
      </p>
      <p className="text-sm">{label}</p>
      <dl className="mt-snug space-y-hair text-base">
        <div className="gap-snug flex justify-between">
          <dt className="text-ink/80">Monthly payment</dt>
          <dd className="font-bold">
            {side.monthlyPayment ? formatMoney(side.monthlyPayment) : "-"}
          </dd>
        </div>
        <div className="gap-snug flex justify-between">
          <dt className="text-ink/80">Starting salary</dt>
          <dd className="font-bold">
            {side.startingSalary ? formatMoney(side.startingSalary) : "-"}
          </dd>
        </div>
        <div className="gap-snug flex justify-between">
          <dt className="text-ink/80">Months to repay</dt>
          <dd className="font-bold">{side.repaymentMonths ?? "-"}</dd>
        </div>
      </dl>
    </div>
  );
}

export function MajorCompare({ plan }: { plan: Plan }) {
  const [other, setOther] = useState("");
  const majors = api.aid.majors.useQuery({ collegeId: plan.collegeId });
  const compare = api.aid.compare.useMutation();

  const run = () =>
    compare.mutate({
      collegeId: plan.collegeId,
      major: plan.major,
      state: plan.state,
      familyIncome: plan.familyIncome,
      otherMajor: other,
    });

  const options = (majors.data ?? []).filter((m) => m.name !== plan.major);

  return (
    <div className="surface-elevated p-gutter md:p-panel rounded-[2rem]">
      <h2 className="font-display tracking-display text-2xl leading-tight font-bold">
        What if you chose a different major?
      </h2>
      <p className="mt-tight text-base">
        GradBuddy reprices the same college with another major, so you can see
        how the payment and starting salary change.
      </p>
      <div className="mt-cozy gap-snug flex flex-col sm:flex-row sm:items-end">
        <div className="flex-1">
          <Field label="Compare with">
            <select
              className={fieldClass}
              value={other}
              disabled={majors.isPending}
              onChange={(e) => setOther(e.target.value)}
            >
              <option value="">Choose a major</option>
              {options.map((major) => (
                <option key={major.name} value={major.name}>
                  {major.name}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Button
          type="button"
          disabled={!other || compare.isPending}
          onClick={run}
        >
          {compare.isPending ? "Comparing" : "Compare"}
        </Button>
      </div>
      {compare.error && (
        <p role="alert" className="text-debt mt-snug text-base font-medium">
          {compare.error.message}
        </p>
      )}
      {compare.data && (
        <div
          className="mt-gutter gap-snug grid sm:grid-cols-2"
          aria-live="polite"
        >
          <Column side={compare.data.current} label="Your major" />
          <Column side={compare.data.other} label="Compared with" />
        </div>
      )}
    </div>
  );
}
