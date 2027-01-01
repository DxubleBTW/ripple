"use client";

import { useRef } from "react";

import { nextIndex } from "~/app/_components/ui/roving";
import { Icon } from "~/app/_components/ui/icons";
import { CATEGORIES, CATEGORY_LABELS, type Category } from "~/lib/categories";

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
    <div role="radiogroup" aria-label="Category" className="pick-row">
      {CATEGORIES.map((category, index) => {
        const active = category === value;
        return (
          <button
            key={category}
            ref={(node) => {
              refs.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(category)}
            onKeyDown={(event) => handleKey(event, index)}
            className="pick"
          >
            <Icon category={category} />
            {CATEGORY_LABELS[category]}
          </button>
        );
      })}
    </div>
  );
}
