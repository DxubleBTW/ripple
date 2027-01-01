"use client";

import { useId, useMemo } from "react";

import type { TowerProps } from "~/app/_components/scene/tower-scene";
import { Tower } from "~/app/_components/scene/scenes";
import { CountUp } from "~/app/_components/ui/count-up";
import { CheckIcon } from "~/app/_components/ui/icons";
import { cn } from "~/lib/cn";
import { formatMoney } from "~/lib/gap";
import { rippleOf, type Loan } from "~/lib/ripple";

/** Rough off-campus prices. Nothing on Ripple is ever charged. */
const FAVORS = [
  { id: "book", text: "lends you a textbook", cash: 85 },
  { id: "ride", text: "drives you home", cash: 45 },
  { id: "tutor", text: "tutors you twice", cash: 80 },
  { id: "move", text: "helps you move", cash: 60 },
  { id: "notes", text: "shares a study guide", cash: 20 },
] as const;

export type Scenario = { picked: string[]; terms: number };
type Past = { total: number; favors: { id: string; title: string }[] };

export const scenarioCash = ({ picked, terms }: Scenario) =>
  terms *
  FAVORS.filter((favor) => picked.includes(favor.id)).reduce(
    (sum, favor) => sum + favor.cash,
    0,
  );

type TowerLabProps = {
  loan: Loan;
  source: React.ReactNode;
  past: Past | null;
  scenario: Scenario;
  onChange: (scenario: Scenario) => void;
};

export function TowerLab({
  loan,
  source,
  past,
  scenario,
  onChange,
}: TowerLabProps) {
  const sliderId = useId();
  const { picked, terms } = scenario;
  const cash = scenarioCash(scenario) + (past?.total ?? 0);
  const { days, neverRepaid, notBorrowed } = rippleOf(cash, loan);
  const shown = Math.round(days);

  const scene = useMemo<TowerProps>(
    () => ({
      days,
      total: (loan.repaymentMonths * 365.25) / 12,
    }),
    [days, loan.repaymentMonths],
  );

  const toggle = (id: string) =>
    onChange({
      terms,
      picked: picked.includes(id)
        ? picked.filter((other) => other !== id)
        : [...picked, id],
    });

  return (
    <section className="wrap grid pt-24 pb-16 lg:grid-cols-2 lg:gap-x-16 lg:pt-32">
      <div className="lg:col-start-1 lg:row-start-1">
        <h1 className="display head-xl">Borrow the book, not the money</h1>
        <p className="text-dim mt-3 max-w-[46ch] lg:mt-4 lg:text-lg">
          Ripple never charges you and never pays your loan. This page answers
          one what-if: when a classmate covers something you were going to buy,
          how much less could you borrow?
        </p>
      </div>

      <div className="bg-ink sticky top-0 z-10 max-lg:-mx-[clamp(1.125rem,4vw,3.5rem)] max-lg:mt-2 max-lg:h-[40svh] max-lg:min-h-72 lg:top-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:-mt-32 lg:h-svh">
        <Tower
          scene={scene}
          className="bottom-20 lg:bottom-32 lg:mask-r-from-85%"
        />
        <div className="from-ink pointer-events-none absolute inset-x-0 bottom-20 h-20 bg-linear-to-t to-transparent lg:bottom-32 lg:h-40" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 px-[clamp(1.125rem,4vw,3.5rem)] pb-3 lg:px-0 lg:pb-10">
          <p className="display text-steel text-5xl tabular-nums lg:text-7xl">
            <CountUp value={shown} duration={0.7} />{" "}
            {shown === 1 ? "day" : "days"}
          </p>
          <p className="mt-1 max-w-[40ch]">
            {cash > 0 ? (
              <>
                sooner to your last loan payment,{" "}
                <strong>
                  if you also borrow {formatMoney(notBorrowed)} less
                </strong>
              </>
            ) : (
              "sooner to your last loan payment"
            )}
          </p>
        </div>
      </div>

      <div className="mt-8 lg:col-start-1 lg:row-start-2">
        {past && past.total > 0 && (
          <div className="mb-8">
            <h2 className="display head-md">Already happened</h2>
            <p className="text-dim mt-2 max-w-[46ch]">
              Classmates covered {past.favors.length}{" "}
              {past.favors.length === 1 ? "thing" : "things"} you would have
              bought for about {formatMoney(past.total)}:{" "}
              {past.favors.map((favor) => favor.title).join(", ")}.
            </p>
          </div>
        )}
        <fieldset>
          <legend className="display head-md">
            {past?.total ? "And what if a classmate" : "Say a classmate"}
          </legend>
          <ul className="mt-4 flex flex-wrap gap-2.5">
            {FAVORS.map((favor) => {
              const on = picked.includes(favor.id);
              return (
                <li key={favor.id}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(favor.id)}
                    className={cn(
                      "btn px-4",
                      on ? "bg-paper text-ink" : "btn-quiet",
                    )}
                  >
                    {on && <CheckIcon />}
                    {favor.text}
                  </button>
                </li>
              );
            })}
          </ul>
        </fieldset>
        <div className="mt-6 max-w-md">
          <label htmlFor={sliderId} className="flex justify-between gap-4">
            <span>Every term, for</span>
            <output htmlFor={sliderId} className="font-semibold">
              {terms} {terms === 1 ? "term" : "terms"}
            </output>
          </label>
          <input
            id={sliderId}
            type="range"
            min={1}
            max={8}
            value={terms}
            className="slider"
            onChange={(event) =>
              onChange({ picked, terms: Number(event.target.value) })
            }
          />
        </div>

        <dl className="divide-line border-line mt-4 max-w-md divide-y border-y">
          <div className="flex items-baseline justify-between gap-4 py-3">
            <dt>What you pay on Ripple</dt>
            <dd className="display text-2xl">Nothing</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 py-3">
            <dt>
              What a store or an app would charge
              <span className="text-dim block text-sm">Rough estimate</span>
            </dt>
            <dd className="display text-2xl tabular-nums">
              {formatMoney(cash)}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 py-3">
            <dt>
              What that would cost if you borrowed it
              <span className="text-dim block text-sm">With interest</span>
            </dt>
            <dd className="display text-steel text-2xl tabular-nums">
              {formatMoney(neverRepaid)}
            </dd>
          </div>
        </dl>
        <div className="text-dim mt-5 max-w-[52ch]">
          Each sheet in the tower is one day of repaying the loan. {source}
        </div>
      </div>
    </section>
  );
}
