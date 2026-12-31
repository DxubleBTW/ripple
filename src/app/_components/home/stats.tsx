"use client";

import { CountUp } from "~/app/_components/ui/count-up";
import { api } from "~/trpc/react";

type StatProps = { label: string; value?: number };

function Stat({ label, value }: StatProps) {
  return (
    <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md transition-colors duration-300 hover:bg-white/15 md:p-6">
      <p className="font-display text-4xl font-extrabold tracking-tight md:text-6xl">
        {value === undefined ? "–" : <CountUp value={value} />}
      </p>
      <p className="mt-1 text-xs font-semibold tracking-widest text-white/60 uppercase">
        {label}
      </p>
    </div>
  );
}

export function Stats() {
  const needs = api.need.getAll.useQuery();
  const offers = api.offer.getAll.useQuery();

  const credits = needs.data?.reduce((sum, need) => sum + need.credits, 0);

  return (
    <div className="mt-14 grid grid-cols-3 gap-3 md:mt-20 md:gap-5">
      <Stat label="Open needs" value={needs.data?.length} />
      <Stat label="Open offers" value={offers.data?.length} />
      <Stat label="Credits up for grabs" value={credits} />
    </div>
  );
}
