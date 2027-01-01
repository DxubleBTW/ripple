"use client";

import { useCallback, useMemo, useState } from "react";

import { PostRow } from "~/app/_components/feed/post-row";
import { PostSheet } from "~/app/_components/feed/post-sheet";
import { useFeed } from "~/app/_components/feed/use-feed";
import type { CrowdProps } from "~/app/_components/scene/crowd-scene";
import { Crowd } from "~/app/_components/scene/scenes";
import { ButtonLink } from "~/app/_components/ui/button";
import { EmptyState, ErrorState, Loading } from "~/app/_components/ui/states";
import { Filter } from "~/app/_components/ui/tabs";
import { FILTER_LABELS, FILTERS, type CategoryFilter } from "~/lib/categories";
import { itemKey, sortItems, type FeedItem } from "~/lib/feed";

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
  const [kind, setKind] = useState<Kind>("all");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [open, setOpen] = useState<FeedItem | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [paid, setPaid] = useState<CrowdProps["paid"]>(null);
  const feed = useFeed();

  const everyone = useMemo(() => sortItems(feed.items, "urgent"), [feed.items]);
  const fits = useCallback(
    (item: FeedItem) =>
      (kind === "all" || item.kind === kind) &&
      (category === "all" || item.category === category),
    [kind, category],
  );
  const items = useMemo(() => everyone.filter(fits), [everyone, fits]);

  const active = open ? itemKey(open) : hovered;
  const scene = useMemo<CrowdProps>(
    () => ({
      mode: "board",
      active,
      paid,
      marks: everyone.map((item) => ({
        key: itemKey(item),
        name: item.ownerName?.split(" ")[0] ?? "Student",
        kind: item.kind,
        dim: !fits(item),
      })),
      onPick: (key) =>
        setOpen(everyone.find((item) => itemKey(item) === key) ?? null),
    }),
    [active, paid, everyone, fits],
  );

  // Close the post, then show the credits crossing the crowd.
  const finish = (item: FeedItem) => {
    window.setTimeout(() => {
      setOpen(null);
      window.scrollTo({ top: 0 });
      setPaid({
        key: itemKey(item),
        toYou: item.kind === "need",
        credits: item.credits,
      });
    }, 900);
  };

  return (
    <>
      <section className="relative h-[62svh] min-h-96 md:h-[68svh]">
        <Crowd scene={scene} />
        <div className="from-ink pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-t to-transparent" />
        <div className="from-ink pointer-events-none absolute inset-x-0 top-0 h-64 bg-linear-to-b from-55% to-transparent md:h-full md:w-1/2 md:bg-linear-to-r md:from-30%" />
        <div className="wrap pointer-events-none relative pt-20 md:pt-32">
          <h1 className="display head-xl max-w-[8ch] max-md:max-w-none">
            Who needs you?
          </h1>
          <p className="text-dim mt-3 max-w-[34ch] text-base md:mt-5 md:text-lg">
            Red needs a hand. White is offering one. Tap a person to see what
            it&rsquo;s about.
          </p>
        </div>
      </section>

      <section aria-label="Needs and offers" className="wrap relative pb-20">
        <div className="flex flex-col items-start gap-2.5 lg:flex-row lg:justify-between">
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

        {feed.isError ? (
          <ErrorState message="The board did not load" onRetry={feed.refetch} />
        ) : feed.isPending ? (
          <Loading label="Loading the board" />
        ) : items.length === 0 ? (
          <EmptyState
            title="Nobody has posted this yet"
            body="Try another filter, or be the first to ask."
          />
        ) : (
          <ul className="divide-line mt-6 divide-y">
            {items.map((item) => {
              const key = itemKey(item);
              return (
                <li key={key} className="py-1">
                  <PostRow
                    item={item}
                    onOpen={() => setOpen(item)}
                    onHover={(on) => setHovered(on ? key : null)}
                  />
                </li>
              );
            })}
          </ul>
        )}

        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/needs/new">Ask for help</ButtonLink>
          <ButtonLink href="/offers/new" variant="quiet">
            Offer help
          </ButtonLink>
        </div>
      </section>

      <PostSheet
        item={open}
        currentUserId={currentUserId}
        onClose={() => setOpen(null)}
        onDone={finish}
      />
    </>
  );
}
