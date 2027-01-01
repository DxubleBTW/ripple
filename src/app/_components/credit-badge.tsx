"use client";

import { CountUp } from "~/app/_components/ui/count-up";
import { api } from "~/trpc/react";

export function CreditBadge() {
  const { data, isPending, isError } = api.credit.getBalance.useQuery();

  return (
    <span className="bg-blush flex h-10 items-center gap-1.5 rounded-full px-3.5 font-bold whitespace-nowrap tabular-nums">
      {isPending || isError ? (
        <span>{isError ? "?" : "…"}</span>
      ) : (
        <CountUp value={data} duration={0.8} />
      )}
      credits
    </span>
  );
}
