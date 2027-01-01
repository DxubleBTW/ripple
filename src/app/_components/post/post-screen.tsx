"use client";

import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { CategoryChips } from "~/app/_components/post/category-chips";
import { CreditStepper } from "~/app/_components/post/credit-stepper";
import { Button } from "~/app/_components/ui/button";
import { Field, fieldClass } from "~/app/_components/ui/field";
import { FormError } from "~/app/_components/ui/states";
import { stoneStyle } from "~/app/_components/ui/stone";
import { DATE_ONLY, todayInput } from "~/lib/aid-form";
import { type Category } from "~/lib/categories";
import { cn } from "~/lib/cn";
import { rippleOf, soonerLabel, toLoan } from "~/lib/ripple";
import { postSchema } from "~/lib/schemas";
import { api } from "~/trpc/react";

type Kind = "need" | "offer";

const COPY = {
  need: {
    heading: "What do you need?",
    lead: "Your credits are held until the help happens. Cancel before then and you get them all back.",
    title: "Calc II study session before Friday",
    details: "What, where and when. Clear asks get a faster yes.",
    cashLabel: "What would this cost you in cash?",
    submit: "Post it",
  },
  offer: {
    heading: "What can you give?",
    lead: "An hour of tutoring, a spare seat, last semester’s textbook. Classmates pay you in credits.",
    title: "Organic Chemistry textbook for the term",
    details: "What they get, and when you are free.",
    cashLabel: "What does this cost elsewhere?",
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
  const plan = api.aid.get.useQuery();
  const loan = toLoan(plan.data);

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

  const scale = 0.74 + (Math.min(credits, 14) / 14) * 0.26;
  const days =
    loan && cashValue && kind === "need"
      ? soonerLabel(rippleOf(cashValue, loan).days)
      : null;

  return (
    <main
      id="main"
      className={cn(
        "min-h-svh pt-28 pb-32 md:pt-36 md:pb-24",
        kind === "need" ? "bg-sky" : "bg-lily",
      )}
    >
      <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h1 className="display head-xl">{copy.heading}</h1>
          <p className="mt-5 max-w-md text-lg">{copy.lead}</p>
          <div
            aria-hidden
            className="mt-8 flex h-60 items-center justify-center md:h-96 lg:justify-start"
          >
            <motion.div
              animate={{ scale }}
              transition={{ type: "spring", stiffness: 260, damping: 14 }}
              style={{
                ...stoneStyle(`new-${kind}`, category),
                ...(kind === "need" &&
                  category === "ride" && {
                    "--stone": "var(--color-sky-pale)",
                  }),
                ...(kind === "offer" &&
                  category === "tutoring" && {
                    "--stone": "var(--color-lily-pale)",
                  }),
              }}
              className={cn(
                "stone flex aspect-[1/0.9] w-64 flex-col items-center justify-center px-9 text-center transition-colors duration-300 md:w-88",
                kind === "offer" && "stone-vein",
              )}
            >
              <span className="line-clamp-4 text-lg leading-tight font-semibold break-words md:text-2xl">
                {title.trim() || "Your stone"}
              </span>
              <span className="display mt-2 text-2xl md:text-4xl">
                {credits} {credits === 1 ? "credit" : "credits"}
              </span>
              {days && <span className="mt-1">Loan {days} shorter</span>}
            </motion.div>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-7 lg:pt-3">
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
            label="Price"
            hint={max === undefined ? undefined : `You have ${max} credits`}
            group
          >
            <CreditStepper value={credits} onChange={setCredits} max={max} />
          </Field>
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
