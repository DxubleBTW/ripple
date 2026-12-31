"use client";

import { useMemo } from "react";

import { FeedCard, type FeedItem } from "~/app/_components/feed-card";
import {
  FeedEmpty,
  FeedError,
  FeedSkeleton,
} from "~/app/_components/feed-states";
import { api } from "~/trpc/react";

export function Feed() {
  const needs = api.need.getAll.useQuery();
  const offers = api.offer.getAll.useQuery();

  const items = useMemo<FeedItem[]>(() => {
    const toItem =
      (kind: FeedItem["kind"]) =>
      (row: {
        id: string;
        title: string;
        description: string;
        category: string;
        credits: number;
        createdAt: Date;
        createdBy: { name: string | null };
      }): FeedItem => ({
        id: row.id,
        kind,
        title: row.title,
        description: row.description,
        category: row.category,
        credits: row.credits,
        createdAt: row.createdAt,
        authorName: row.createdBy.name,
      });

    return [
      ...(needs.data ?? []).map(toItem("need")),
      ...(offers.data ?? []).map(toItem("offer")),
    ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }, [needs.data, offers.data]);

  if (needs.isError || offers.isError) {
    return (
      <FeedError
        onRetry={() => {
          void needs.refetch();
          void offers.refetch();
        }}
      />
    );
  }

  if (needs.isPending || offers.isPending) return <FeedSkeleton />;
  if (items.length === 0) return <FeedEmpty />;

  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <FeedCard key={`${item.kind}-${item.id}`} item={item} />
      ))}
    </ul>
  );
}
