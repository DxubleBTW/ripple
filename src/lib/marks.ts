import { type Category } from "~/lib/categories";
import { itemKey, type FeedItem } from "~/lib/feed";
import { lookOf, PROP_FOR } from "~/lib/looks";

const WANTS: Record<Category, string> = {
  tutoring: "a tutor",
  ride: "a ride",
  textbook: "a textbook",
  notes: "notes",
  other: "a hand",
};

const GIVES: Record<Category, string> = {
  ...WANTS,
  tutoring: "tutoring",
};

const isCategory = (value: string): value is Category => value in WANTS;

export const firstName = (name: string | null | undefined) =>
  name?.trim().split(" ")[0] ?? "Someone";

/** "needs a ride" or "offers tutoring", to follow a name. */
export function askLine({
  kind,
  category,
}: Pick<FeedItem, "kind" | "category">) {
  const key = isCategory(category) ? category : "other";
  return kind === "need" ? `needs ${WANTS[key]}` : `offers ${GIVES[key]}`;
}

/** A post as a person, carrying something that fits what they asked for. */
export function toMark(item: FeedItem) {
  const key = isCategory(item.category) ? item.category : "other";
  return {
    key: itemKey(item),
    kind: item.kind,
    name: firstName(item.ownerName),
    rest: askLine(item),
    look: { ...lookOf(item.ownerName), prop: PROP_FOR[key] },
    category: item.category,
  };
}

export type Mark = ReturnType<typeof toMark>;
