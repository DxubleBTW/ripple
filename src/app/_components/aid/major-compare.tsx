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
    <div className="rounded-2xl bg-purple-50 p-4">
      <p className="text-xs font-bold tracking-widest text-purple-900/75 uppercase">
        {label}
      </p>
      <p className="font-display mt-1 text-lg leading-tight font-bold">
        {side.major}
      </p>
      <dl className="mt-3 space-y-1 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-purple-950/75">Monthly payment</dt>
          <dd className="font-bold">
            {side.monthlyPayment ? formatMoney(side.monthlyPayment) : "-"}
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-purple-950/75">Starting salary</dt>
          <dd className="font-bold">
            {side.startingSalary ? formatMoney(side.startingSalary) : "-"}
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-purple-950/75">Months to repay</dt>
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
    <div className="rounded-3xl border border-purple-200 bg-white p-6 md:p-8">
      <h3 className="font-display text-xl font-bold">
        What if you chose a different major?
      </h3>
      <p className="mt-1 text-sm text-purple-950/80">
        GradBuddy reprices the same college with another major, so you can see
        how the payment and starting salary change.
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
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
        <p role="alert" className="mt-3 text-sm font-medium text-fuchsia-800">
          {compare.error.message}
        </p>
      )}
      {compare.data && (
        <div className="mt-5 grid gap-3 sm:grid-cols-2" aria-live="polite">
          <Column side={compare.data.current} label="Your major" />
          <Column side={compare.data.other} label="Compared with" />
        </div>
      )}
    </div>
  );
}
