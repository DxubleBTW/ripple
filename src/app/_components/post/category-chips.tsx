"use client";

import { motion } from "motion/react";

import { CATEGORIES, CATEGORY_LABELS, type Category } from "~/lib/categories";
import { cn } from "~/lib/cn";

type CategoryChipsProps = {
  value: Category;
  onChange: (value: Category) => void;
};

export function CategoryChips({ value, onChange }: CategoryChipsProps) {
  return (
    <div role="radiogroup" className="flex flex-wrap gap-2">
      {CATEGORIES.map((category) => {
        const active = category === value;
        return (
          <motion.button
            key={category}
            type="button"
            role="radio"
            aria-checked={active}
            whileTap={{ scale: 0.92 }}
            onClick={() => onChange(category)}
            className={cn(
              "relative rounded-full border px-4 py-2 text-sm font-semibold transition-colors duration-300",
              active
                ? "border-transparent text-white"
                : "border-purple-200 text-purple-900/70 hover:border-purple-400",
            )}
          >
            {active && (
              <motion.span
                layoutId="category-chip"
                className="absolute inset-0 rounded-full bg-purple-600"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
              />
            )}
            <span className="relative">{CATEGORY_LABELS[category]}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
