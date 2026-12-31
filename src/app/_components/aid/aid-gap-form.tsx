"use client";

import { useState } from "react";

import {
  CollegePicker,
  type CollegeValue,
} from "~/app/_components/aid/college-picker";
import { Arrow, Button } from "~/app/_components/ui/button";
import { Field, fieldClass } from "~/app/_components/ui/field";
import {
  parseAidForm,
  todayInput,
  toDateInput,
  type AidFormValues,
} from "~/lib/aid-form";
import { type RouterOutputs, api } from "~/trpc/react";

type AidGapFormProps = { initial: RouterOutputs["aid"]["get"] };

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

export function AidGapForm({ initial }: AidGapFormProps) {
  const utils = api.useUtils();
  const [values, setValues] = useState(() => toValues(initial));
  const [formError, setFormError] = useState<string>();

  const save = api.aid.save.useMutation({
    onSuccess: () => utils.aid.get.invalidate(),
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

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-[2rem] border border-purple-100 bg-white p-6 shadow-xl shadow-purple-500/10 md:p-9"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Aid disbursement date">
          <input
            type="date"
            min={todayInput()}
            className={fieldClass}
            value={values.disbursementDate}
            onChange={set("disbursementDate")}
          />
        </Field>
        <Field label="Upcoming bill" hint="USD">
          <input
            type="number"
            inputMode="numeric"
            min={0}
            className={fieldClass}
            placeholder="1800"
            value={values.billAmount}
            onChange={set("billAmount")}
          />
        </Field>
        <Field label="Living costs" hint="USD per week">
          <input
            type="number"
            inputMode="numeric"
            min={0}
            className={fieldClass}
            placeholder="220"
            value={values.weeklyLiving}
            onChange={set("weeklyLiving")}
          />
        </Field>
        <Field label="Savings on hand" hint="USD">
          <input
            type="number"
            inputMode="numeric"
            min={0}
            className={fieldClass}
            value={values.savings}
            onChange={set("savings")}
          />
        </Field>
      </div>

      <div className="border-t border-purple-100 pt-6">
        <p className="mb-5 text-sm text-purple-950/80">
          GradBuddy needs your school and family income to build a repayment
          plan.
        </p>
        <div className="space-y-5">
          <CollegePicker value={values} onChange={handleCollege} />
          <Field label="Family income" hint="USD per year">
            <input
              type="number"
              inputMode="numeric"
              min={0}
              className={fieldClass}
              placeholder="48000"
              value={values.familyIncome}
              onChange={set("familyIncome")}
            />
          </Field>
          <div className="rounded-2xl bg-purple-50 p-4">
            <p className="text-sm text-purple-950/80">
              Not sure what your bill is? GradBuddy prices tuition, housing and
              aid for your school and major. We turn that into a term bill and
              weekly living costs you can edit.
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-3"
              disabled={!canEstimate || estimate.isPending}
              onClick={runEstimate}
            >
              {estimate.isPending
                ? "Asking GradBuddy"
                : estimate.isSuccess
                  ? "Re-estimate with GradBuddy"
                  : "Estimate with GradBuddy"}
            </Button>
          </div>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-2xl bg-fuchsia-50 px-4 py-3 text-sm font-medium text-fuchsia-800"
        >
          {error}
        </p>
      )}

      <Button
        type="submit"
        disabled={save.isPending}
        className="w-full py-4 text-base"
      >
        {save.isPending ? "Asking GradBuddy…" : "Compute my gap"}{" "}
        {!save.isPending && <Arrow />}
      </Button>
    </form>
  );
}
