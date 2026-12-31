"use client";

import { motion } from "motion/react";

import { cn } from "~/lib/cn";

type Tab<T extends string> = { id: T; label: string };

type TabsProps<T extends string> = {
  tabs: readonly Tab<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  className?: string;
};

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  layoutId,
  className,
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      className={cn(
        "flex [scrollbar-width:none] gap-1 overflow-x-auto rounded-full border border-purple-100 bg-white p-1",
        className,
      )}
    >
      {tabs.map((tab) => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={cn(
              "relative shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-300",
              active
                ? "text-white"
                : "text-purple-900/70 hover:text-purple-700",
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-full bg-purple-600 shadow-md shadow-purple-600/30"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
