import { type Category } from "~/lib/categories";

/** One path per kind of help, shared by the page and the signs in 3D. */
const PATHS: Record<Category, string> = {
  ride: "M3 16v-4l2-5h14l2 5v4zM3 12h18M6 16v3M18 16v3",
  tutoring: "M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5",
  textbook: "M5 4h13v16H6a2 2 0 0 1-2-2V5M4 18a2 2 0 0 1 2-2h12M9 8h5",
  notes: "M6 3h9l4 4v14H6zM9 10h7M9 14h7M9 18h4",
  other: "M4 9l8-5 8 5v9l-8 4-8-4zM4 9l8 4 8-4M12 13v9",
};

export const categoryIcon = (category: string) =>
  PATHS[category as Category] ?? PATHS.other;
