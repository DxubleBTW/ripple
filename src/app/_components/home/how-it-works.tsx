"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";

import { panelId, tabId, Tabs } from "~/app/_components/ui/tabs";
import { Reveal } from "~/app/_components/ui/reveal";

const STEPS = [
  {
    id: "post",
    label: "Post",
    title: "Put a price on a favor.",
    body: "Need a tutor, a ride, a used textbook? Name it in credits and add a needed-by date. The credits are held for you, so a helper knows the offer is real.",
    from: "You",
    to: "Held",
    amount: "-4",
  },
  {
    id: "help",
    label: "Help",
    title: "Say \u201CI got you.\u201D",
    body: "Spot a need you can cover and claim it. The poster shares how to reach them, and nobody else can take it while you are on it.",
    from: "Helper",
    to: "Claimed",
    amount: "1 helper",
  },
  {
    id: "confirm",
    label: "Confirm",
    title: "The poster says it happened.",
    body: "When the help is done, the poster confirms and the held credits release to the helper. Nobody can drain your balance by clicking.",
    from: "Held",
    to: "Helper",
    amount: "+4",
  },
  {
    id: "gap",
    label: "Cover the gap",
    title: "Credits meet the calendar.",
    body: "GradBuddy builds your repayment plan, Ripple maps the weeks before aid lands, and the pond lights up the needs you can finish before the gap opens.",
    from: "Gap",
    to: "Smaller",
    amount: "-$180",
  },
] as const;

type StepId = (typeof STEPS)[number]["id"];

function Flow({
  from,
  to,
  amount,
}: {
  from: string;
  to: string;
  amount: string;
}) {
  return (
    <div
      aria-hidden
      className="relative mt-6 flex items-center justify-between rounded-2xl bg-white/80 px-5 py-6"
    >
      <span className="font-display text-lg font-bold text-purple-900">
        {from}
      </span>
      <div className="relative mx-4 h-1 flex-1 rounded-full bg-purple-200">
        <motion.span
          className="font-display absolute -top-4 left-0 rounded-full bg-purple-700 px-3 py-1 text-sm font-extrabold text-white shadow-md"
          animate={{ left: ["0%", "70%"] }}
          transition={{
            duration: 2.2,
            repeat: Infinity,
            repeatDelay: 0.6,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {amount}
        </motion.span>
      </div>
      <span className="font-display text-lg font-bold text-purple-900">
        {to}
      </span>
    </div>
  );
}

export function HowItWorks() {
  const idBase = useId();
  const [step, setStep] = useState<StepId>("post");
  const active = STEPS.find((s) => s.id === step) ?? STEPS[0];

  return (
    <section className="wrap py-20 md:py-28">
      <Reveal>
        <h2 className="font-display max-w-2xl text-4xl leading-[0.95] font-extrabold tracking-tighter sm:text-5xl md:text-7xl">
          A tiny economy that{" "}
          <span className="text-purple-700">runs on kindness.</span>
        </h2>
      </Reveal>

      <div className="mt-10 grid gap-8 lg:grid-cols-[auto_1fr] lg:gap-14">
        <Tabs
          label="How Ripple works"
          idBase={idBase}
          tabs={STEPS}
          value={step}
          onChange={setStep}
          layoutId="how-step"
          className="w-fit max-w-full lg:flex-col lg:rounded-3xl"
        />
        <div
          role="tabpanel"
          id={panelId(idBase, step)}
          aria-labelledby={tabId(idBase, step)}
          tabIndex={0}
          className="rounded-[2rem] border border-purple-200 bg-gradient-to-br from-purple-100 to-white p-6 md:p-9"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <h3 className="font-display text-3xl leading-tight font-extrabold tracking-tight md:text-4xl">
                {active.title}
              </h3>
              <p className="mt-3 max-w-xl text-lg text-purple-950/85">
                {active.body}
              </p>
              <Flow from={active.from} to={active.to} amount={active.amount} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
