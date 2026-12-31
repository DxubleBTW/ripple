"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";

import { FeedCard } from "~/app/_components/feed/feed-card";
import { Pond } from "~/app/_components/feed/pond";
import { useFeed } from "~/app/_components/feed/use-feed";
import {
  EmptyState,
  ErrorState,
  SkeletonList,
} from "~/app/_components/ui/states";
import { ToggleGroup } from "~/app/_components/ui/toggle-group";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  FILTER_LABELS,
  FILTERS,
  categoryTone,
  type CategoryFilter,
} from "~/lib/categories";
import { SORT_LABELS, SORTS, sortItems, type Sort } from "~/lib/feed";
import { computeGap } from "~/lib/gap";
import { beforeGap, itemKey, layoutPond } from "~/lib/pond";
import { api } from "~/trpc/react";

const CATEGORY_OPTIONS = FILTERS.map((id) => ({
  id,
  label: FILTER_LABELS[id],
}));

const SORT_OPTIONS = SORTS.map((id) => ({ id, label: SORT_LABELS[id] }));

const VIEWS = [
  { id: "pond", label: "Pond" },
  { id: "list", label: "List" },
] as const;

type View = (typeof VIEWS)[number]["id"];

function Legend() {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-purple-950/85">
      {CATEGORIES.map((category) => (
        <li key={category} className="flex items-center gap-2">
          <span
            aria-hidden
            className={`size-3 rounded-full ${categoryTone(category).dot}`}
          />
          {CATEGORY_LABELS[category]}
        </li>
      ))}
      <li className="flex items-center gap-2 font-medium">
        <span
          aria-hidden
          className="size-3 rounded-full border-2 border-purple-700 bg-white"
        />
        Offers are hollow
      </li>
    </ul>
  );
}

export function Board({ currentUserId }: { currentUserId: string | null }) {
  const [view, setView] = useState<View>("pond");
  const [filter, setFilter] = useState<CategoryFilter>("all");
  const [sort, setSort] = useState<Sort>("urgent");
  const [picked, setPicked] = useState<string | null>(null);
  const feed = useFeed();
  const aid = api.aid.get.useQuery(undefined, { enabled: !!currentUserId });

  const gapDate = useMemo(() => {
    if (!aid.data) return null;
    const gap = computeGap(aid.data);
    return gap.amount > 0 ? gap.firstGapDate : null;
  }, [aid.data]);

  const filtered = useMemo(
    () =>
      filter === "all"
        ? feed.items
        : feed.items.filter((item) => item.category === filter),
    [feed.items, filter],
  );

  const sorted = useMemo(() => sortItems(filtered, sort), [filtered, sort]);
  const nodes = useMemo(() => layoutPond(sorted), [sorted]);

  const highlighted = useMemo(
    () =>
      new Set(
        beforeGap(filtered, gapDate, currentUserId).map((item) =>
          itemKey(item),
        ),
      ),
    [filtered, gapDate, currentUserId],
  );

  const selectedKey =
    picked && nodes.some((node) => node.key === picked)
      ? picked
      : (nodes[0]?.key ?? null);
  const selected = nodes.find((node) => node.key === selectedKey)?.item;

  const needCount = feed.items.filter((i) => i.kind === "need").length;
  const credits = feed.items
    .filter((i) => i.kind === "need")
    .reduce((sum, i) => sum + i.credits, 0);

  return (
    <section id="board" className="bg-lagoon py-16 md:py-24">
      <div className="wrap">
        <div className="flex flex-col gap-2">
          <h2 className="font-display text-5xl leading-[0.9] font-extrabold tracking-tighter sm:text-6xl md:text-8xl">
            The pond<span className="text-purple-700">.</span>
          </h2>
          {!feed.isPending && !feed.isError && (
            <p className="text-lg text-purple-950/85">
              {needCount} open {needCount === 1 ? "need" : "needs"} worth{" "}
              {credits} credits. Left means sooner, bigger means more credits.
              Tap a bubble.
            </p>
          )}
        </div>

        <div className="mt-8 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <ToggleGroup
            label="Filter by category"
            options={CATEGORY_OPTIONS}
            value={filter}
            onChange={setFilter}
            layoutId="board-filter"
          />
          <div className="flex flex-wrap gap-3 md:ml-auto">
            {view === "list" && (
              <ToggleGroup
                label="Sort the list"
                options={SORT_OPTIONS}
                value={sort}
                onChange={setSort}
                layoutId="board-sort"
              />
            )}
            <ToggleGroup
              label="Choose a view"
              options={VIEWS}
              value={view}
              onChange={setView}
              layoutId="board-view"
            />
          </div>
        </div>

        <div className="mt-6">
          {feed.isError ? (
            <ErrorState
              message="Could not load the board."
              onRetry={feed.refetch}
            />
          ) : feed.isPending ? (
            <SkeletonList count={4} className="md:grid-cols-2" />
          ) : sorted.length === 0 ? (
            <EmptyState
              title={
                filter === "all"
                  ? "The pond is still"
                  : "Nothing in this category"
              }
              body="Be the first ripple. Post a need or offer something you're good at."
              href="/needs/new"
              cta="Post a need"
            />
          ) : view === "pond" ? (
            <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr] lg:items-start">
              <div className="min-w-0 space-y-4">
                <Pond
                  nodes={nodes}
                  selectedKey={selectedKey}
                  highlighted={highlighted}
                  gapDate={gapDate}
                  onSelect={setPicked}
                />
                <Legend />
              </div>
              <div aria-live="polite" className="lg:sticky lg:top-28">
                <AnimatePresence mode="wait" initial={false}>
                  {selected && (
                    <motion.div
                      key={selectedKey}
                      initial={{ opacity: 0, y: 16, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <FeedCard item={selected} currentUserId={currentUserId} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          ) : (
            <motion.ul layout className="grid gap-4 md:grid-cols-2">
              <AnimatePresence mode="popLayout">
                {sorted.map((item) => (
                  <motion.li
                    layout
                    key={itemKey(item)}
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
      </div>
    </section>
  );
}
