export const CATEGORIES = [
  "tutoring",
  "ride",
  "textbook",
  "notes",
  "other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  tutoring: "Tutoring",
  ride: "Ride",
  textbook: "Textbook",
  notes: "Notes",
  other: "Other",
};

export const FILTER_LABELS: Record<Category | "all", string> = {
  all: "All",
  tutoring: "Tutoring",
  ride: "Rides",
  textbook: "Textbooks",
  notes: "Notes",
  other: "Other",
};

export const FILTERS = ["all", ...CATEGORIES] as const;

export type CategoryFilter = (typeof FILTERS)[number];

export const categoryLabel = (value: string) =>
  CATEGORY_LABELS[value as Category] ?? "Other";

// Each category is a different painted river stone.
const CATEGORY_STONES: Record<Category, string> = {
  tutoring: "var(--color-lily)",
  ride: "var(--color-sky)",
  textbook: "var(--color-clay)",
  notes: "var(--color-yolk)",
  other: "var(--color-pebble)",
};

export const categoryStone = (value: string) =>
  CATEGORY_STONES[value as Category] ?? CATEGORY_STONES.other;
