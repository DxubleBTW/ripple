"use client";

import { motion } from "motion/react";
import { useId } from "react";

import { Coin } from "~/app/_components/ui/coins";
import { cn } from "~/lib/cn";

const DISHES = ["You", "Held", "Helper", "Their gap"];
const COINS = [0, 1, 2, 3];

export function EscrowTrack({ at }: { at: number }) {
  const id = useId();

  return (
    <div aria-hidden className="gap-tight md:gap-cozy grid grid-cols-4">
      {DISHES.map((dish, index) => (
        <div key={dish} className="text-center">
          <div
            className={cn(
              "gap-hair md:gap-tight mx-auto grid aspect-square w-full max-w-28 grid-cols-[auto_auto] place-content-center rounded-full border-2",
              index === at
                ? "bg-violet-deep border-coin shadow-elevated"
                : "border-dashed border-white/60",
            )}
          >
            {index === at &&
              COINS.map((coin) => (
                <motion.span
                  key={coin}
                  layoutId={`${id}-${coin}`}
                  className="flex"
                  transition={{
                    type: "spring",
                    stiffness: 160,
                    damping: 18,
                    delay: coin * 0.07,
                  }}
                >
                  <Coin small />
                </motion.span>
              ))}
          </div>
          <p className="mt-tight text-sm font-semibold md:text-base">{dish}</p>
        </div>
      ))}
    </div>
  );
}
