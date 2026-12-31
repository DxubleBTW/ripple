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
  className?: string;
};

export function ToggleGroup<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  label,
  className,
}: ToggleGroupProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "flex [scrollbar-width:none] gap-1 overflow-x-auto rounded-full border border-purple-200 bg-white p-1",
        className,
      )}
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
              "relative shrink-0 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors duration-300",
              active
                ? "text-white"
                : "text-purple-900/80 hover:text-purple-700",
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-full bg-purple-700 shadow-md shadow-purple-700/30"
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
