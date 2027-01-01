"use client";

import { AnimatePresence } from "motion/react";
import { useEffect, useMemo, useState } from "react";

import { type Spotlight } from "~/app/_components/feed/spotlight";
import { SwipeCard, type Exit } from "~/app/_components/feed/swipe-card";
import { Button } from "~/app/_components/ui/button";
import { CloseIcon, UndoIcon } from "~/app/_components/ui/icons";
import { canClaim, dealOrder } from "~/lib/deck";
import { creditCount, itemKey, type FeedItem } from "~/lib/feed";

type DeckProps = {
  items: FeedItem[];
  currentUserId: string | null;
  spotlight: Spotlight | null;
  onClaim: (item: FeedItem) => void;
  renderCard: (item: FeedItem) => React.ReactNode;
};

const roundClass =
  "text-ink surface-elevated hover:bg-haze ease-spring flex size-14 shrink-0 items-center justify-center rounded-full transition-transform duration-[120ms] active:scale-90 disabled:pointer-events-none disabled:opacity-40";

const claimLabel = (item?: FeedItem) =>
  item?.kind === "offer" ? "Claim it" : "I got you";

const statusFor = (queue: FeedItem[]) => {
  const top = queue[0];
  if (!top) return "No cards left.";
  const left = queue.length === 1 ? "1 card" : `${queue.length} cards`;
  return `${top.title}, ${creditCount(top.credits)}. ${left} left.`;
};

function EmptyDeck({ onDeal }: { onDeal: () => void }) {
  return (
    <div className="border-ink/40 text-ink p-roomy flex h-full flex-col items-center justify-center rounded-[1.75rem] border-2 border-dashed text-center">
      <p className="font-display text-3xl font-extrabold">
        That is the whole deck.
      </p>
      <p className="mt-tight text-base">
        Deal it again, or post what you need.
      </p>
      <Button
        type="button"
        variant="dark"
        className="mt-gutter"
        onClick={onDeal}
      >
        Deal again
      </Button>
    </div>
  );
}

export function Deck({
  items,
  currentUserId,
  spotlight,
  onClaim,
  renderCard,
}: DeckProps) {
  const [skipped, setSkipped] = useState<string[]>([]);
  const [returned, setReturned] = useState<string | null>(null);
  const [exit, setExit] = useState<Exit>({ side: -1, speed: 0 });
  const lead = spotlight?.key;

  useEffect(() => {
    if (!spotlight) return;
    setSkipped((current) => current.filter((key) => key !== spotlight.key));
  }, [spotlight]);

  const dealt = useMemo(() => {
    const order = dealOrder(items, currentUserId);
    return [
      ...order.filter((item) => itemKey(item) === lead),
      ...order.filter((item) => itemKey(item) !== lead),
    ];
  }, [items, currentUserId, lead]);
  const queue = dealt.filter((item) => !skipped.includes(itemKey(item)));
  const top = queue[0];
  const claimable = !!top && canClaim(top, currentUserId);

  const skip = (item: FeedItem, speed = 0) => {
    setExit({ side: -1, speed });
    setReturned(null);
    setSkipped((current) => [...current, itemKey(item)]);
  };

  const claim = (item: FeedItem) => {
    setExit({ side: 1, speed: 0 });
    onClaim(item);
  };

  const undo = () => {
    setReturned(skipped.at(-1) ?? null);
    setSkipped((current) => current.slice(0, -1));
  };

  const dealAgain = () => {
    setReturned(null);
    setSkipped([]);
  };

  return (
    <div className="mx-auto max-w-sm">
      <p className="sr-only" role="status">
        {statusFor(queue)}
      </p>
      <div className="mb-section relative h-[25rem]">
        {!top && <EmptyDeck onDeal={dealAgain} />}
        <AnimatePresence initial={false} custom={exit}>
          {queue.slice(0, 3).map((item, depth) => (
            <SwipeCard
              key={itemKey(item)}
              depth={depth}
              claimable={canClaim(item, currentUserId)}
              claimLabel={claimLabel(item)}
              returning={returned === itemKey(item)}
              onSkip={(speed) => skip(item, speed)}
              onClaim={() => claim(item)}
            >
              {renderCard(item)}
            </SwipeCard>
          ))}
        </AnimatePresence>
      </div>

      <div className="gap-snug flex items-center justify-center">
        <button
          type="button"
          className={roundClass}
          aria-label="Undo the last skip"
          disabled={skipped.length === 0}
          onClick={undo}
        >
          <UndoIcon />
        </button>
        <Button
          type="button"
          variant="light"
          size="lg"
          disabled={!top}
          onClick={() => top && skip(top)}
        >
          <CloseIcon /> Skip
        </Button>
        <Button
          type="button"
          variant="dark"
          size="lg"
          className="flex-1"
          disabled={!claimable}
          onClick={() => top && claim(top)}
        >
          {claimLabel(top)}
        </Button>
      </div>
    </div>
  );
}
