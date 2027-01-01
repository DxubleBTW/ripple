"use client";

import { useMemo } from "react";

import { type FeedItem } from "~/lib/feed";
import { api } from "~/trpc/react";

type Row = {
  id: string;
  title: string;
  description: string;
  category: string;
  credits: number;
  cashValue: number | null;
  createdAt: Date;
  createdBy: { id: string; name: string | null };
};

type NeedRow = Row & {
  neededBy: Date | null;
  claimedById: string | null;
  claimedBy: { id: string; name: string | null } | null;
};

const fromNeed = (row: NeedRow): FeedItem => ({
  id: row.id,
  kind: "need",
  title: row.title,
  description: row.description,
  category: row.category,
  credits: row.credits,
  cashValue: row.cashValue,
  createdAt: row.createdAt,
  neededBy: row.neededBy,
  ownerId: row.createdBy.id,
  ownerName: row.createdBy.name,
  claimedById: row.claimedById,
  claimedByName: row.claimedBy?.name ?? null,
});

const fromOffer = (row: Row): FeedItem => ({
  id: row.id,
  kind: "offer",
  title: row.title,
  description: row.description,
  category: row.category,
  credits: row.credits,
  cashValue: row.cashValue,
  createdAt: row.createdAt,
  neededBy: null,
  ownerId: row.createdBy.id,
  ownerName: row.createdBy.name,
  claimedById: null,
  claimedByName: null,
});

export function useFeed() {
  const needs = api.need.getAll.useQuery();
  const offers = api.offer.getAll.useQuery();

  const items = useMemo(
    () => [
      ...(needs.data ?? []).map(fromNeed),
      ...(offers.data ?? []).map(fromOffer),
    ],
    [needs.data, offers.data],
  );

  return {
    items,
    isError: needs.isError || offers.isError,
    isPending: needs.isPending || offers.isPending,
    refetch: () => {
      void needs.refetch();
      void offers.refetch();
    },
  };
}
