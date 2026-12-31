"use client";

import { api } from "~/trpc/react";

export function CreditBadge() {
  const { data, isPending, isError } = api.credit.getBalance.useQuery();

  const label = isPending ? "…" : isError ? "–" : data;

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-3 py-1 text-sm font-semibold text-purple-800"
      title="Your credit balance"
    >
      <span aria-hidden className="h-2 w-2 rounded-full bg-purple-600" />
      {label} <span className="font-normal">credits</span>
    </span>
  );
}
