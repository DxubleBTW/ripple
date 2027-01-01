import { localCalendarDay, storedCalendarDay } from "~/lib/gap";

export type FeedItem = {
  id: string;
  kind: "need" | "offer";
  title: string;
  description: string;
  category: string;
  credits: number;
  createdAt: Date;
  neededBy: Date | null;
  ownerId: string;
  ownerName: string | null;
  claimedById: string | null;
  claimedByName: string | null;
};

export const SORTS = ["newest", "urgent", "credits"] as const;
export type Sort = (typeof SORTS)[number];

export const SORT_LABELS: Record<Sort, string> = {
  newest: "Newest",
  urgent: "Urgent",
  credits: "Most credits",
};

const DAY_MS = 86_400_000;

export function daysLeft(neededBy: Date | null, today = new Date()) {
  if (!neededBy) return null;
  return Math.round(
    (storedCalendarDay(neededBy) - localCalendarDay(today)) / DAY_MS,
  );
}

export function urgencyLabel(days: number | null) {
  if (days === null) return null;
  if (days < 0) return "Overdue";
  if (days === 0) return "Needed today";
  if (days === 1) return "Needed tomorrow";
  return `Needed in ${days} days`;
}

export function isThisWeek(days: number | null) {
  return days !== null && days <= 7;
}

const rank = (item: FeedItem, today: Date) => {
  return daysLeft(item.neededBy, today) ?? Number.POSITIVE_INFINITY;
};

export function sortItems(items: FeedItem[], sort: Sort, today = new Date()) {
  const copy = [...items];
  if (sort === "credits") {
    return copy.sort(
      (a, b) =>
        b.credits - a.credits || b.createdAt.getTime() - a.createdAt.getTime(),
    );
  }
  if (sort === "urgent") {
    return copy.sort(
      (a, b) =>
        rank(a, today) - rank(b, today) ||
        b.createdAt.getTime() - a.createdAt.getTime(),
    );
  }
  return copy.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export const creditCount = (credits: number) =>
  `${credits} ${credits === 1 ? "credit" : "credits"}`;

export const itemKey = (item: FeedItem) => `${item.kind}-${item.id}`;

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
    return localCalendarDay(today) + days * DAY_MS <= cutoff;
  });
}

export function pickEarners<T extends FeedItem>(
  needs: T[],
  userId: string | null,
  gapDate: Date | null,
  limit = 3,
  today = new Date(),
) {
  const cutoff = gapDate
    ? storedCalendarDay(gapDate)
    : Number.POSITIVE_INFINITY;
  return needs
    .filter((need) => need.kind === "need")
    .filter((need) => need.ownerId !== userId)
    .filter((need) => !need.claimedById || need.claimedById === userId)
    .sort((a, b) => {
      const aDue = rank(a, today);
      const bDue = rank(b, today);
      const aFits =
        aDue !== Number.POSITIVE_INFINITY &&
        localCalendarDay(today) + aDue * DAY_MS <= cutoff;
      const bFits =
        bDue !== Number.POSITIVE_INFINITY &&
        localCalendarDay(today) + bDue * DAY_MS <= cutoff;
      if (aFits !== bFits) return aFits ? -1 : 1;
      return aDue - bDue || b.credits - a.credits;
    })
    .slice(0, limit);
}
