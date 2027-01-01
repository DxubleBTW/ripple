"use client";

import { useRefresh } from "~/app/_components/feed/use-refresh";
import { type FeedItem } from "~/lib/feed";
import { api } from "~/trpc/react";

export function useClaim(item: FeedItem) {
  const refresh = useRefresh();
  const callbacks = {
    onSuccess: () => void refresh.all(),
    onError: () => void refresh.lists(),
  };
  const need = api.need.claim.useMutation(callbacks);
  const offer = api.offer.claim.useMutation(callbacks);
  const active = item.kind === "need" ? need : offer;

  return {
    claim: () => active.mutate({ id: item.id }),
    pending: active.isPending,
    done: active.isSuccess,
    error: active.error?.message,
    settled: need.data?.settled === true,
    contact: need.data?.contact ?? null,
  };
}
