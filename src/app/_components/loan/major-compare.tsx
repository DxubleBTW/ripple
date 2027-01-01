"use client";

import { useState } from "react";

import { Button } from "~/app/_components/ui/button";
import { Field, fieldClass } from "~/app/_components/ui/field";
import { FormError } from "~/app/_components/ui/states";
import { formatMoney } from "~/lib/gap";
import { OVER_BUDGET } from "~/lib/plan-figures";
import { api, type RouterOutputs } from "~/trpc/react";

type Plan = NonNullable<RouterOutputs["aid"]["get"]>;
type Side = RouterOutputs["aid"]["compare"]["current"];

const money = (value: number | null) => (value ? formatMoney(value) : "None");

const ROWS: { label: string; value: (side: Side) => string }[] = [
  { label: "Borrowed", value: (s) => money(s.totalBorrowed) },
  { label: "A month", value: (s) => money(s.monthlyPayment) },
  { label: "Payments", value: (s) => String(s.repaymentMonths ?? "None") },
  { label: "First salary", value: (s) => money(s.startingSalary) },
];

export function MajorCompare({ plan }: { plan: Plan }) {
  const [other, setOther] = useState("");
  const majors = api.aid.majors.useQuery({ collegeId: plan.collegeId });
  const compare = api.aid.compare.useMutation();
  const options = (majors.data ?? []).filter((m) => m.name !== plan.major);

  return (
    <div>
      <h2 className="display head-lg">Thinking about another major?</h2>
      <p className="text-dim mt-3">
        Same school, different major. GradBuddy plans both loans.
      </p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          <Field
            label="Compare with"
            hint={majors.isError ? "Majors did not load" : undefined}
          >
            <select
              className={fieldClass}
              value={other}
              disabled={!majors.data}
              onChange={(event) => setOther(event.target.value)}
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
          disabled={!other || compare.isPending}
          onClick={() =>
            compare.mutate({
              collegeId: plan.collegeId,
              major: plan.major,
              state: plan.state,
              familyIncome: plan.familyIncome,
              otherMajor: other,
            })
          }
        >
          {compare.isPending ? "Asking" : "Compare"}
        </Button>
      </div>
      <div className="mt-4" aria-live="polite">
        <FormError>{compare.error?.message}</FormError>
        {compare.data && (
          <table className="mt-4 w-full table-fixed text-left">
            <thead>
              <tr className="align-bottom">
                <td />
                <th scope="col" className="pb-2 font-semibold break-words">
                  {compare.data.current.major}
                </th>
                <th scope="col" className="pb-2 font-semibold break-words">
                  {compare.data.other.major}
                </th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.label} className="border-tan border-t-2">
                  <th scope="row" className="py-3 font-normal">
                    {row.label}
                  </th>
                  <td className="text-lg font-semibold tabular-nums">
                    {row.value(compare.data.current)}
                  </td>
                  <td className="text-lg font-semibold tabular-nums">
                    {row.value(compare.data.other)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {compare.data &&
          [compare.data.current, compare.data.other]
            .filter((side) => side.kind === OVER_BUDGET)
            .map((side) => (
              <p key={side.major} className="text-dim mt-3">
                {side.major}: this is the minimum payment, and GradBuddy says it
                is more than starting pay can comfortably cover.
              </p>
            ))}
      </div>
    </div>
  );
}
