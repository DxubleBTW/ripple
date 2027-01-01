"use client";

import { useRef } from "react";

import { nextIndex } from "~/app/_components/ui/roving";

type Option<T extends string> = { id: T; label: string };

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
    <div role="tablist" aria-label={label} className="pick-row">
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
            className="pick"
          >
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
  /** Shares one row equally on a phone. */
  even?: boolean;
};

export function Filter<T extends string>({
  options,
  value,
  onChange,
  label,
  even,
}: FilterProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`pick-row ${even ? "max-md:grid max-md:grid-cols-3 max-md:[&_.pick]:px-3 max-md:[&_.pick]:text-[0.9375rem] max-md:[&_.pick]:whitespace-nowrap" : ""}`}
    >
      {options.map((option) => {
        const active = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.id)}
            className="pick"
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
