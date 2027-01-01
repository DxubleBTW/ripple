"use client";

import { useState } from "react";

import {
  CollegePicker,
  type CollegeValue,
} from "~/app/_components/aid/college-picker";
import { Button } from "~/app/_components/ui/button";
import { Field, fieldClass } from "~/app/_components/ui/field";
import { FormError } from "~/app/_components/ui/states";
import {
  parseAidForm,
  todayInput,
  toDateInput,
  type AidFormValues,
} from "~/lib/aid-form";
import { type RouterOutputs, api } from "~/trpc/react";

type AidGapFormProps = {
  initial: RouterOutputs["aid"]["get"];
  onSaved?: () => void;
};

const toValues = (initial: AidGapFormProps["initial"]): AidFormValues => ({
  disbursementDate: initial ? toDateInput(initial.disbursementDate) : "",
  billAmount: initial ? String(initial.billAmount) : "",
  weeklyLiving: initial ? String(initial.weeklyLiving) : "",
  savings: initial ? String(initial.savings) : "0",
  familyIncome: initial ? String(initial.familyIncome) : "",
  state: initial?.state ?? "",
  collegeId: initial?.collegeId ?? "",
  collegeName: initial?.collegeName ?? "",
  major: initial?.major ?? "",
});

export function AidGapForm({ initial, onSaved }: AidGapFormProps) {
  const utils = api.useUtils();
  const [values, setValues] = useState(() => toValues(initial));
  const [formError, setFormError] = useState<string>();

  const save = api.aid.save.useMutation({
    onSuccess: async () => {
      await utils.aid.get.invalidate();
      onSaved?.();
    },
  });

  const set =
    (key: keyof AidFormValues) =>
    (event: React.ChangeEvent<HTMLInputElement>) =>
      setValues((current) => ({ ...current, [key]: event.target.value }));

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = parseAidForm(values);
    if (typeof parsed === "string") {
      setFormError(parsed);
      return;
    }
    setFormError(undefined);
    save.mutate(parsed);
  };

  const handleCollege = (college: CollegeValue) =>
    setValues((current) => ({ ...current, ...college }));

  const estimate = api.aid.estimate.useMutation({
    onSuccess: (data) =>
      setValues((current) => ({
        ...current,
        billAmount: String(data.termBill),
        weeklyLiving: String(data.weeklyLiving),
      })),
  });

  const canEstimate =
    !!values.state &&
    !!values.collegeId &&
    !!values.major &&
    values.familyIncome.trim() !== "" &&
    Number(values.familyIncome) >= 0;

  const runEstimate = () =>
    estimate.mutate({
      collegeId: values.collegeId,
      major: values.major,
      state: values.state,
      familyIncome: Math.round(Number(values.familyIncome)),
    });

  const error = formError ?? save.error?.message ?? estimate.error?.message;

  const money = (
    key: "billAmount" | "weeklyLiving" | "savings" | "familyIncome",
    placeholder: string,
  ) => (
    <input
      type="number"
      inputMode="numeric"
      min={0}
      className={fieldClass}
      placeholder={placeholder}
      value={values[key]}
      onChange={set(key)}
    />
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-10 lg:pt-3">
      <fieldset className="space-y-5">
        <legend className="display head-md mb-4">Your school</legend>
        <CollegePicker value={values} onChange={handleCollege} />
        <Field label="Family income" hint="Dollars a year">
          {money("familyIncome", "48000")}
        </Field>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="display head-md mb-4">Until aid lands</legend>
        <div>
          <Button
            variant="quiet"
            disabled={!canEstimate || estimate.isPending}
            onClick={runEstimate}
          >
            {estimate.isPending
              ? "Asking GradBuddy"
              : "Fill costs in from GradBuddy"}
          </Button>
          <p className="mt-2">
            {canEstimate
              ? "Uses typical costs for your school. Change anything that looks off."
              : "Add your school and income first, or type the numbers yourself."}
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Aid arrives">
            <input
              type="date"
              min={todayInput()}
              className={fieldClass}
              value={values.disbursementDate}
              onChange={set("disbursementDate")}
            />
          </Field>
          <Field label="Next bill" hint="Dollars">
            {money("billAmount", "1800")}
          </Field>
          <Field label="Living costs" hint="Dollars a week">
            {money("weeklyLiving", "220")}
          </Field>
          <Field label="Savings" hint="Dollars">
            {money("savings", "0")}
          </Field>
        </div>
      </fieldset>

      <FormError>{error}</FormError>

      <Button type="submit" disabled={save.isPending} className="w-full">
        {save.isPending ? "Asking GradBuddy" : "Show my loan"}
      </Button>
    </form>
  );
}
