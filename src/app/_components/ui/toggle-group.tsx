"use client";

import { motion } from "motion/react";

import { cn } from "~/lib/cn";

type Option<T extends string> = { id: T; label: string };

type ToggleGroupProps<T extends string> = {
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  label: string;
};

export function ToggleGroup<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  label,
}: ToggleGroupProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className="scroll-row -mx-gutter gap-tight px-gutter py-tight flex md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
    >
      {options.map((option) => {
        const active = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.id)}
            className={cn(
              "ease-spring px-cozy relative min-h-11 shrink-0 rounded-full text-base font-semibold transition-transform duration-[120ms] active:scale-95",
              active
                ? "text-white"
                : "text-ink hover:shadow-base bg-white/60 hover:bg-white",
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className="bg-ink absolute inset-0 rounded-full"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
