"use client";

import { useState } from "react";

import {
  CollegePicker,
  type CollegeValue,
} from "~/app/_components/aid/college-picker";
import { Button } from "~/app/_components/ui/button";
import { Field, fieldClass } from "~/app/_components/ui/field";
import { FormError } from "~/app/_components/ui/states";
import { formatMoney } from "~/lib/gap";
import { OVER_BUDGET } from "~/lib/plan-figures";
import { toLoan, type Loan } from "~/lib/ripple";
import { api } from "~/trpc/react";

export type PickedSchool = {
  loan: Loan;
  label: string;
  url: string | null;
  overBudget: boolean;
};

/** Lets a visitor see their own loan before they make an account. */
export function SchoolForm({
  onPlan,
}: {
  onPlan: (school: PickedSchool) => void;
}) {
  const [school, setSchool] = useState<CollegeValue>({
    state: "",
    collegeId: "",
    collegeName: "",
    major: "",
  });
  const [income, setIncome] = useState("");
  const [problem, setProblem] = useState<string>();

  const preview = api.aid.preview.useMutation({
    onSuccess: (plan) => {
      const loan = toLoan(plan);
      if (!loan) {
        setProblem(
          plan.totalBorrowed === 0
            ? "GradBuddy expects no borrowing for that school and income, so there is no loan to shorten."
            : "GradBuddy could not plan a loan for that school and major. Try another major.",
        );
        return;
      }
      onPlan({
        loan,
        label: `${school.major} at ${school.collegeName}, family income ${formatMoney(Number(income))}`,
        url: plan.url,
        overBudget: plan.kind === OVER_BUDGET,
      });
    },
  });

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const familyIncome = Math.round(Number(income));
    if (!school.major || income.trim() === "" || !(familyIncome >= 0)) {
      setProblem("Choose a state, college and major, and enter an income.");
      return;
    }
    setProblem(undefined);
    preview.mutate({
      collegeId: school.collegeId,
      major: school.major,
      state: school.state,
      familyIncome,
    });
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <CollegePicker value={school} onChange={setSchool} />
      <Field label="Family income" hint="Dollars a year">
        <input
          type="number"
          inputMode="numeric"
          min={0}
          className={fieldClass}
          placeholder="48000"
          value={income}
          onChange={(event) => setIncome(event.target.value)}
        />
      </Field>
      <FormError>{problem ?? preview.error?.message}</FormError>
      <Button type="submit" disabled={preview.isPending} className="w-full">
        {preview.isPending ? "Asking GradBuddy" : "Show my loan"}
      </Button>
      <p className="text-sm">Nothing you type here is saved.</p>
    </form>
  );
}
