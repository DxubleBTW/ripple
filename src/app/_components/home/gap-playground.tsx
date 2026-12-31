"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useId, useMemo, useState } from "react";

import { ArrowIcon } from "~/app/_components/ui/icons";
import { cn } from "~/lib/cn";
import {
  computeGap,
  dateFromToday,
  formatDate,
  formatMoney,
  CREDIT_VALUE_USD,
} from "~/lib/gap";

type SliderProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (value: number) => string;
  onChange: (value: number) => void;
};

function Slider({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
}: SliderProps) {
  const id = useId();
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <label htmlFor={id} className="text-ink font-semibold">
          {label}
        </label>
        <output
          htmlFor={id}
          className="font-display text-lg font-extrabold text-purple-700 tabular-nums"
        >
          {format(value)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        style={{
          background: `linear-gradient(to right, #7c3aed ${pct}%, #e4d7ff ${pct}%)`,
        }}
        className="mt-2 h-2.5 w-full cursor-pointer appearance-none rounded-full accent-purple-700 [&::-moz-range-thumb]:size-6 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-purple-700 [&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-purple-700 [&::-webkit-slider-thumb]:shadow-md"
      />
    </div>
  );
}

const money = (value: number) => formatMoney(value);
const weeksLabel = (value: number) => `${value} wk${value === 1 ? "" : "s"}`;

export function GapPlayground() {
  const [bill, setBill] = useState(1200);
  const [living, setLiving] = useState(140);
  const [savings, setSavings] = useState(500);
  const [weeks, setWeeks] = useState(5);

  const gap = useMemo(
    () =>
      computeGap({
        disbursementDate: dateFromToday(weeks * 7),
        billAmount: bill,
        weeklyLiving: living,
        savings,
      }),
    [bill, living, savings, weeks],
  );

  const peak = Math.max(1, ...gap.weeks.map((week) => Math.abs(week.balance)));
  const creditsToCover = Math.ceil(gap.amount / CREDIT_VALUE_USD);

  return (
    <div className="text-ink rounded-[2rem] bg-white p-5 shadow-2xl shadow-purple-950/30 sm:p-7">
      <h2 className="font-display text-2xl leading-tight font-extrabold tracking-tight">
        When does your money run out?
      </h2>
      <p className="mt-1 text-sm text-purple-950/80">
        Slide the numbers. This is the same math your aid-gap page runs.
      </p>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Slider
          label="Bill due"
          value={bill}
          min={0}
          max={4000}
          step={50}
          format={money}
          onChange={setBill}
        />
        <Slider
          label="Weekly costs"
          value={living}
          min={40}
          max={400}
          step={10}
          format={money}
          onChange={setLiving}
        />
        <Slider
          label="Savings"
          value={savings}
          min={0}
          max={4000}
          step={50}
          format={money}
          onChange={setSavings}
        />
        <Slider
          label="Aid lands in"
          value={weeks}
          min={1}
          max={14}
          step={1}
          format={weeksLabel}
          onChange={setWeeks}
        />
      </div>

      <div
        aria-hidden
        className="mt-6 flex h-28 items-end gap-1 rounded-2xl bg-purple-50 p-3"
      >
        {gap.weeks.map((week) => (
          <motion.div
            key={week.index}
            layout
            initial={false}
            animate={{
              height: `${Math.max(10, (Math.abs(week.balance) / peak) * 100)}%`,
            }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
            className={cn(
              "min-w-1.5 flex-1 rounded-md",
              week.short ? "bg-fuchsia-600" : "bg-purple-500",
            )}
          />
        ))}
      </div>

      <div className="mt-4 min-h-[4.5rem]" aria-live="polite">
        {gap.amount > 0 && gap.firstGapDate ? (
          <>
            <p className="font-display text-3xl leading-none font-extrabold tracking-tight text-fuchsia-700">
              {formatMoney(gap.amount)} short
              <span className="text-ink text-lg font-bold">
                {" "}
                from {formatDate(gap.firstGapDate)}
              </span>
            </p>
            <p className="mt-2 text-sm text-purple-950/80">
              About {creditsToCover} credits of help would cover it. That is a
              few needs on the board.
            </p>
          </>
        ) : (
          <p className="font-display text-2xl leading-tight font-extrabold tracking-tight text-purple-800">
            You make it to aid day.
            <span className="block text-sm font-medium text-purple-950/80">
              Push the bill up or the savings down and watch the weeks turn red.
            </span>
          </p>
        )}
      </div>

      <Link
        href="/aid-gap"
        className="hover:bg-ink mt-4 inline-flex items-center gap-2 rounded-full bg-purple-700 px-5 py-3 text-sm font-semibold text-white transition"
      >
        Get your real plan from GradBuddy <ArrowIcon />
      </Link>
    </div>
  );
}
