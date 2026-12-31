"use client";

import { motion } from "motion/react";
import { useState } from "react";

import { Arrow, Button } from "~/app/_components/ui/button";
import { CreditStepper } from "~/app/_components/post/credit-stepper";
import { CategoryChips } from "~/app/_components/post/category-chips";
import { Field, fieldClass } from "~/app/_components/ui/field";
import { type Category } from "~/lib/categories";
import { DATE_ONLY } from "~/lib/aid-form";
import { postSchema, type PostInput } from "~/lib/schemas";

export type PostExtras = { neededBy: Date | null; contact: string | null };

type PostFormProps = {
  submitLabel: string;
  isPending: boolean;
  serverError?: string;
  withNeedFields?: boolean;
  maxCredits?: number;
  creditHint?: string;
  onSubmit: (input: PostInput, extras: PostExtras) => void;
};

export function PostForm({
  submitLabel,
  isPending,
  serverError,
  withNeedFields,
  maxCredits,
  creditHint,
  onSubmit,
}: PostFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category>("tutoring");
  const [credits, setCredits] = useState(1);
  const [neededBy, setNeededBy] = useState("");
  const [contact, setContact] = useState("");
  const [validationError, setValidationError] = useState<string>();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = postSchema.safeParse({
      title,
      description,
      category,
      credits,
    });
    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message);
      return;
    }
    if (neededBy && !DATE_ONLY.test(neededBy)) {
      setValidationError("Pick a valid needed-by date.");
      return;
    }
    if (withNeedFields && maxCredits !== undefined && credits > maxCredits) {
      setValidationError(`You only have ${maxCredits} credits to spend.`);
      return;
    }
    setValidationError(undefined);
    onSubmit(parsed.data, {
      neededBy: neededBy ? new Date(`${neededBy}T00:00:00Z`) : null,
      contact: contact.trim() || null,
    });
  };

  const error = validationError ?? serverError;

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-[2rem] border border-purple-100 bg-white p-6 shadow-xl shadow-purple-500/10 md:p-9"
    >
      <Field label="Title">
        <input
          className={fieldClass}
          value={title}
          maxLength={80}
          placeholder="Calc II study session before Friday"
          onChange={(e) => setTitle(e.target.value)}
        />
      </Field>

      <Field label="Details">
        <textarea
          className={fieldClass}
          rows={4}
          value={description}
          maxLength={500}
          placeholder="What, where, when. The more specific, the faster someone says yes."
          onChange={(e) => setDescription(e.target.value)}
        />
      </Field>

      <Field label="Category" group>
        <CategoryChips value={category} onChange={setCategory} />
      </Field>

      <Field label="Credit cost" hint={creditHint} group>
        <CreditStepper value={credits} onChange={setCredits} max={maxCredits} />
      </Field>

      {withNeedFields && (
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Needed by" hint="Optional">
            <input
              type="date"
              className={fieldClass}
              value={neededBy}
              onChange={(e) => setNeededBy(e.target.value)}
            />
          </Field>
          <Field label="How to reach you" hint="Shown to your helper only">
            <input
              className={fieldClass}
              value={contact}
              maxLength={120}
              placeholder="Library 2nd floor, or your email"
              onChange={(e) => setContact(e.target.value)}
            />
          </Field>
        </div>
      )}

      {error && (
        <motion.p
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          role="alert"
          className="rounded-2xl bg-fuchsia-50 px-4 py-3 text-sm font-medium text-fuchsia-800"
        >
          {error}
        </motion.p>
      )}

      <Button
        type="submit"
        disabled={isPending}
        className="w-full py-4 text-base"
      >
        {isPending ? "Posting…" : submitLabel} {!isPending && <Arrow />}
      </Button>
    </form>
  );
}
