"use client";

import { api } from "~/trpc/react";

export function useRefresh() {
  const utils = api.useUtils();

  const money = () => {
    void utils.credit.getBalance.invalidate();
    void utils.credit.getTransactions.invalidate();
    void utils.aid.kept.invalidate();
  };

  const lists = () =>
    Promise.all([
      utils.need.getAll.invalidate(),
      utils.need.getMine.invalidate(),
      utils.offer.getAll.invalidate(),
      utils.offer.getMine.invalidate(),
    ]);

  return {
    money,
    lists,
    all: () => {
      money();
      return lists();
    },
    afterDelay: (ms: number) => {
      money();
      window.setTimeout(() => void lists(), ms);
    },
  };
}
