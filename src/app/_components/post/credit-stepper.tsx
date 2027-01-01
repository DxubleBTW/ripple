"use client";

import { AnimatePresence, motion } from "motion/react";

import { MinusIcon, PlusIcon } from "~/app/_components/ui/icons";

type CreditStepperProps = {
  value: number;
  onChange: (value: number) => void;
  max?: number;
};

const MIN = 1;
const MAX = 100;

const stepClass =
  "flex size-12 shrink-0 items-center justify-center rounded-full bg-ink text-white shadow-base ease-spring transition-transform duration-[120ms] hover:bg-violet-ground active:scale-90 aria-disabled:opacity-35 aria-disabled:hover:bg-ink";

export function CreditStepper({
  value,
  onChange,
  max = MAX,
}: CreditStepperProps) {
  const ceiling = Math.max(MIN, Math.min(MAX, max));
  const clamp = (next: number) =>
    onChange(Math.min(ceiling, Math.max(MIN, next)));

  const handleKey = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowUp" || event.key === "ArrowRight") {
      event.preventDefault();
      clamp(value + 1);
    }
    if (event.key === "ArrowDown" || event.key === "ArrowLeft") {
      event.preventDefault();
      clamp(value - 1);
    }
    if (event.key === "Home") {
      event.preventDefault();
      clamp(MIN);
    }
    if (event.key === "End") {
      event.preventDefault();
      clamp(ceiling);
    }
  };

  return (
    <div className="gap-snug sm:gap-gutter flex flex-wrap items-center">
      <button
        type="button"
        aria-label="Decrease credits"
        aria-disabled={value <= MIN}
        className={stepClass}
        onClick={() => clamp(value - 1)}
      >
        <MinusIcon />
      </button>
      <div
        role="spinbutton"
        tabIndex={0}
        aria-label="Credits"
        aria-valuemin={MIN}
        aria-valuemax={ceiling}
        aria-valuenow={value}
        onKeyDown={handleKey}
        className="relative flex h-16 min-w-16 items-center justify-center overflow-hidden rounded-2xl"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            aria-hidden
            initial={{ y: 28, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -28, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="font-display text-ink tracking-display text-6xl font-extrabold"
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>
      <button
        type="button"
        aria-label="Increase credits"
        aria-disabled={value >= ceiling}
        className={stepClass}
        onClick={() => clamp(value + 1)}
      >
        <PlusIcon />
      </button>
      <span aria-live="polite" className="text-base">
        {value === 1 ? "credit" : "credits"}
      </span>
    </div>
  );
}
