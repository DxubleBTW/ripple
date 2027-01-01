import { type FeedItem } from "~/lib/feed";

export type Swipe = "claim" | "skip" | "stay";

type SwipeInput = {
  offset: number;
  velocity: number;
  width: number;
  claimable: boolean;
};

const FLICK_SPEED = 550;
const FLICK_TRAVEL = 36;
const MAX_TILT = 14;

export const swipeThreshold = (width: number) =>
  Math.min(120, Math.max(64, width * 0.3));

export function decideSwipe({
  offset,
  velocity,
  width,
  claimable,
}: SwipeInput): Swipe {
  const pulled = Math.abs(offset) >= swipeThreshold(width);
  const flicked =
    Math.abs(velocity) >= FLICK_SPEED &&
    Math.abs(offset) >= FLICK_TRAVEL &&
    Math.sign(velocity) === Math.sign(offset);
  const reversed =
    Math.abs(velocity) >= FLICK_SPEED &&
    Math.sign(velocity) !== Math.sign(offset);
  if (reversed || (!pulled && !flicked)) return "stay";
  if (offset < 0) return "skip";
  return claimable ? "claim" : "stay";
}

export const tiltFor = (offset: number) =>
  Math.max(-MAX_TILT, Math.min(MAX_TILT, offset / 14));

const STAMP_START = 16;

export const stampOpacity = (
  offset: number,
  direction: 1 | -1,
  width: number,
) => {
  const travel = swipeThreshold(width) - STAMP_START;
  return Math.max(0, Math.min(1, (offset * direction - STAMP_START) / travel));
};

export const canClaim = (item: FeedItem, userId: string | null) =>
  !item.claimedById && item.ownerId !== userId;

export const dealOrder = (items: FeedItem[], userId: string | null) => [
  ...items.filter((item) => canClaim(item, userId)),
  ...items.filter((item) => !canClaim(item, userId)),
];
