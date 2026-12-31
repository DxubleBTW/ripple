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
};

const TONES = {
  up: "text-purple-600",
  down: "text-fuchsia-600",
  neutral: "text-purple-950/70",
};

export function HistoryRow({
  index,
  title,
  meta,
  badge,
  amount,
  tone,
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
      className="group flex items-center justify-between gap-4 rounded-2xl border border-purple-100 bg-white px-5 py-4 transition duration-300 hover:translate-x-1 hover:border-purple-300 hover:shadow-lg hover:shadow-purple-500/10"
    >
      <div className="min-w-0">
        <p className="font-display truncate text-lg font-bold">{title}</p>
        <p className="truncate text-xs text-purple-900/55">{meta}</p>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        {badge && (
          <span className="rounded-full bg-purple-50 px-3 py-1 text-[11px] font-bold tracking-widest text-purple-700 uppercase">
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
    </motion.li>
  );
}
