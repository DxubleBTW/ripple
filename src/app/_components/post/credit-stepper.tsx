"use client";

import { AnimatePresence, motion } from "motion/react";

type CreditStepperProps = {
  value: number;
  onChange: (value: number) => void;
};

const MIN = 1;
const MAX = 100;

const stepClass =
  "flex size-12 items-center justify-center rounded-full border border-purple-200 text-2xl font-semibold text-purple-700 transition hover:bg-purple-600 hover:text-white active:scale-90 disabled:opacity-30";

export function CreditStepper({ value, onChange }: CreditStepperProps) {
  const clamp = (next: number) => onChange(Math.min(MAX, Math.max(MIN, next)));

  return (
    <div className="flex items-center gap-5">
      <button
        type="button"
        aria-label="Decrease credits"
        className={stepClass}
        disabled={value <= MIN}
        onClick={() => clamp(value - 1)}
      >
        −
      </button>
      <div className="relative flex h-16 min-w-20 items-center justify-center overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={{ y: 28, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -28, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="font-display text-6xl font-extrabold tracking-tighter text-purple-600"
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>
      <button
        type="button"
        aria-label="Increase credits"
        className={stepClass}
        disabled={value >= MAX}
        onClick={() => clamp(value + 1)}
      >
        +
      </button>
      <span className="text-sm text-purple-900/50">
        {value === 1 ? "credit" : "credits"}
      </span>
    </div>
  );
}
