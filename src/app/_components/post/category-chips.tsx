"use client";

import { motion } from "motion/react";
import { useRef } from "react";

import { nextIndex } from "~/app/_components/ui/roving";
import { CheckIcon } from "~/app/_components/ui/icons";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  categoryStone,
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
      className="flex flex-wrap gap-2"
    >
      {CATEGORIES.map((category, index) => {
        const active = category === value;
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
            style={{ background: categoryStone(category) }}
            className={cn(
              "flex min-h-11 items-center gap-2 rounded-[1.4rem_1.2rem_1.5rem_1.25rem] px-4 font-semibold shadow-(--shadow-stone) transition-opacity",
              !active && "opacity-75 hover:opacity-100",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "flex size-5 items-center justify-center rounded-full border-2 border-current",
                active && "bg-water text-foam border-water",
              )}
            >
              {active && <CheckIcon className="size-3" />}
            </span>
            {CATEGORY_LABELS[category]}
          </motion.button>
        );
      })}
    </div>
  );
}
