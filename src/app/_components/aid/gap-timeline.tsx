"use client";

import { motion } from "motion/react";

import { formatDate, formatMoney, type GapWeek } from "~/lib/gap";
import { cn } from "~/lib/cn";

export function GapTimeline({ weeks }: { weeks: GapWeek[] }) {
  const peak = Math.max(1, ...weeks.map((week) => Math.abs(week.balance)));

  return (
    <div>
      <ul className="sr-only">
        {weeks.map((week) => (
          <li key={week.index}>
            Week of {formatDate(week.startsOn)}: {formatMoney(week.balance)}
            {week.short ? ", short" : ", covered"}
          </li>
        ))}
      </ul>
      <div
        aria-hidden
        className="flex h-44 items-end gap-1.5 overflow-x-auto pb-1"
      >
        {weeks.map((week) => (
          <motion.div
            key={week.index}
            title={`Week of ${formatDate(week.startsOn)}: ${formatMoney(week.balance)}`}
            initial={{ height: 0 }}
            animate={{
              height: `${Math.max(8, (Math.abs(week.balance) / peak) * 100)}%`,
            }}
            transition={{
              delay: week.index * 0.04,
              duration: 0.7,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={cn(
              "min-w-3 flex-1 rounded-t-lg transition-opacity hover:opacity-70",
              week.short
                ? "bg-gradient-to-t from-fuchsia-600 to-fuchsia-400"
                : "bg-gradient-to-t from-purple-500 to-purple-300",
            )}
          />
        ))}
      </div>
      <div className="mt-3 flex justify-between text-xs font-semibold text-purple-900/80">
        <span>{weeks[0] ? formatDate(weeks[0].startsOn) : ""}</span>
        <span className="flex gap-4">
          <span className="flex items-center gap-1.5">
            <i className="size-2 rounded-full bg-purple-400" /> Covered
          </span>
          <span className="flex items-center gap-1.5">
            <i className="size-2 rounded-full bg-fuchsia-500" /> Short
          </span>
        </span>
        <span>{weeks.at(-1) ? formatDate(weeks.at(-1)!.startsOn) : ""}</span>
      </div>
    </div>
  );
}
