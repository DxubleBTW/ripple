"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";

import { FeedCard } from "~/app/_components/feed/feed-card";
import { useFeed } from "~/app/_components/feed/use-feed";
import {
  EmptyState,
  ErrorState,
  SkeletonList,
} from "~/app/_components/ui/states";
import { ToggleGroup } from "~/app/_components/ui/toggle-group";
import { FILTER_LABELS, FILTERS, type CategoryFilter } from "~/lib/categories";
import { SORT_LABELS, SORTS, sortItems, type Sort } from "~/lib/feed";

const CATEGORY_OPTIONS = FILTERS.map((id) => ({
  id,
  label: FILTER_LABELS[id],
}));

const SORT_OPTIONS = SORTS.map((id) => ({ id, label: SORT_LABELS[id] }));

export function Board({ currentUserId }: { currentUserId: string | null }) {
  const [filter, setFilter] = useState<CategoryFilter>("all");
  const [sort, setSort] = useState<Sort>("newest");
  const feed = useFeed();

  const visible = useMemo(() => {
    const filtered =
      filter === "all"
        ? feed.items
        : feed.items.filter((item) => item.category === filter);
    return sortItems(filtered, sort);
  }, [feed.items, filter, sort]);

  return (
    <section id="board" className="wrap scroll-mt-24 py-16 md:py-24">
      <div className="flex flex-col gap-6">
        <h2 className="font-display text-5xl leading-[0.9] font-extrabold tracking-tighter sm:text-6xl md:text-8xl">
          The board<span className="text-purple-700">.</span>
        </h2>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <ToggleGroup
            label="Filter by category"
            options={CATEGORY_OPTIONS}
            value={filter}
            onChange={setFilter}
            layoutId="board-filter"
          />
          <ToggleGroup
            label="Sort the board"
            options={SORT_OPTIONS}
            value={sort}
            onChange={setSort}
            layoutId="board-sort"
            className="md:ml-auto"
          />
        </div>
      </div>

      <div className="mt-10">
        {feed.isError ? (
          <ErrorState
            message="Could not load the board."
            onRetry={feed.refetch}
          />
        ) : feed.isPending ? (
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
