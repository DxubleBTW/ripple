"use client";

import { CountUp } from "~/app/_components/ui/count-up";
import { api } from "~/trpc/react";

export function CreditBadge() {
  const { data, isPending, isError } = api.credit.getBalance.useQuery();

  return (
    <span className="text-paper bg-slate-lit flex h-10 items-center gap-1.5 rounded-lg px-3.5 font-semibold whitespace-nowrap tabular-nums">
      {isPending || isError ? (
        <span>{isError ? "?" : "…"}</span>
      ) : (
        <CountUp value={data} duration={0.8} />
      )}
      credits
    </span>
  );
}
