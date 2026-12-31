"use client";

import { CountUp } from "~/app/_components/ui/count-up";
import { api } from "~/trpc/react";

export function CreditBadge() {
  const { data, isPending, isError } = api.credit.getBalance.useQuery();

  return (
    <span
      className="inline-flex items-center gap-2 rounded-full bg-purple-100 px-3 py-2 text-sm font-bold text-purple-900"
      title="Your credit balance"
    >
      <span aria-hidden className="relative flex size-2.5">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-purple-500 opacity-70" />
        <span className="relative inline-flex size-2.5 rounded-full bg-purple-600" />
      </span>
      {isPending || isError ? (
        <span>{isError ? "–" : "…"}</span>
      ) : (
        <CountUp value={data} duration={0.8} />
      )}
      <span className="hidden font-medium text-purple-900/75 sm:inline">
        credits
      </span>
    </span>
  );
}
