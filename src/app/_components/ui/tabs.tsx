"use client";

import { motion } from "motion/react";
import { useRef } from "react";

import { nextIndex } from "~/app/_components/ui/roving";
import { cn } from "~/lib/cn";

type Tab<T extends string> = { id: T; label: string };

type TabsProps<T extends string> = {
  tabs: readonly Tab<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  label: string;
  idBase: string;
  className?: string;
};

export const tabId = (base: string, id: string) => `${base}-tab-${id}`;
export const panelId = (base: string, id: string) => `${base}-panel-${id}`;

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  layoutId,
  label,
  idBase: base,
  className,
}: TabsProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKey = (event: React.KeyboardEvent, index: number) => {
    const target = nextIndex(event.key, index, tabs.length);
    if (target === null) return;
    event.preventDefault();
    const tab = tabs[target];
    if (!tab) return;
    onChange(tab.id);
    refs.current[target]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn(
        "flex [scrollbar-width:none] gap-1 overflow-x-auto rounded-full border border-purple-200 bg-white p-1",
        className,
      )}
    >
      {tabs.map((tab, index) => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            ref={(node) => {
              refs.current[index] = node;
            }}
            id={tabId(base, tab.id)}
            role="tab"
            type="button"
            aria-selected={active}
            aria-controls={panelId(base, tab.id)}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => handleKey(event, index)}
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
            <span className="relative">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
