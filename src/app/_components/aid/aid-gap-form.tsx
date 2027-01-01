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
      className="surface-elevated space-y-roomy p-gutter md:p-panel rounded-[2rem]"
    >
      <div className="gap-gutter grid sm:grid-cols-2">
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

      <div className="border-veil pt-roomy border-t">
        <p className="text-ink/80 mb-gutter text-base">
          GradBuddy needs your school and family income to build a repayment
          plan.
        </p>
        <div className="space-y-gutter">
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
          <div className="surface-base p-cozy rounded-2xl">
            <p className="text-ink/80 text-base">
              Not sure what your bill is? GradBuddy prices tuition, housing and
              aid for your school and major. We turn that into a term bill and
              weekly living costs you can edit.
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-snug"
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
          className="bg-debt-tint text-debt-deep px-cozy py-snug rounded-2xl text-base font-medium"
        >
          {error}
        </p>
      )}

      <Button
        type="submit"
        disabled={save.isPending}
        size="lg"
        className="w-full"
      >
        {save.isPending ? "Asking GradBuddy" : "Show my gap"}{" "}
        {!save.isPending && <Arrow />}
      </Button>
    </form>
  );
}
