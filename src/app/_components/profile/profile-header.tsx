"use client";

import { AnimatePresence, motion } from "motion/react";

import { Coin } from "~/app/_components/ui/coins";
import { CountUp } from "~/app/_components/ui/count-up";

type ProfileHeaderProps = {
  name: string;
  balance?: number;
  earned: number;
  spent: number;
  held: number;
};

const MAX_COINS = 40;

function CoinTray({ count, held }: { count: number; held?: boolean }) {
  return (
    <div aria-hidden className="gap-tight flex min-h-6 flex-wrap">
      <AnimatePresence>
        {Array.from({ length: Math.min(count, MAX_COINS) }, (_, index) => (
          <motion.span
            key={index}
            className="flex"
            initial={{ y: -60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{
              type: "spring",
              stiffness: 420,
              damping: 20,
              delay: index * 0.025,
            }}
          >
            <Coin held={held} />
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function ProfileHeader({
  name,
  balance,
  earned,
  spent,
  held,
}: ProfileHeaderProps) {
  return (
    <header className="ground-violet pt-stage pb-panel md:pt-crown md:pb-section text-white">
      <div className="wrap">
        <h1 className="font-display tracking-display text-5xl leading-[0.9] font-extrabold break-words md:text-7xl">
          {name}
        </h1>
        <div className="mt-roomy gap-cozy grid md:grid-cols-[1.5fr_1fr]">
          <div className="bg-violet-deep shadow-elevated p-gutter md:p-roomy rounded-[2rem]">
            <h2 className="font-display text-3xl font-bold tabular-nums">
              {balance === undefined ? "..." : <CountUp value={balance} />}{" "}
              credits to spend
            </h2>
            <p className="mt-hair mb-cozy text-base">
              {earned} earned by helping, {spent} spent on help.
            </p>
            <CoinTray count={balance ?? 0} />
          </div>
          <div className="p-gutter md:p-roomy rounded-[2rem] border-2 border-dashed border-white/70">
            <h2 className="font-display text-3xl font-bold tabular-nums">
              <CountUp value={held} /> in escrow
            </h2>
            <p className="mt-hair mb-cozy text-base">
              {held > 0
                ? "Set aside for your open needs until you confirm."
                : "Post a need and its credits wait here."}
            </p>
            <CoinTray count={held} held />
          </div>
        </div>
      </div>
    </header>
  );
}
