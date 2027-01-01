"use client";

import { CountUp } from "~/app/_components/ui/count-up";
import { api } from "~/trpc/react";

export function CreditBadge() {
  const { data, isPending, isError } = api.credit.getBalance.useQuery();

  return (
    <span className="bg-lily text-water flex h-10 items-center gap-1.5 rounded-[1.3rem_1.1rem_1.2rem_1.35rem] px-3.5 font-semibold whitespace-nowrap tabular-nums">
      {isPending || isError ? (
        <span>{isError ? "?" : "…"}</span>
      ) : (
        <CountUp value={data} duration={0.8} />
      )}
      credits
    </span>
  );
}
