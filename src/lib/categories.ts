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

export const categoryLabel = (value: string) =>
  CATEGORY_LABELS[value as Category] ?? "Other";
