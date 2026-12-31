import { CATEGORIES } from "~/lib/categories";
import { daysLeft, type FeedItem } from "~/lib/feed";
import { localCalendarDay, storedCalendarDay } from "~/lib/gap";

export const HORIZON_DAYS = 10;

const DATED = { from: 5, to: 60 };
const ANYTIME = { from: 66, to: 77 };
const OFFERS = { from: 83, to: 95 };

export type PondNode = {
  key: string;
  item: FeedItem;
  x: number;
  y: number;
  size: number;
};

export const itemKey = (item: FeedItem) => `${item.kind}-${item.id}`;

export function unit(text: string, salt: number) {
  let hash = 2166136261 ^ salt;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return ((hash >>> 0) % 10000) / 10000;
}

const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

export function dayToX(days: number) {
  const clamped = Math.min(HORIZON_DAYS, Math.max(0, days));
  return lerp(DATED.from, DATED.to, clamped / HORIZON_DAYS);
}

export function gapToX(gapDate: Date | null, today = new Date()) {
  if (!gapDate) return null;
  const days =
    (storedCalendarDay(gapDate) - localCalendarDay(today)) / 86_400_000;
  if (days < 0 || days > HORIZON_DAYS) return null;
  return dayToX(days);
}

export function bubbleSize(credits: number) {
  return 42 + Math.min(credits, 12) * 3.5;
}

export function layoutPond(items: FeedItem[], today = new Date()): PondNode[] {
  return items.map((item) => {
    const lane = Math.max(0, CATEGORIES.indexOf(item.category as never));
    const y = 22 + lane * 16 + (unit(item.id, 2) - 0.5) * 6;
    const days = daysLeft(item.neededBy, today);

    let x: number;
    if (item.kind === "offer") {
      x = lerp(OFFERS.from, OFFERS.to, unit(item.id, 1));
    } else if (days === null) {
      x = lerp(ANYTIME.from, ANYTIME.to, unit(item.id, 1));
    } else {
      x = dayToX(days) + (unit(item.id, 3) - 0.5) * 3;
    }

    return {
      key: itemKey(item),
      item,
      x,
      y,
      size: bubbleSize(item.credits),
    };
  });
}

export function beforeGap(
  items: FeedItem[],
  gapDate: Date | null,
  userId: string | null,
  today = new Date(),
) {
  if (!gapDate) return [];
  const cutoff = storedCalendarDay(gapDate);
  return items.filter((item) => {
    if (item.kind !== "need" || item.ownerId === userId) return false;
    if (item.claimedById && item.claimedById !== userId) return false;
    const days = daysLeft(item.neededBy, today);
    if (days === null) return false;
    return localCalendarDay(today) + days * 86_400_000 <= cutoff;
  });
}
