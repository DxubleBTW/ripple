"use client";

import { useMemo } from "react";

import { useFeed } from "~/app/_components/feed/use-feed";
import { type CategoryFilter } from "~/lib/categories";
import { canClaim } from "~/lib/deck";
import { beforeGap, itemKey, sortItems, type Sort } from "~/lib/feed";
import { computeGap } from "~/lib/gap";
import { api } from "~/trpc/react";

export function useBoard(
  currentUserId: string | null,
  filter: CategoryFilter,
  sort: Sort,
) {
  const feed = useFeed();
  const enabled = !!currentUserId;
  const aid = api.aid.get.useQuery(undefined, { enabled });
  const mine = api.need.getMine.useQuery(undefined, { enabled });

  const items = useMemo(
    () =>
      sortItems(
        filter === "all"
          ? feed.items
          : feed.items.filter((item) => item.category === filter),
        sort,
      ),
    [feed.items, filter, sort],
  );

  const early = useMemo(() => {
    const gap = aid.data ? computeGap(aid.data) : null;
    const gapDate = gap && gap.amount > 0 ? gap.firstGapDate : null;
    return new Set(beforeGap(feed.items, gapDate, currentUserId).map(itemKey));
  }, [aid.data, feed.items, currentUserId]);

  const contacts = useMemo(
    () => new Map((mine.data ?? []).map((need) => [need.id, need.contact])),
    [mine.data],
  );

  const needs = feed.items.filter(
    (item) => item.kind === "need" && canClaim(item, currentUserId),
  );

  return {
    feed,
    items,
    early,
    contacts,
    needCount: needs.length,
    credits: needs.reduce((sum, need) => sum + need.credits, 0),
  };
}
