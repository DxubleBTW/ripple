"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useRef, useSyncExternalStore } from "react";

import { stoneStyle } from "~/app/_components/ui/stone";
import { cn } from "~/lib/cn";
import { categoryLabel } from "~/lib/categories";
import { daysLeft, urgencyLabel, type FeedItem } from "~/lib/feed";
import { formatMoney } from "~/lib/gap";
import { rippleOf, soonerLabel, type Loan } from "~/lib/ripple";

const MIN = 158;
const MAX = 236;

const sizeOf = (credits: number) =>
  Math.round(MIN + (Math.min(credits, 14) / 14) * (MAX - MIN));

/** Bigger stones are worth more credits. Phones get two to a row. */
const sizeStyle = (credits: number) => {
  const size = sizeOf(credits);
  const scale = size / MAX;
  return {
    width: `min(${size}px, ${(36 + scale * 11).toFixed(1)}vw)`,
    aspectRatio: "1 / 0.92",
  };
};

const creditWord = (n: number) => `${n} ${n === 1 ? "credit" : "credits"}`;

/** The one line that says why this favor matters to the person reading. */
export function worthLine(item: FeedItem, loan: Loan | null) {
  if (item.kind === "need") return `Earn ${creditWord(item.credits)}`;
  if (!item.cashValue) return creditWord(item.credits);
  if (!loan) return `Keeps ${formatMoney(item.cashValue)}`;
  return `Loan ${soonerLabel(rippleOf(item.cashValue, loan).days)} shorter`;
}

function Face({ item, loan }: { item: FeedItem; loan: Loan | null }) {
  const due = urgencyLabel(daysLeft(item.neededBy));
  return (
    <span className="flex size-full flex-col items-center justify-center px-[13%] text-center">
      <span className="line-clamp-4 text-[0.95rem] leading-[1.15] font-semibold break-words md:text-[1.05rem]">
        {item.title}
      </span>
      <span className="display mt-1.5 text-[1.05rem] leading-tight md:text-xl">
        {worthLine(item, loan)}
      </span>
      {due && (
        <span className="mt-1 hidden text-sm leading-tight md:block">
          {due}
        </span>
      )}
    </span>
  );
}

const faceStyle = (item: FeedItem, onSky?: boolean) => ({
  ...stoneStyle(item.id, item.category),
  ...sizeStyle(item.credits),
  ...(onSky &&
    item.category === "ride" && { "--stone": "var(--color-sky-pale)" }),
});

const describe = (item: FeedItem) =>
  `${item.kind === "need" ? "Needs help" : "Offers help"}: ${item.title}, ${categoryLabel(item.category)}, ${creditWord(item.credits)}`;

export function StoneLink({
  item,
  loan,
  onSky,
}: {
  item: FeedItem;
  loan: Loan;
  onSky?: boolean;
}) {
  return (
    <motion.div
      whileHover={{ y: -8, rotate: 2 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 320, damping: 16 }}
    >
      <Link
        href="/board"
        aria-label={describe(item)}
        style={faceStyle(item, onSky)}
        className={cn("stone block", item.kind === "offer" && "stone-vein")}
      >
        <Face item={item} loan={loan} />
      </Link>
    </motion.div>
  );
}

const FINE = "(hover: hover) and (pointer: fine)";
const watchPointer = (notify: () => void) => {
  const query = window.matchMedia(FINE);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};

type StoneButtonProps = {
  item: FeedItem;
  loan: Loan | null;
  sinking: boolean;
  onOpen: () => void;
  onRelease: (point: { x: number; y: number }) => void;
};

export function StoneButton({
  item,
  loan,
  sinking,
  onOpen,
  onRelease,
}: StoneButtonProps) {
  const dragged = useRef(false);
  // On touch screens dragging would fight the page scroll.
  const canDrag = useSyncExternalStore(
    watchPointer,
    () => window.matchMedia(FINE).matches,
    () => false,
  );

  return (
    <motion.button
      type="button"
      aria-label={describe(item)}
      drag={canDrag}
      dragSnapToOrigin
      dragElastic={0.7}
      whileHover={{ scale: 1.05, rotate: 2 }}
      whileTap={{ scale: 0.95 }}
      whileDrag={{ scale: 1.1, zIndex: 20 }}
      animate={
        sinking
          ? { scale: 0.15, opacity: 0, rotate: 90 }
          : { scale: 1, opacity: 1, rotate: 0 }
      }
      initial={{ scale: 0.4, opacity: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 18 }}
      onDragStart={() => {
        dragged.current = true;
      }}
      onDragEnd={(event) => {
        if ("clientX" in event) {
          onRelease({ x: event.clientX, y: event.clientY });
        }
      }}
      onClick={() => {
        if (!dragged.current) onOpen();
        dragged.current = false;
      }}
      style={faceStyle(item)}
      className={cn("stone", item.kind === "offer" && "stone-vein")}
    >
      <Face item={item} loan={loan} />
    </motion.button>
  );
}
