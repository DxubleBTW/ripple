"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";

import { StoneButton } from "~/app/_components/feed/stone-button";
import { StoneSheet } from "~/app/_components/feed/stone-sheet";
import { useFeed } from "~/app/_components/feed/use-feed";
import { Pond, type PondHandle } from "~/app/_components/pond/pond";
import { ButtonLink } from "~/app/_components/ui/button";
import { EmptyState, ErrorState, Loading } from "~/app/_components/ui/states";
import { grain } from "~/app/_components/ui/stone";
import { Filter } from "~/app/_components/ui/tabs";
import { FILTER_LABELS, FILTERS, type CategoryFilter } from "~/lib/categories";
import { itemKey, sortItems, type FeedItem } from "~/lib/feed";
import { toLoan } from "~/lib/ripple";
import { api } from "~/trpc/react";

const KINDS = [
  { id: "all", label: "Everyone" },
  { id: "need", label: "Needs help" },
  { id: "offer", label: "Offers help" },
] as const;

type Kind = (typeof KINDS)[number]["id"];

const CATEGORY_OPTIONS = FILTERS.map((id) => ({
  id,
  label: FILTER_LABELS[id],
}));

export function Board({ currentUserId }: { currentUserId: string | null }) {
  const pond = useRef<PondHandle>(null);
  const spots = useRef(new Map<string, HTMLLIElement>());
  const [kind, setKind] = useState<Kind>("all");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [open, setOpen] = useState<FeedItem | null>(null);
  const [sinking, setSinking] = useState<string | null>(null);
  const feed = useFeed();
  const plan = api.aid.get.useQuery(undefined, { enabled: !!currentUserId });
  const loan = useMemo(() => toLoan(plan.data), [plan.data]);

  const items = useMemo(
    () =>
      sortItems(
        feed.items.filter(
          (item) =>
            (kind === "all" || item.kind === kind) &&
            (category === "all" || item.category === category),
        ),
        "urgent",
      ),
    [feed.items, kind, category],
  );

  // The open water follows the stones whenever the set changes.
  const layoutKey = items.map(itemKey).join() + String(feed.isPending);
  useEffect(() => {
    const timers = [60, 620].map((ms) =>
      window.setTimeout(() => pond.current?.refresh(), ms),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [layoutKey]);

  const dropAt = (clientX: number, clientY: number, power: number) => {
    const host = document.getElementById("board");
    if (!host) return;
    const box = host.getBoundingClientRect();
    pond.current?.drop(clientX - box.left, clientY - box.top, power);
  };

  const finish = (item: FeedItem) => {
    const key = itemKey(item);
    window.setTimeout(() => {
      setOpen(null);
      const box = spots.current.get(key)?.getBoundingClientRect();
      if (!box) return;
      const x = box.left + box.width / 2;
      const y = box.top + box.height / 2;
      setSinking(key);
      [1.2, 0.9, 0.6].forEach((power, index) =>
        window.setTimeout(() => dropAt(x, y, power), index * 260),
      );
    }, 1300);
  };

  return (
    <Pond
      ref={pond}
      id="board"
      aria-label="Needs and offers"
      className="min-h-svh px-[clamp(1rem,4vw,3.5rem)] pt-24 pb-32 md:pb-20"
    >
      <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
        <h1 className="display text-[17vw] leading-[0.92] md:text-[clamp(4.5rem,9vw,9rem)]">
          <span data-clear="text">Who</span>{" "}
          <span data-clear="text">needs</span>{" "}
          <span data-clear="text">you?</span>
        </h1>
        <div className="flex min-w-0 flex-col items-start gap-2.5 xl:items-end xl:pb-3">
          <Filter
            label="Show"
            options={KINDS}
            value={kind}
            onChange={setKind}
          />
          <Filter
            label="Category"
            options={CATEGORY_OPTIONS}
            value={category}
            onChange={setCategory}
          />
        </div>
      </div>

      {feed.isError || feed.isPending || items.length === 0 ? (
        <div data-clear="box" className="mx-auto mt-16 max-w-md px-4">
          {feed.isError ? (
            <ErrorState
              message="The board did not load"
              onRetry={feed.refetch}
            />
          ) : feed.isPending ? (
            <Loading label="Reading the pond" />
          ) : (
            <EmptyState
              title="Still water here"
              body="Nobody has posted anything like this yet. Yours can be the first stone in."
            />
          )}
        </div>
      ) : (
        <ul className="mx-auto mt-10 flex max-w-[86rem] flex-wrap items-center justify-center gap-x-[3vw] gap-y-7 md:mt-14 md:gap-x-14 md:gap-y-10">
          <AnimatePresence mode="popLayout">
            {items.map((item) => {
              const key = itemKey(item);
              const nudge = Math.round((grain(item.id, 11) - 0.5) * 44);
              return (
                <motion.li
                  key={key}
                  layout="position"
                  exit={{ opacity: 0, scale: 0.5 }}
                  ref={(node) => {
                    if (node) spots.current.set(key, node);
                    else spots.current.delete(key);
                  }}
                  data-clear="round"
                  data-clear-pad="15"
                  style={{ marginTop: nudge }}
                >
                  <StoneButton
                    item={item}
                    loan={loan}
                    sinking={sinking === key}
                    onOpen={() => setOpen(item)}
                    onRelease={({ x, y }) => dropAt(x, y, 0.9)}
                  />
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}

      <div className="mt-16 flex flex-col items-center gap-6">
        <div
          data-clear="box"
          data-clear-pad="18"
          className="flex flex-wrap justify-center gap-3"
        >
          <ButtonLink href="/needs/new" variant="sun">
            Ask for help
          </ButtonLink>
          <ButtonLink href="/offers/new" variant="line">
            Offer help
          </ButtonLink>
        </div>
        <p
          data-clear="box"
          data-clear-pad="12"
          className="max-w-md text-center"
        >
          Bigger stones carry more credits. A white vein means someone is
          offering.
        </p>
      </div>

      <StoneSheet
        item={open}
        loan={loan}
        currentUserId={currentUserId}
        onClose={() => setOpen(null)}
        onDone={finish}
      />
    </Pond>
  );
}
