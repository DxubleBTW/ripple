"use client";

import { useId, useState } from "react";

import { EscrowTrack } from "~/app/_components/home/escrow-track";
import { panelId, tabId, Tabs } from "~/app/_components/ui/tabs";

const STEPS = [
  {
    id: "post",
    label: "Post",
    at: 0,
    title: "Put a price on a favor.",
    body: "Need a tutor, a ride, a used textbook? Name it in credits and add a needed-by date.",
  },
  {
    id: "help",
    label: "Help",
    at: 1,
    title: "Someone says \u201CI got you.\u201D",
    body: "Your credits are already set aside, so the helper knows the offer is real. Nobody else can take it while they are on it.",
  },
  {
    id: "confirm",
    label: "Confirm",
    at: 2,
    title: "You say it happened.",
    body: "Confirm once the help is done and the held credits go to the helper. Cancel before that and you get them back.",
  },
  {
    id: "gap",
    label: "Gap",
    at: 3,
    title: "Earn before your money runs short.",
    body: "Ripple maps the weeks before aid lands and marks the needs you can finish in time. Those credits cover help you would have paid for.",
  },
] as const;

type StepId = (typeof STEPS)[number]["id"];

export function HowItWorks() {
  const idBase = useId();
  const [step, setStep] = useState<StepId>("post");
  const active = STEPS.find((s) => s.id === step) ?? STEPS[0];

  return (
    <section className="wrap py-section md:py-stage">
      <h2 className="font-display tracking-display max-w-3xl text-5xl leading-[0.92] font-extrabold md:text-7xl">
        Follow four credits across campus
      </h2>
      <Tabs
        label="How Ripple works"
        idBase={idBase}
        tabs={STEPS}
        value={step}
        onChange={setStep}
        layoutId="how-step"
        className="mt-roomy w-fit max-w-full"
      />
      <div
        role="tabpanel"
        id={panelId(idBase, step)}
        aria-labelledby={tabId(idBase, step)}
        tabIndex={0}
        className="ground-violet shadow-elevated mt-cozy gap-roomy p-gutter md:p-panel grid rounded-[2rem] text-white lg:grid-cols-[1fr_1.3fr] lg:items-center"
      >
        <EscrowTrack at={active.at} />
        <div className="min-h-44 lg:order-first">
          <h3 className="font-display tracking-display text-3xl leading-tight font-extrabold md:text-4xl">
            {active.title}
          </h3>
          <p className="mt-snug max-w-xl text-lg">{active.body}</p>
        </div>
      </div>
    </section>
  );
}
