"use client";

import { motion } from "motion/react";
import { useRef } from "react";

import { nextIndex } from "~/app/_components/ui/roving";
import { cn } from "~/lib/cn";

type Option<T extends string> = { id: T; label: string };

const shell =
  "flex max-w-full gap-1 overflow-x-auto p-1 [scrollbar-width:none] rounded-[1.6rem_1.45rem_1.7rem_1.5rem] bg-water text-foam w-fit";

const item = (active: boolean) =>
  cn(
    "relative isolate flex min-h-11 shrink-0 items-center px-4 font-semibold transition-colors active:opacity-70",
    active ? "text-water" : "hover:text-yolk",
  );

const Marker = ({ id }: { id: string }) => (
  <motion.span
    layoutId={id}
    className="bg-yolk absolute inset-0 -z-10 rounded-[1.3rem_1.15rem_1.4rem_1.2rem]"
    transition={{ type: "spring", stiffness: 420, damping: 30 }}
  />
);

type TabsProps<T extends string> = {
  tabs: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  idBase: string;
};

export const tabId = (base: string, id: string) => `${base}-tab-${id}`;
export const panelId = (base: string, id: string) => `${base}-panel-${id}`;

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
  idBase,
}: TabsProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKey = (event: React.KeyboardEvent, index: number) => {
    const target = nextIndex(event.key, index, tabs.length);
    const tab = target === null ? undefined : tabs[target];
    if (target === null || !tab) return;
    event.preventDefault();
    onChange(tab.id);
    refs.current[target]?.focus();
  };

  return (
    <div role="tablist" aria-label={label} className={shell}>
      {tabs.map((tab, index) => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            ref={(node) => {
              refs.current[index] = node;
            }}
            id={tabId(idBase, tab.id)}
            role="tab"
            type="button"
            aria-selected={active}
            aria-controls={panelId(idBase, tab.id)}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => handleKey(event, index)}
            className={item(active)}
          >
            {active && <Marker id={idBase} />}
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

type FilterProps<T extends string> = {
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
};

export function Filter<T extends string>({
  options,
  value,
  onChange,
  label,
}: FilterProps<T>) {
  return (
    <div role="group" aria-label={label} className={shell}>
      {options.map((option) => {
        const active = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.id)}
            className={item(active)}
          >
            {active && <Marker id={`filter-${label}`} />}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
