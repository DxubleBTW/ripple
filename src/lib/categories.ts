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

export type Tone = { solid: string; tint: string; ink: string };

export const CATEGORY_TONES: Record<Category, Tone> = {
  tutoring: {
    solid: "bg-tone-tutoring",
    tint: "bg-tint-tutoring",
    ink: "text-deep-tutoring",
  },
  ride: {
    solid: "bg-tone-ride",
    tint: "bg-tint-ride",
    ink: "text-deep-ride",
  },
  textbook: {
    solid: "bg-tone-textbook",
    tint: "bg-tint-textbook",
    ink: "text-deep-textbook",
  },
  notes: {
    solid: "bg-tone-notes",
    tint: "bg-tint-notes",
    ink: "text-deep-notes",
  },
  other: {
    solid: "bg-tone-other",
    tint: "bg-tint-other",
    ink: "text-deep-other",
  },
};

export const categoryTone = (value: string) =>
  CATEGORY_TONES[value as Category] ?? CATEGORY_TONES.other;
