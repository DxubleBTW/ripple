"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";

import { FeedCard, type FeedItem } from "~/app/_components/feed/feed-card";
import {
  EmptyState,
  ErrorState,
  SkeletonList,
} from "~/app/_components/ui/states";
import { Tabs } from "~/app/_components/ui/tabs";
import { FILTER_LABELS, FILTERS, type CategoryFilter } from "~/lib/categories";
import { api } from "~/trpc/react";

type Row = {
  id: string;
  title: string;
  description: string;
  category: string;
  credits: number;
  createdAt: Date;
  createdBy: { id: string; name: string | null };
};

const toItem =
  (kind: FeedItem["kind"]) =>
  (row: Row): FeedItem => ({
    id: row.id,
    kind,
    title: row.title,
    description: row.description,
    category: row.category,
    credits: row.credits,
    createdAt: row.createdAt,
    ownerId: row.createdBy.id,
    ownerName: row.createdBy.name,
  });

const TABS = FILTERS.map((id) => ({ id, label: FILTER_LABELS[id] }));

export function Board({ currentUserId }: { currentUserId: string | null }) {
  const [filter, setFilter] = useState<CategoryFilter>("all");
  const needs = api.need.getAll.useQuery();
  const offers = api.offer.getAll.useQuery();

  const items = useMemo(
    () =>
      [
        ...(needs.data ?? []).map(toItem("need")),
        ...(offers.data ?? []).map(toItem("offer")),
      ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
    [needs.data, offers.data],
  );

  const visible = useMemo(
    () =>
      filter === "all" ? items : items.filter((i) => i.category === filter),
    [items, filter],
  );

  const retry = () => {
    void needs.refetch();
    void offers.refetch();
  };

  return (
    <section id="board" className="wrap scroll-mt-24 py-16 md:py-24">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <h2 className="font-display text-6xl leading-[0.9] font-extrabold tracking-tighter md:text-8xl">
          The board<span className="text-purple-600">.</span>
        </h2>
        <Tabs
          tabs={TABS}
          value={filter}
          onChange={setFilter}
          layoutId="board-filter"
        />
      </div>

      <div className="mt-10">
        {needs.isError || offers.isError ? (
          <ErrorState message="Could not load the board." onRetry={retry} />
        ) : needs.isPending || offers.isPending ? (
          <SkeletonList count={4} className="md:grid-cols-2" />
        ) : visible.length === 0 ? (
          <EmptyState
            title={
              filter === "all"
                ? "The board is quiet"
                : "Nothing in this category"
            }
            body="Be the first ripple. Post a need or offer something you're good at."
            href="/needs/new"
            cta="Post a need"
          />
        ) : (
          <motion.ul layout className="grid gap-4 md:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {visible.map((item) => (
                <motion.li
                  layout
                  key={`${item.kind}-${item.id}`}
                  initial={{ opacity: 0, scale: 0.92, y: 24 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <FeedCard item={item} currentUserId={currentUserId} />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        )}
      </div>
    </section>
  );
}
