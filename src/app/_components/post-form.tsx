"use client";

import { useState } from "react";

import { CATEGORIES, CATEGORY_LABELS, type Category } from "~/lib/categories";
import { postSchema, type PostInput } from "~/lib/schemas";

type PostFormProps = {
  heading: string;
  submitLabel: string;
  isPending: boolean;
  serverError?: string;
  onSubmit: (input: PostInput) => void;
};

const fieldClass =
  "w-full rounded-xl border border-purple-200 bg-white px-3 py-2.5 text-base outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-200";

export function PostForm({
  heading,
  submitLabel,
  isPending,
  serverError,
  onSubmit,
}: PostFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category>("tutoring");
  const [credits, setCredits] = useState("1");
  const [validationError, setValidationError] = useState<string>();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = postSchema.safeParse({
      title,
      description,
      category,
      credits: Number(credits),
    });
    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message);
      return;
    }
    setValidationError(undefined);
    onSubmit(parsed.data);
  };

  const error = validationError ?? serverError;

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-purple-100 bg-white p-5 shadow-sm"
    >
      <h1 className="text-2xl font-extrabold tracking-tight">{heading}</h1>

      <label className="block space-y-1">
        <span className="text-sm font-semibold">Title</span>
        <input
          className={fieldClass}
          value={title}
          maxLength={80}
          onChange={(e) => setTitle(e.target.value)}
        />
      </label>

      <label className="block space-y-1">
        <span className="text-sm font-semibold">Description</span>
        <textarea
          className={fieldClass}
          rows={4}
          value={description}
          maxLength={500}
          onChange={(e) => setDescription(e.target.value)}
        />
      </label>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block space-y-1">
          <span className="text-sm font-semibold">Category</span>
          <select
            className={fieldClass}
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
          >
            {CATEGORIES.map((value) => (
              <option key={value} value={value}>
                {CATEGORY_LABELS[value]}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-semibold">Credit cost</span>
          <input
            className={fieldClass}
            type="number"
            inputMode="numeric"
            min={1}
            max={100}
            value={credits}
            onChange={(e) => setCredits(e.target.value)}
          />
        </label>
      </div>

      {error && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-full bg-purple-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-purple-700 disabled:opacity-60"
      >
        {isPending ? "Posting…" : submitLabel}
      </button>
    </form>
  );
}
