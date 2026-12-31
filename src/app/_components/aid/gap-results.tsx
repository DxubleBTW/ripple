"use client";

import { motion } from "motion/react";
import { useMemo } from "react";

import { GapTimeline } from "~/app/_components/aid/gap-timeline";
import { MajorCompare } from "~/app/_components/aid/major-compare";
import { EarnCta, PlanCard } from "~/app/_components/aid/plan-card";
import { CountUp } from "~/app/_components/ui/count-up";
import { computeGap, formatDate, formatMoney } from "~/lib/gap";
import { type RouterOutputs } from "~/trpc/react";

type Plan = RouterOutputs["aid"]["get"];

function Placeholder() {
  return (
    <div className="flex h-full min-h-80 flex-col items-center justify-center rounded-[2rem] border border-dashed border-purple-300 bg-white/60 p-10 text-center">
      <div aria-hidden className="relative mb-6 size-20">
        <span className="animate-ring absolute inset-0 rounded-full border-2 border-purple-400" />
        <span className="animate-ring absolute inset-0 rounded-full border-2 border-purple-400 [animation-delay:2s]" />
        <span className="absolute inset-6 rounded-full bg-purple-600" />
      </div>
      <p className="font-display text-2xl font-bold">Your gap shows up here</p>
      <p className="mt-1 max-w-xs text-sm text-purple-950/80">
        Fill in the form and GradBuddy will build your repayment plan while we
        map the weeks before your aid lands.
      </p>
    </div>
  );
}

export function GapResults({ plan }: { plan: Plan }) {
  const gap = useMemo(() => (plan ? computeGap(plan) : null), [plan]);

  if (!plan || !gap) return <Placeholder />;

  const hasGap = gap.amount > 0 && gap.firstGapDate;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-5"
    >
      <div className="from-ink via-grape relative overflow-hidden rounded-[2rem] bg-gradient-to-br to-purple-800 p-7 text-white md:p-9">
        <div
          aria-hidden
          className="animate-float absolute -top-16 -right-16 size-64 rounded-full bg-fuchsia-500/30 blur-[70px]"
        />
        <p className="relative text-sm font-bold text-purple-200">
          {hasGap ? "Your aid gap" : "Your outlook"}
        </p>
        {hasGap ? (
          <>
            <p className="font-display relative mt-2 text-7xl leading-none font-extrabold tracking-tighter md:text-8xl">
              <CountUp value={gap.amount} prefix="$" />
            </p>
            <p className="relative mt-4 text-lg text-white/90">
              Money runs short the week of{" "}
              <strong>{formatDate(gap.firstGapDate!)}</strong>. You are short
              for {gap.gapWeeks} of {gap.totalWeeks} weeks before aid lands on{" "}
              {formatDate(plan.disbursementDate)}.
            </p>
            {plan.firstYearLoans ? (
              <p className="relative mt-3 text-base text-white/85">
                GradBuddy expects about {formatMoney(plan.firstYearLoans)} in
                first-year loans. That money arrives with your aid, not before
                your bill.
              </p>
            ) : null}
          </>
        ) : (
          <p className="font-display relative mt-2 text-4xl leading-tight font-extrabold tracking-tight md:text-5xl">
            {gap.totalWeeks === 0
              ? "Your aid has already landed."
              : "You are covered until your aid arrives."}
          </p>
        )}
      </div>

      {gap.weeks.length > 0 && (
        <div className="rounded-3xl border border-purple-100 bg-white p-6 md:p-8">
          <p className="mb-5 text-sm font-bold text-purple-800">
            Balance, week by week
          </p>
          <GapTimeline weeks={gap.weeks} />
        </div>
      )}

      <PlanCard plan={plan} />
      {hasGap && <EarnCta />}
      <MajorCompare plan={plan} />
    </motion.div>
  );
}
