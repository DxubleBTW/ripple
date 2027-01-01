"use client";

import { motion } from "motion/react";

import { Coins } from "~/app/_components/ui/coins";
import { cn } from "~/lib/cn";

export type RowTone = "up" | "down" | "neutral";

type HistoryRowProps = {
  index: number;
  title: string;
  meta: string;
  badge?: string;
  coins: number;
  held?: boolean;
  amount: string;
  tone: RowTone;
  note?: string;
  action?: React.ReactNode;
};

const TONES: Record<RowTone, string> = {
  up: "text-violet-deep",
  down: "text-debt",
  neutral: "text-ink",
};

const DRIFT: Record<RowTone, number> = { up: -70, down: 70, neutral: 0 };

export function HistoryRow({
  index,
  title,
  meta,
  badge,
  coins,
  held,
  amount,
  tone,
  note,
  action,
}: HistoryRowProps) {
  const delay = Math.min(index, 8) * 0.07;

  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay,
        type: "spring",
        stiffness: 260,
        damping: 26,
        layout: { type: "spring", stiffness: 420, damping: 36 },
      }}
      className="surface-elevated p-gutter overflow-hidden rounded-3xl"
    >
      <div className="gap-cozy flex items-start justify-between">
        <div className="min-w-0">
          <p className="font-display text-xl leading-tight font-bold break-words">
            {title}
          </p>
          <p className="mt-hair text-base">{meta}</p>
        </div>
        <p
          className={cn(
            "font-display shrink-0 text-3xl leading-none font-extrabold tabular-nums",
            TONES[tone],
          )}
        >
          {amount}
        </p>
      </div>
      {note && <p className="mt-tight text-base break-words">{note}</p>}
      <div className="mt-snug gap-snug flex flex-wrap items-center justify-between">
        <motion.div
          initial={{ x: DRIFT[tone], opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{
            delay: delay + 0.15,
            type: "spring",
            stiffness: 180,
            damping: 18,
          }}
        >
          <Coins count={coins} held={held} />
        </motion.div>
        {badge && (
          <p className="bg-lilac px-snug py-hair rounded-full text-sm font-semibold">
            {held ? `${badge}, credits in escrow` : badge}
          </p>
        )}
      </div>
      {action && <div className="mt-cozy sm:max-w-xs">{action}</div>}
    </motion.li>
  );
}
