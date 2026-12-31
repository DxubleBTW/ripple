import { z } from "zod";

import { CATEGORIES } from "~/lib/categories";

export const postSchema = z.object({
  title: z.string().trim().min(3, "Title needs at least 3 characters").max(80),
  description: z
    .string()
    .trim()
    .min(10, "Description needs at least 10 characters")
    .max(500),
  category: z.enum(CATEGORIES),
  credits: z.number().int().min(1, "Minimum 1 credit").max(100),
});

export type PostInput = z.infer<typeof postSchema>;
