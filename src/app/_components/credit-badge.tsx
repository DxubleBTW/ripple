"use client";

import { motion } from "motion/react";

import { CountUp } from "~/app/_components/ui/count-up";
import { api } from "~/trpc/react";

export function CreditBadge() {
  const { data, isPending, isError } = api.credit.getBalance.useQuery();

  return (
    <span className="text-ink flex h-[2.9rem] items-center overflow-hidden rounded-[4px] bg-white font-bold whitespace-nowrap shadow-[inset_0_-4px_0_var(--color-tan)]">
      <motion.b
        // A new balance makes the count jump.
        key={data}
        initial={{ y: -8, scale: 1.2 }}
        animate={{ y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 380, damping: 14 }}
        className="bg-crimson font-display grid h-full min-w-[2.9rem] place-items-center px-2 text-xl font-extrabold text-white tabular-nums shadow-[inset_0_-4px_0_var(--color-deep)]"
      >
        {isPending || isError ? (
          <span>{isError ? "?" : "…"}</span>
        ) : (
          <CountUp value={data} duration={0.8} />
        )}
      </motion.b>
      <span className="px-3">credits</span>
    </span>
  );
}
