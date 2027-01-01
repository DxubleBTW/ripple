"use client";

import { motion } from "motion/react";
import { useRef } from "react";

import { nextIndex } from "~/app/_components/ui/roving";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  categoryTone,
  type Category,
} from "~/lib/categories";
import { cn } from "~/lib/cn";

type CategoryChipsProps = {
  value: Category;
  onChange: (value: Category) => void;
};

export function CategoryChips({ value, onChange }: CategoryChipsProps) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKey = (event: React.KeyboardEvent, index: number) => {
    const target = nextIndex(event.key, index, CATEGORIES.length);
    if (target === null) return;
    event.preventDefault();
    const category = CATEGORIES[target];
    if (!category) return;
    onChange(category);
    refs.current[target]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label="Category"
      className="gap-tight flex flex-wrap"
    >
      {CATEGORIES.map((category, index) => {
        const active = category === value;
        const tone = categoryTone(category);
        return (
          <motion.button
            key={category}
            ref={(node) => {
              refs.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            whileTap={{ scale: 0.92 }}
            onClick={() => onChange(category)}
            onKeyDown={(event) => handleKey(event, index)}
            className={cn(
              "hover:shadow-elevated px-cozy relative min-h-11 rounded-full text-base font-semibold",
              active ? "text-white" : cn(tone.tint, tone.ink),
            )}
          >
            {active && (
              <motion.span
                layoutId="category-chip"
                className={cn("absolute inset-0 rounded-full", tone.solid)}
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
