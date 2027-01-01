"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

import { Button } from "~/app/_components/ui/button";
import { CountUp } from "~/app/_components/ui/count-up";
import { stoneStyle } from "~/app/_components/ui/stone";

const PRICE = 5;

const STEPS = [
  {
    says: "You need a ride to the airport on Friday. You have 12 credits.",
    action: "Ask for a ride",
  },
  {
    says: "Your 5 credits are held, so whoever helps knows they are real. Change your mind and they come back.",
    action: "Priya taps “I got you”",
  },
  {
    says: "The ride is Priya’s now, and nobody else can take it. She sees how to reach you.",
    action: "Confirm the ride happened",
  },
  {
    says: "You made your flight, so the credits go to Priya. She spends them on your calc notes.",
    action: "Start over",
  },
] as const;

function Bank({
  name,
  credits,
  holding,
}: {
  name: string;
  credits?: number;
  holding: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-col items-center">
      <div className="border-water flex aspect-square w-full max-w-44 items-center justify-center rounded-[48%_52%_54%_46%/52%_47%_53%_48%] border-2 border-dashed p-2">
        {holding && (
          <motion.div
            layoutId="handoff"
            transition={{ type: "spring", stiffness: 190, damping: 19 }}
            style={{
              ...stoneStyle("airport", "ride"),
            }}
            className="stone display flex size-full items-center justify-center text-4xl md:text-6xl"
          >
            {PRICE}
          </motion.div>
        )}
      </div>
      <p className="mt-3 text-center font-semibold">{name}</p>
      <p className="text-center tabular-nums">
        {credits === undefined ? (
          "until it happens"
        ) : (
          <>
            <CountUp value={credits} duration={0.6} /> credits
          </>
        )}
      </p>
    </div>
  );
}

export function Handoff() {
  const [step, setStep] = useState(0);
  const current = STEPS[step] ?? STEPS[0];

  return (
    <section className="bg-yolk py-20 md:py-28">
      <div className="wrap grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div>
          <h2 className="display head-lg">
            Priya only gets paid if you made your flight
          </h2>
          <div className="mt-6 min-h-28 max-w-md text-lg" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={step}
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.18 }}
              >
                {current.says}
              </motion.p>
            </AnimatePresence>
          </div>
          <Button
            className="mt-4"
            onClick={() => setStep((value) => (value + 1) % STEPS.length)}
          >
            {current.action}
          </Button>
        </div>
        <div className="grid grid-cols-3 gap-3 md:gap-6">
          <Bank
            name="You"
            credits={step === 0 ? 12 : 12 - PRICE}
            holding={step === 0}
          />
          <Bank name="Held" holding={step === 1 || step === 2} />
          <Bank
            name="Priya"
            credits={step === 3 ? 20 + PRICE : 20}
            holding={step === 3}
          />
        </div>
      </div>
    </section>
  );
}
