"use client";

import { Coin } from "~/app/_components/ui/coins";
import { CountUp } from "~/app/_components/ui/count-up";
import { api } from "~/trpc/react";

export function CreditBadge() {
  const { data, isPending, isError } = api.credit.getBalance.useQuery();

  return (
    <span
      className="text-ink gap-tight inline-flex items-center text-lg font-bold tabular-nums"
      title="Your credit balance"
    >
      <Coin />
      {isPending || isError ? (
        <span>{isError ? "?" : "..."}</span>
      ) : (
        <CountUp value={data} duration={0.8} />
      )}
      <span className="sr-only text-base font-medium sm:not-sr-only">
        credits
      </span>
    </span>
  );
}
