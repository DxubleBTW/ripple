"use client";

import { motion } from "motion/react";

import { cn } from "~/lib/cn";

type HistoryRowProps = {
  index: number;
  title: string;
  meta: string;
  badge?: string;
  amount: string;
  tone: "up" | "down" | "neutral";
  note?: string;
  action?: React.ReactNode;
};

const TONES = {
  up: "text-purple-700",
  down: "text-fuchsia-700",
  neutral: "text-purple-950/80",
};

export function HistoryRow({
  index,
  title,
  meta,
  badge,
  amount,
  tone,
  note,
  action,
}: HistoryRowProps) {
  return (
    <motion.li
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{
        delay: Math.min(index, 8) * 0.05,
        duration: 0.5,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-2xl border border-purple-100 bg-white px-5 py-4 transition duration-300 hover:translate-x-1 hover:border-purple-300 hover:shadow-lg hover:shadow-purple-500/10"
    >
      <div className="min-w-0 flex-1">
        <p className="font-display text-lg font-bold break-words">{title}</p>
        <p className="truncate text-xs text-purple-900/75">{meta}</p>
        {note && <p className="mt-1 text-sm text-purple-950/80">{note}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-3">
        {badge && (
          <span className="rounded-full bg-purple-50 px-3 py-1 text-[11px] font-bold tracking-widest text-purple-800 uppercase">
            {badge}
          </span>
        )}
        <span
          className={cn(
            "font-display text-2xl font-extrabold tabular-nums",
            TONES[tone],
          )}
        >
          {amount}
        </span>
      </div>
      {action && <div className="flex w-full justify-end">{action}</div>}
    </motion.li>
  );
}
