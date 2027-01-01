"use client";

import { motion } from "motion/react";
import { useId, useState } from "react";

import {
  CollegePicker,
  type CollegeValue,
} from "~/app/_components/aid/college-picker";
import { StepPath } from "~/app/_components/loan/step-path";
import { Button } from "~/app/_components/ui/button";
import { CountUp } from "~/app/_components/ui/count-up";
import { Field, fieldClass } from "~/app/_components/ui/field";
import { CheckIcon } from "~/app/_components/ui/icons";
import { FormError } from "~/app/_components/ui/states";
import { stoneStyle } from "~/app/_components/ui/stone";
import { formatMoney } from "~/lib/gap";
import { rippleOf, toLoan, type Loan } from "~/lib/ripple";
import { api } from "~/trpc/react";

export const TERM_FAVORS = [
  { id: "book", name: "Borrowed textbook", cash: 85, category: "textbook" },
  { id: "tutor", name: "Two tutoring hours", cash: 80, category: "tutoring" },
  { id: "ride", name: "Ride home", cash: 45, category: "ride" },
  { id: "move", name: "Help moving out", cash: 60, category: "other" },
  { id: "notes", name: "Study guide", cash: 20, category: "notes" },
] as const;

export type PickedSchool = { loan: Loan; label: string; url: string | null };

function SchoolForm({ onPlan }: { onPlan: (school: PickedSchool) => void }) {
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
          "GradBuddy expects no borrowing for that school and income, so there is no loan to shorten.",
        );
        return;
      }
      onPlan({
        loan,
        label: `${school.major} at ${school.collegeName}, family income ${formatMoney(Number(income))}`,
        url: plan.url,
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

type LoanLabProps = {
  loan: Loan;
  label: string;
  url: string | null;
  onSchool: (school: PickedSchool) => void;
  onCash: (cash: number) => void;
};

export function LoanLab({ loan, label, url, onSchool, onCash }: LoanLabProps) {
  const [picked, setPicked] = useState<string[]>(["book", "ride"]);
  const [terms, setTerms] = useState(4);
  const [editing, setEditing] = useState(false);
  const sliderId = useId();

  const perTerm = TERM_FAVORS.filter((f) => picked.includes(f.id)).reduce(
    (sum, f) => sum + f.cash,
    0,
  );
  const ripple = rippleOf(perTerm * terms, loan);

  const toggle = (id: string) => {
    const next = picked.includes(id)
      ? picked.filter((p) => p !== id)
      : [...picked, id];
    setPicked(next);
    onCash(
      TERM_FAVORS.filter((f) => next.includes(f.id)).reduce(
        (sum, f) => sum + f.cash,
        0,
      ),
    );
  };

  return (
    <section id="loan" className="scroll-mt-0">
      <div className="bg-lily pt-20 pb-14 md:pt-28 md:pb-20">
        <div className="wrap grid gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <h2 className="display head-lg">
              Cash you don&rsquo;t spend is a loan you don&rsquo;t take
            </h2>
            <p className="mt-5 max-w-lg text-lg">
              Pick what a classmate could cover for you each term. The prices
              are examples. On the board, the poster sets them.
            </p>
            <ul className="mt-8 flex flex-wrap gap-3 md:gap-4">
              {TERM_FAVORS.map((favor) => {
                const on = picked.includes(favor.id);
                return (
                  <li key={favor.id}>
                    <motion.button
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(favor.id)}
                      whileHover={{ y: -4, rotate: 2 }}
                      whileTap={{ scale: 0.92 }}
                      animate={{ scale: on ? 1 : 0.9 }}
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 17,
                      }}
                      style={{
                        ...stoneStyle(favor.id, favor.category),
                        ...(favor.category === "tutoring" && {
                          "--stone": "var(--color-lily-pale)",
                        }),
                      }}
                      className="stone flex h-28 w-36 flex-col items-center justify-center px-4 text-center leading-tight md:h-32 md:w-40"
                    >
                      <span className="text-[0.95rem] font-semibold">
                        {favor.name}
                      </span>
                      <span className="display mt-0.5 text-xl">
                        {formatMoney(favor.cash)}
                      </span>
                      <span
                        aria-hidden
                        className={`bg-water text-foam absolute -top-1 right-2 flex size-8 items-center justify-center rounded-full transition-transform duration-300 ${on ? "scale-100" : "scale-0"}`}
                      >
                        <CheckIcon />
                      </span>
                    </motion.button>
                  </li>
                );
              })}
            </ul>
            <div className="mt-9 max-w-md">
              <label
                htmlFor={sliderId}
                className="flex justify-between font-semibold"
              >
                <span>Keep it up for</span>
                <output htmlFor={sliderId}>
                  {terms} {terms === 1 ? "term" : "terms"}
                </output>
              </label>
              <input
                id={sliderId}
                type="range"
                min={1}
                max={8}
                value={terms}
                className="slider"
                onChange={(event) => setTerms(Number(event.target.value))}
              />
            </div>
          </div>

          <div className="lg:pt-3">
            <p className="display text-[clamp(5rem,17vw,11rem)] leading-[0.8] tabular-nums">
              <CountUp value={ripple.days} duration={0.7} />
            </p>
            <p className="display head-md mt-4">
              {Math.round(ripple.days) === 1 ? "day" : "days"} sooner to your
              last loan payment
            </p>
            <p className="mt-4 text-lg">
              {formatMoney(ripple.notBorrowed)} you don&rsquo;t borrow is{" "}
              {formatMoney(ripple.neverRepaid)} you never pay back.
            </p>
            <div className="mt-8 border-t-2 border-current pt-5">
              <p>
                From GradBuddy&rsquo;s plan for {label}:{" "}
                {formatMoney(loan.totalBorrowed)} borrowed, about{" "}
                {formatMoney(loan.monthlyPayment)} a month.
                {url && (
                  <>
                    {" "}
                    <a
                      className="link"
                      href={url}
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      Open the plan
                    </a>
                  </>
                )}
              </p>
              {editing ? (
                <div className="mt-5">
                  <SchoolForm
                    onPlan={(school) => {
                      onSchool(school);
                      setEditing(false);
                    }}
                  />
                </div>
              ) : (
                <Button className="mt-5" onClick={() => setEditing(true)}>
                  Use my school
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="bg-water text-foam py-10 md:py-14">
        <div className="wrap">
          <p className="mb-5 max-w-xl font-medium">
            Every stone is one monthly payment. The yellow one is your last.
          </p>
          <StepPath months={loan.repaymentMonths} removed={ripple.months} />
        </div>
      </div>
    </section>
  );
}
