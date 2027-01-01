"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { PostCard } from "~/app/_components/feed/post-card";
import { PostRow } from "~/app/_components/feed/post-row";
import { useFeed } from "~/app/_components/feed/use-feed";
import type { LineupProps } from "~/app/_components/scene/lineup-scene";
import { Lineup } from "~/app/_components/scene/scenes";
import { ButtonLink } from "~/app/_components/ui/button";
import { ArrowIcon } from "~/app/_components/ui/icons";
import { EmptyState, ErrorState, Loading } from "~/app/_components/ui/states";
import { Filter } from "~/app/_components/ui/tabs";
import { FILTER_LABELS, FILTERS, type CategoryFilter } from "~/lib/categories";
import { itemKey, sortItems } from "~/lib/feed";
import { toMark } from "~/lib/marks";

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

const arrow =
  "border-ink hover:bg-blush flex size-12 items-center justify-center rounded-full border-2 bg-white transition-transform duration-200 ease-(--ease-spring) hover:scale-105 active:scale-90";

type BoardProps = { currentUserId: string | null; start: string | null };

export function Board({ currentUserId, start }: BoardProps) {
  const [kind, setKind] = useState<Kind>("all");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [chosen, setChosen] = useState<string | null>(start);
  const [cheer, setCheer] = useState(0);
  const stage = useRef<HTMLElement>(null);
  const feed = useFeed();

  const items = useMemo(
    () =>
      sortItems(feed.items, "urgent")
        // Your own posts wait at the end of the line.
        .sort(
          (a, b) =>
            Number(a.ownerId === currentUserId) -
            Number(b.ownerId === currentUserId),
        )
        .filter(
          (item) =>
            (kind === "all" || item.kind === kind) &&
            (category === "all" || item.category === category),
        ),
    [feed.items, kind, category, currentUserId],
  );
  const found = items.findIndex((item) => itemKey(item) === chosen);
  const index = Math.max(0, found);
  const current = items[index];
  const focus = current ? itemKey(current) : null;

  const people = useMemo(() => items.map(toMark), [items]);
  const scene = useMemo<LineupProps>(
    () => ({ people, pose: "row", focus, cheer, far: 9.2, onFocus: setChosen }),
    [people, focus, cheer],
  );

  const go = (by: number) => {
    const next = items[(index + by + items.length) % items.length];
    if (next) setChosen(itemKey(next));
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest("input, textarea, select")) return;
      if (event.key === "ArrowRight") go(1);
      if (event.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <>
      <section
        ref={stage}
        aria-label="People on the board"
        className="relative pt-20 md:pt-24"
      >
        <div className="wrap relative z-10 flex flex-col items-center gap-4 text-center">
          <h1 className="display head-xl text-crimson max-md:text-[2.3rem]">
            Who needs you?
          </h1>
          <Filter
            label="Show"
            options={KINDS}
            value={kind}
            onChange={setKind}
          />
        </div>

        {feed.isError ? (
          <div className="wrap">
            <ErrorState
              message="The board did not load"
              onRetry={feed.refetch}
            />
          </div>
        ) : feed.isPending ? (
          <div className="h-[70svh]">
            <Loading label="Calling everyone over" />
          </div>
        ) : !current ? (
          <div className="wrap flex justify-center text-center">
            <EmptyState
              title="Nobody here yet"
              body="Try another filter, or be the first to ask."
            />
          </div>
        ) : (
          <>
            <div className="relative -mt-4 h-[32svh] min-h-52 md:-mt-3 md:h-[40svh]">
              <Lineup scene={scene} />
            </div>
            <div className="wrap relative z-10 grid max-w-5xl grid-cols-2 items-center gap-3 md:grid-cols-[auto_minmax(0,1fr)_auto] md:gap-5">
              <div
                aria-live="polite"
                className="col-span-2 md:order-2 md:col-span-1"
              >
                <PostCard
                  wide
                  key={focus}
                  item={current}
                  currentUserId={currentUserId}
                  onDone={() => setCheer((value) => value + 1)}
                />
              </div>
              <button
                type="button"
                aria-label="Previous person"
                onClick={() => go(-1)}
                className={`${arrow} justify-self-end md:order-1`}
              >
                <ArrowIcon className="rotate-180" />
              </button>
              <button
                type="button"
                aria-label="Next person"
                onClick={() => go(1)}
                className={`${arrow} md:order-3`}
              >
                <ArrowIcon />
              </button>
            </div>
          </>
        )}
      </section>

      <section aria-label="Everyone" className="wrap py-16 md:py-24">
        <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-center">
          <h2 className="display head-lg">Or pick from the list</h2>
          <Filter
            label="Category"
            options={CATEGORY_OPTIONS}
            value={category}
            onChange={setCategory}
          />
        </div>
        <ul className="mt-7 grid gap-3 lg:grid-cols-2">
          {items.map((item) => {
            const key = itemKey(item);
            return (
              <li key={key}>
                <PostRow
                  item={item}
                  active={key === focus}
                  onOpen={() => {
                    setChosen(key);
                    stage.current?.scrollIntoView();
                  }}
                />
              </li>
            );
          })}
        </ul>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/needs/new">Ask for help</ButtonLink>
          <ButtonLink href="/offers/new" variant="quiet">
            Offer help
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
