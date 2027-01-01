import { z } from "zod";

import { CATEGORIES } from "~/lib/categories";

export const MAX_CASH_VALUE = 1000;

export const postSchema = z.object({
  title: z.string().trim().min(3, "Title needs at least 3 characters").max(80),
  description: z
    .string()
    .trim()
    .min(10, "Description needs at least 10 characters")
    .max(500),
  category: z.enum(CATEGORIES),
  credits: z.number().int().min(1, "Minimum 1 credit").max(100),
  cashValue: z
    .number()
    .int("Use whole dollars")
    .min(0)
    .max(MAX_CASH_VALUE, `Keep the cash price under $${MAX_CASH_VALUE}`)
    .nullable()
    .default(null),
});

export const needSchema = postSchema.extend({
  neededBy: z.date().nullable().default(null),
  contact: z
    .string()
    .trim()
    .max(120, "Keep contact details under 120 characters")
    .nullable()
    .default(null),
});

export type PostInput = z.output<typeof postSchema>;
export type NeedInput = z.input<typeof needSchema>;

export const idSchema = z.object({ id: z.string().min(1).max(40) });
