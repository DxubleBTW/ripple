"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { CategoryChips } from "~/app/_components/post/category-chips";
import { CreditStepper } from "~/app/_components/post/credit-stepper";
import type { CrowdProps } from "~/app/_components/scene/crowd-scene";
import { Crowd } from "~/app/_components/scene/scenes";
import { Button } from "~/app/_components/ui/button";
import { Field, fieldClass } from "~/app/_components/ui/field";
import { FormError } from "~/app/_components/ui/states";
import { DATE_ONLY, todayInput } from "~/lib/aid-form";
import { type Category } from "~/lib/categories";
import { postSchema } from "~/lib/schemas";
import { api } from "~/trpc/react";

type Kind = "need" | "offer";

const COPY = {
  need: {
    heading: "What do you need?",
    lead: "Your credits are held until the help happens. Cancel before then and you get them all back.",
    title: "Calc II study session before Friday",
    details: "What, where and when. Clear asks get a faster yes.",
    cashLabel: "What would this cost off campus?",
    submit: "Post it",
  },
  offer: {
    heading: "What can you give?",
    lead: "An hour of tutoring, a spare seat, last semester’s textbook. Classmates spend credits on it and you earn them.",
    title: "Organic Chemistry textbook for the term",
    details: "What they get, and when you are free.",
    cashLabel: "What would this cost off campus?",
    submit: "Offer it",
  },
} as const;

export function PostScreen({ kind }: { kind: Kind }) {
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

  const onSuccess = () => {
    void utils.need.invalidate();
    void utils.offer.invalidate();
    void utils.credit.invalidate();
    router.push("/board");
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

  const said = title.trim();
  const scene = useMemo<CrowdProps>(
    () => ({
      mode: "ask",
      bubble: said || (kind === "need" ? "I could use…" : "I can…"),
      pulse: credits + category.length * 1000,
    }),
    [said, kind, credits, category],
  );

  return (
    <main id="main" className="pb-20 lg:pt-28">
      <div className="wrap grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
        <div className="relative max-lg:-mx-[clamp(1.125rem,4vw,3.5rem)] max-lg:h-[27rem] lg:sticky lg:top-28 lg:h-[calc(100svh-9rem)] lg:min-h-[34rem]">
          <Crowd scene={scene} className="top-[42%] lg:top-[38%]" />
          <div className="from-ink pointer-events-none absolute inset-x-0 top-[42%] h-20 bg-linear-to-b to-transparent lg:top-[38%]" />
          <div className="from-ink pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t to-transparent" />
          <div className="relative max-lg:px-[clamp(1.125rem,4vw,3.5rem)] max-lg:pt-20">
            <h1 className="display head-xl">{copy.heading}</h1>
            <p className="text-dim mt-3 max-w-md lg:mt-5 lg:text-lg">
              {copy.lead}
            </p>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-7">
          <Field label="Title">
            <input
              className={fieldClass}
              value={title}
              maxLength={80}
              placeholder={copy.title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </Field>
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
              <Field label="Needed by" hint="Optional">
                <input
                  type="date"
                  min={todayInput()}
                  className={fieldClass}
                  value={neededBy}
                  onChange={(e) => setNeededBy(e.target.value)}
                />
              </Field>
              <Field label="How to reach you" hint="Only your helper sees it">
                <input
                  className={fieldClass}
                  value={contact}
                  maxLength={120}
                  placeholder="Email or a place to meet"
                  onChange={(e) => setContact(e.target.value)}
                />
              </Field>
            </div>
          )}
          <div>
            <Field label={copy.cashLabel} hint="Optional, in dollars">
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
            <p className="text-dim mt-2 text-sm">
              Nobody pays this and it isn&rsquo;t shown on the board. It only
              feeds the estimate on the Borrow less page.
            </p>
          </div>
          <FormError>{problem ?? active.error?.message}</FormError>
          <Button
            type="submit"
            disabled={active.isPending || active.isSuccess}
            className="w-full"
          >
            {active.isPending || active.isSuccess ? "Posting" : copy.submit}
          </Button>
        </form>
      </div>
    </main>
  );
}
