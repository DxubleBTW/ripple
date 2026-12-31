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

export type Tone = {
  dot: string;
  bubble: string;
  chip: string;
  ink: string;
  card: string;
  hex: string;
};

export const CATEGORY_TONES: Record<Category, Tone> = {
  tutoring: {
    dot: "bg-tone-tutoring",
    bubble: "bg-tone-tutoring",
    chip: "bg-purple-100 text-purple-900",
    ink: "text-purple-800",
    card: "from-purple-100/80 border-purple-200",
    hex: "#8b3cf0",
  },
  ride: {
    dot: "bg-tone-ride",
    bubble: "bg-tone-ride",
    chip: "bg-cyan-100 text-cyan-900",
    ink: "text-cyan-800",
    card: "from-cyan-100/80 border-cyan-200",
    hex: "#0e8aa8",
  },
  textbook: {
    dot: "bg-tone-textbook",
    bubble: "bg-tone-textbook",
    chip: "bg-orange-100 text-orange-900",
    ink: "text-orange-800",
    card: "from-orange-100/80 border-orange-200",
    hex: "#c2570c",
  },
  notes: {
    dot: "bg-tone-notes",
    bubble: "bg-tone-notes",
    chip: "bg-pink-100 text-pink-900",
    ink: "text-pink-800",
    card: "from-pink-100/80 border-pink-200",
    hex: "#d4337f",
  },
  other: {
    dot: "bg-tone-other",
    bubble: "bg-tone-other",
    chip: "bg-indigo-100 text-indigo-900",
    ink: "text-indigo-800",
    card: "from-indigo-100/80 border-indigo-200",
    hex: "#4f5bd5",
  },
};

export const categoryTone = (value: string) =>
  CATEGORY_TONES[value as Category] ?? CATEGORY_TONES.other;
