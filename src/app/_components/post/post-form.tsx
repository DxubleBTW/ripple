"use client";

import { motion } from "motion/react";
import { useState } from "react";

import { Arrow, Button } from "~/app/_components/ui/button";
import { CardPreview } from "~/app/_components/post/card-preview";
import { CreditStepper } from "~/app/_components/post/credit-stepper";
import { CategoryChips } from "~/app/_components/post/category-chips";
import { Field, fieldClass } from "~/app/_components/ui/field";
import { type Category } from "~/lib/categories";
import { DATE_ONLY } from "~/lib/aid-form";
import { postSchema, type PostInput } from "~/lib/schemas";

export type PostExtras = { neededBy: Date | null; contact: string | null };

const SAMPLES = {
  need: {
    title: "Calc II study session before Friday",
    details:
      "What, where, when. The more specific, the faster someone says yes.",
  },
  offer: {
    title: "Airport rides on Friday afternoons",
    details: "What you can do, when you are free, and where to meet.",
  },
};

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
  const samples = withNeedFields ? SAMPLES.need : SAMPLES.offer;

  return (
    <form
      onSubmit={handleSubmit}
      className="surface-elevated gap-roomy p-gutter md:p-panel lg:gap-panel grid rounded-[2rem] lg:grid-cols-[1.4fr_1fr] lg:items-start"
    >
      <div className="space-y-roomy min-w-0">
        <Field label="Title">
          <input
            className={fieldClass}
            value={title}
            maxLength={80}
            placeholder={samples.title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </Field>

        <Field label="Details">
          <textarea
            className={fieldClass}
            rows={4}
            value={description}
            maxLength={500}
            placeholder={samples.details}
            onChange={(e) => setDescription(e.target.value)}
          />
        </Field>

        <Field label="Category" group>
          <CategoryChips value={category} onChange={setCategory} />
        </Field>

        <Field label="Credit cost" hint={creditHint} group>
          <CreditStepper
            value={credits}
            onChange={setCredits}
            max={maxCredits}
          />
        </Field>

        {withNeedFields && (
          <div className="gap-gutter grid sm:grid-cols-2">
            <Field label="Needed by" hint="Optional">
              <input
                type="date"
                className={fieldClass}
                value={neededBy}
                onChange={(e) => setNeededBy(e.target.value)}
              />
            </Field>
            <Field label="How to reach you" hint="Helper only">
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
      </div>

      <div className="space-y-gutter min-w-0 lg:sticky lg:top-24">
        <CardPreview
          kind={withNeedFields ? "need" : "offer"}
          title={title}
          category={category}
          credits={credits}
          neededBy={neededBy}
        />

        {error && (
          <motion.p
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            role="alert"
            className="bg-debt-tint text-debt-deep px-cozy py-snug rounded-2xl text-base font-medium"
          >
            {error}
          </motion.p>
        )}

        <Button type="submit" disabled={isPending} size="lg" className="w-full">
          {isPending ? "Posting" : submitLabel} {!isPending && <Arrow />}
        </Button>
      </div>
    </form>
  );
}
