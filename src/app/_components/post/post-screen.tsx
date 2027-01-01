"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { CategoryChips } from "~/app/_components/post/category-chips";
import { CreditStepper } from "~/app/_components/post/credit-stepper";
import type { LineupProps } from "~/app/_components/scene/lineup-scene";
import { Lineup } from "~/app/_components/scene/scenes";
import { Button } from "~/app/_components/ui/button";
import { Field, fieldClass } from "~/app/_components/ui/field";
import { FormError } from "~/app/_components/ui/states";
import { DATE_ONLY, todayInput } from "~/lib/aid-form";
import { type Category } from "~/lib/categories";
import { lookOf, PROP_FOR } from "~/lib/looks";
import { firstName } from "~/lib/marks";
import { postSchema } from "~/lib/schemas";
import { api } from "~/trpc/react";

type Kind = "need" | "offer";

const COPY = {
  need: {
    heading: "What do you need?",
    title: "A Calc II study session before Friday",
    details: "What, where and when",
    submit: "Post it",
  },
  offer: {
    heading: "What can you give?",
    title: "My Orgo textbook for the term",
    details: "What they get, and when you’re free",
    submit: "Offer it",
  },
} as const;

type PostScreenProps = { kind: Kind; name: string };

export function PostScreen({ kind, name }: PostScreenProps) {
  const copy = COPY[kind];
  const router = useRouter();
  const utils = api.useUtils();
  const balance = api.credit.getBalance.useQuery(undefined, {
    enabled: kind === "need",
  });

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category>("tutoring");
  const [credits, setCredits] = useState(3);
  const [cash, setCash] = useState("");
  const [neededBy, setNeededBy] = useState("");
  const [contact, setContact] = useState("");
  const [problem, setProblem] = useState<string>();

  const onSuccess = ({ id }: { id: string }) => {
    void utils.need.invalidate();
    void utils.offer.invalidate();
    void utils.credit.invalidate();
    router.push(`/board?post=${kind}-${id}`);
  };
  const createNeed = api.need.create.useMutation({ onSuccess });
  const createOffer = api.offer.create.useMutation({ onSuccess });
  const active = kind === "need" ? createNeed : createOffer;
  const max = kind === "need" ? balance.data : undefined;

  const cashValue = cash.trim() === "" ? null : Math.round(Number(cash));

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = postSchema.safeParse({
      title,
      description,
      category,
      credits,
      cashValue,
    });
    if (!parsed.success) {
      setProblem(parsed.error.issues[0]?.message);
      return;
    }
    if (neededBy && !DATE_ONLY.test(neededBy)) {
      setProblem("Pick a valid date.");
      return;
    }
    if (max !== undefined && credits > max) {
      setProblem(`You have ${max} credits to spend.`);
      return;
    }
    setProblem(undefined);
    if (kind === "offer") {
      createOffer.mutate(parsed.data);
      return;
    }
    createNeed.mutate({
      ...parsed.data,
      neededBy: neededBy ? new Date(`${neededBy}T00:00:00Z`) : null,
      contact: contact.trim() || null,
    });
  };

  const scene = useMemo<LineupProps>(
    () => ({
      people: [
        {
          key: "you",
          name: firstName(name),
          look: { ...lookOf(name), prop: PROP_FOR[category] },
        },
      ],
      pose: "group",
      focus: "you",
      cheer: 0,
      far: 7.4,
    }),
    [name, category],
  );

  return (
    <main id="main" className="pt-24 pb-20 md:pt-32">
      <form
        onSubmit={submit}
        className="wrap grid gap-x-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
      >
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h1 className="display head-xl">{copy.heading}</h1>
          <label className="bg-crimson relative mt-5 block rounded-[5px] p-5 text-white md:mt-7 md:p-7">
            <span className="sr-only">Title</span>
            <textarea
              rows={2}
              value={title}
              maxLength={80}
              placeholder={copy.title}
              onChange={(e) => setTitle(e.target.value.replace(/\n/g, " "))}
              className="display block w-full resize-none bg-transparent text-[1.75rem] leading-[1.1] outline-none placeholder:text-white placeholder:opacity-75 md:text-4xl"
            />
            <svg
              aria-hidden
              viewBox="0 0 40 30"
              className="text-crimson absolute top-[calc(100%-2px)] left-1/2 h-7 w-10 -translate-x-1/2"
            >
              <path d="M0 0h40L20 30Z" fill="currentColor" />
            </svg>
          </label>
          <div className="relative mt-3 h-64 lg:h-[calc(100svh-31rem)] lg:min-h-72">
            <Lineup scene={scene} />
          </div>
        </div>

        <div className="mt-6 space-y-7 lg:mt-0">
          <Field label="Details">
            <textarea
              className={fieldClass}
              rows={4}
              value={description}
              maxLength={500}
              placeholder={copy.details}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>
          <Field label="Kind of help" group>
            <CategoryChips value={category} onChange={setCategory} />
          </Field>
          <Field
            label="Credits"
            hint={max === undefined ? undefined : `You have ${max} credits`}
            group
          >
            <CreditStepper value={credits} onChange={setCredits} max={max} />
          </Field>
          {kind === "need" && (
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="When" hint="Optional">
                <input
                  type="date"
                  min={todayInput()}
                  className={fieldClass}
                  value={neededBy}
                  onChange={(e) => setNeededBy(e.target.value)}
                />
              </Field>
              <Field label="How to reach you" hint="Only for your helper">
                <input
                  className={fieldClass}
                  value={contact}
                  maxLength={120}
                  placeholder="Email or a meeting spot"
                  onChange={(e) => setContact(e.target.value)}
                />
              </Field>
            </div>
          )}
          <details className="rounded-[4px] bg-white px-5 py-3">
            <summary className="min-h-11 content-center font-bold">
              What would this cost off campus?
            </summary>
            <div className="pt-2 pb-3">
              <Field label="Rough price" hint="Optional, in dollars">
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={1000}
                  className={fieldClass}
                  value={cash}
                  placeholder="40"
                  onChange={(e) => setCash(e.target.value)}
                />
              </Field>
              <p className="text-dim mt-2">
                Nobody pays this. It only feeds the estimate on Borrow less.
              </p>
            </div>
          </details>
          <FormError>{problem ?? active.error?.message}</FormError>
          <Button
            type="submit"
            disabled={active.isPending || active.isSuccess}
            icon="check"
            className="w-full"
          >
            {active.isPending || active.isSuccess ? "Posting" : copy.submit}
          </Button>
        </div>
      </form>
    </main>
  );
}
