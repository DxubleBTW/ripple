"use client";

import { useEffect, useState } from "react";

import { BoardHeader } from "~/app/_components/feed/board-header";
import { CardBack } from "~/app/_components/feed/card-back";
import { CardFront } from "~/app/_components/feed/card-front";
import { ClaimSheet } from "~/app/_components/feed/claim-sheet";
import { Deck } from "~/app/_components/feed/deck";
import { FlipCard } from "~/app/_components/feed/flip-card";
import { useSpotlight } from "~/app/_components/feed/spotlight";
import { useBoard } from "~/app/_components/feed/use-board";
import {
  EmptyState,
  ErrorState,
  SkeletonList,
} from "~/app/_components/ui/states";
import { useWide } from "~/app/_components/ui/use-wide";
import { FILTER_LABELS, type CategoryFilter } from "~/lib/categories";
import { creditCount, itemKey, type FeedItem, type Sort } from "~/lib/feed";

const cardId = (key: string) => `card-${key}`;

export function Board({ currentUserId }: { currentUserId: string | null }) {
  const [filter, setFilter] = useState<CategoryFilter>("all");
  const [sort, setSort] = useState<Sort>("urgent");
  const [claiming, setClaiming] = useState<FeedItem | null>(null);
  const wide = useWide();
  const spotlight = useSpotlight();
  const { feed, items, early, contacts, needCount, credits } = useBoard(
    currentUserId,
    filter,
    sort,
  );

  useEffect(() => {
    if (!spotlight) return;
    setFilter("all");
    const frame = requestAnimationFrame(() => {
      const card =
        document.getElementById(cardId(spotlight.key)) ??
        document.getElementById("cards");
      card?.scrollIntoView({ block: "center" });
      card?.querySelector("button")?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [spotlight]);

  const renderCard = (item: FeedItem) => (
    <FlipCard
      title={item.title}
      front={
        <CardFront
          item={item}
          currentUserId={currentUserId}
          landsBeforeGap={early.has(itemKey(item))}
        />
      }
      back={
        <CardBack
          item={item}
          currentUserId={currentUserId}
          contact={contacts.get(item.id)}
          inDeck={!wide}
          onClaim={() => setClaiming(item)}
        />
      }
    />
  );

  const hint = wide
    ? "Flip a card to see who is asking."
    : "Swipe right to help, left to skip, tap to flip.";
  const summary =
    feed.isPending || feed.isError
      ? null
      : `${needCount} open ${needCount === 1 ? "need" : "needs"} worth ${creditCount(credits)}. ${hint}`;

  return (
    <section
      id="board"
      className="ground-table text-ink scroll-mt-section py-section md:py-stage overflow-x-clip"
    >
      <div className="wrap">
        <BoardHeader
          summary={summary}
          filter={filter}
          sort={sort}
          onFilter={setFilter}
          onSort={setSort}
        />

        <div id="cards" className="mt-roomy">
          {feed.isError ? (
            <ErrorState
              message="Could not load the board."
              onRetry={feed.refetch}
            />
          ) : feed.isPending ? (
            <SkeletonList
              count={wide ? 6 : 1}
              className="md:grid-cols-2 lg:grid-cols-3 [&>li]:h-[24rem]"
            />
          ) : items.length === 0 ? (
            <EmptyState
              title={
                filter === "all"
                  ? "Nobody is asking yet"
                  : `Nothing under ${FILTER_LABELS[filter]} right now`
              }
              body="Post a need, or offer something you are good at."
              href="/needs/new"
              cta="Post a need"
            />
          ) : wide ? (
            <ul className="gap-gutter grid md:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <li
                  key={itemKey(item)}
                  id={cardId(itemKey(item))}
                  className="h-[24rem]"
                >
                  {renderCard(item)}
                </li>
              ))}
            </ul>
          ) : (
            <Deck
              key={`${filter}-${sort}`}
              items={items}
              currentUserId={currentUserId}
              spotlight={spotlight}
              onClaim={setClaiming}
              renderCard={renderCard}
            />
          )}
        </div>
      </div>
      {claiming && (
        <ClaimSheet
          key={itemKey(claiming)}
          item={claiming}
          signedIn={!!currentUserId}
          onClose={() => setClaiming(null)}
        />
      )}
    </section>
  );
}
