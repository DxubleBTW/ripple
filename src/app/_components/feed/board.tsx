"use client";

import { useEffect, useMemo, useState } from "react";

import { PostRow } from "~/app/_components/feed/post-row";
import { Ticket } from "~/app/_components/feed/ticket";
import { useFeed } from "~/app/_components/feed/use-feed";
import type { Note, WallProps } from "~/app/_components/scene/wall-world";
import { WorldView } from "~/app/_components/scene/world-view";
import { ButtonLink } from "~/app/_components/ui/button";
import { Icon } from "~/app/_components/ui/icons";
import { EmptyState, ErrorState, Loading } from "~/app/_components/ui/states";
import { Filter } from "~/app/_components/ui/tabs";
import { FILTER_LABELS, FILTERS, type CategoryFilter } from "~/lib/categories";
import { itemKey, sortItems, type FeedItem } from "~/lib/feed";
import { askLine, firstName } from "~/lib/marks";

const loadWall = () =>
  import("~/app/_components/scene/wall-world").then((m) => m.createWall);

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

const PER_WALL = { tall: 9, wide: 12 };

const toNote = (item: FeedItem): Note => ({
  key: itemKey(item),
  kind: item.kind,
  who: `${firstName(item.ownerName)} ${askLine(item)}`,
  title: item.title,
  credits: item.credits,
});

/** True when the screen is taller than it is wide. */
function useTall() {
  const [tall, setTall] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(orientation: portrait)");
    const read = () => setTall(query.matches);
    read();
    query.addEventListener("change", read);
    return () => query.removeEventListener("change", read);
  }, []);
  return tall;
}

type BoardProps = { currentUserId: string | null; start: string | null };

export function Board({ currentUserId, start }: BoardProps) {
  const [kind, setKind] = useState<Kind>("all");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [openKey, setOpenKey] = useState<string | null>(start);
  /** An answered post leaves the feed. Its ticket stays up until you look away. */
  const [answered, setAnswered] = useState<FeedItem | null>(null);
  const [asList, setAsList] = useState(false);
  const [flat, setFlat] = useState(false);
  const [page, setPage] = useState(0);
  const tall = useTall();
  const feed = useFeed();

  const items = useMemo(
    () =>
      sortItems(feed.items, "urgent")
        // Your own posts go last.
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

  const size = tall ? PER_WALL.tall : PER_WALL.wide;
  const pages = Math.max(1, Math.ceil(items.length / size));
  const opened = items.findIndex((item) => itemKey(item) === openKey);
  const shown =
    opened >= 0 ? Math.floor(opened / size) : Math.min(page, pages - 1);

  const notes = useMemo(
    () => items.slice(shown * size, (shown + 1) * size).map(toNote),
    [items, shown, size],
  );
  const open =
    items[opened] ??
    (answered && itemKey(answered) === openKey ? answered : null);
  const scene = useMemo<WallProps>(
    () => ({ notes, open: openKey, onOpen: setOpenKey }),
    [notes, openKey],
  );

  const list = asList || flat;
  const ready = !feed.isError && !feed.isPending;
  const close = () => {
    setPage(shown);
    setOpenKey(null);
  };
  const pick = (next: () => void) => {
    next();
    setPage(0);
    setOpenKey(null);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenKey(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const ticket = open && (
    <Ticket
      key={itemKey(open)}
      item={open}
      currentUserId={currentUserId}
      onDone={(item) => {
        setAnswered(item);
        window.setTimeout(
          () => setOpenKey((key) => (key === itemKey(item) ? null : key)),
          3200,
        );
      }}
      onClose={close}
    />
  );

  const filters = (
    <div className="space-y-2">
      <Filter
        even
        label="Show"
        options={KINDS}
        value={kind}
        onChange={(value) => pick(() => setKind(value))}
      />
      {list && (
        <Filter
          label="Category"
          options={CATEGORY_OPTIONS}
          value={category}
          onChange={(value) => pick(() => setCategory(value))}
        />
      )}
    </div>
  );

  const post = (
    <div className="pick-row">
      {/* The phone menu already has Ask. */}
      <ButtonLink href="/needs/new" icon="plus" className="max-md:hidden">
        Ask for help
      </ButtonLink>
      <ButtonLink href="/offers/new" variant="quiet" icon="plus">
        Offer help
      </ButtonLink>
    </div>
  );

  const swap = !flat && (
    <button
      type="button"
      className="pick"
      onClick={() => {
        setAsList(!asList);
        setOpenKey(null);
        setCategory("all");
      }}
    >
      <Icon name={list ? "pin" : "list"} />
      {list ? "Wall" : "List"}
    </button>
  );

  const nothing = (
    <EmptyState
      title="Nothing up here yet"
      body="Try another filter, or be the first to ask."
    />
  );

  if (list || feed.isError) {
    return (
      <section className="wrap min-h-svh pt-(--top) pb-24">
        <h1 className="display head-xl">Take one off the wall</h1>
        {feed.isError ? (
          <ErrorState message="The board did not load" onRetry={feed.refetch} />
        ) : (
          <>
            <div className="mt-6 flex flex-wrap items-start justify-between gap-3">
              {filters}
              {swap}
            </div>
            {!ready ? (
              <Loading label="Loading posts" />
            ) : items.length === 0 ? (
              nothing
            ) : (
              <ul className="mt-7 grid items-start gap-3 lg:grid-cols-2">
                {items.map((item) => {
                  const key = itemKey(item);
                  return (
                    <li key={key}>
                      {key === openKey ? (
                        ticket
                      ) : (
                        <PostRow
                          item={item}
                          active={false}
                          onOpen={() => setOpenKey(key)}
                        />
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
            <div className="mt-9">{post}</div>
          </>
        )}
      </section>
    );
  }

  return (
    <section
      data-stage
      aria-label="The board"
      className="bg-ink relative h-svh min-h-[34rem] overflow-clip"
    >
      {ready && (
        <WorldView load={loadWall} scene={scene} onFail={() => setFlat(true)} />
      )}
      <div className="over">
        <div data-head hidden={!!open} className="over-head">
          <h1 className="display head-xl block-head bg-crimson">
            Take one off the wall
          </h1>
        </div>
        {!ready && (
          <div className="grid h-full place-items-center text-white">
            <Loading label="Pinning up notes" />
          </div>
        )}
        {ready && items.length === 0 && (
          <div className="grid h-full place-items-center px-6 text-white">
            {nothing}
          </div>
        )}
        <div data-foot className="over-foot">
          {ticket ?? (
            <div className="space-y-2.5">
              {filters}
              <div className="flex flex-wrap items-center gap-2">
                {post}
                {swap}
                {pages > 1 && (
                  <button
                    type="button"
                    className="pick"
                    onClick={() => setPage((shown + 1) % pages)}
                  >
                    More
                    <Icon name="go" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
        {/* The same notes as buttons, for keyboards and screen readers. */}
        <ul className="sr-only" aria-label="Notes">
          {notes.map((note) => (
            <li key={note.key}>
              <button
                type="button"
                className="pointer-events-auto"
                onClick={() => setOpenKey(note.key)}
              >
                {note.who}: {note.title}, {note.credits} credits
              </button>
            </li>
          ))}
        </ul>
        <p aria-live="polite" className="sr-only">
          {open ? `${firstName(open.ownerName)}: ${open.title}` : ""}
        </p>
      </div>
    </section>
  );
}
