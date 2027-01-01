"use client";

import { useId, useMemo } from "react";

import type { TowerProps } from "~/app/_components/scene/tower-scene";
import { Tower } from "~/app/_components/scene/scenes";
import { CountUp } from "~/app/_components/ui/count-up";
import { CheckIcon } from "~/app/_components/ui/icons";
import { cn } from "~/lib/cn";
import { formatMoney } from "~/lib/gap";
import { lookOf } from "~/lib/looks";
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
  name: string;
  loan: Loan;
  source: React.ReactNode;
  past: Past | null;
  scenario: Scenario;
  onChange: (scenario: Scenario) => void;
};

export function TowerLab({
  name,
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

  const look = useMemo(
    () => ({ ...lookOf(name), prop: "none" as const }),
    [name],
  );
  const scene = useMemo<TowerProps>(
    () => ({
      days,
      total: (loan.repaymentMonths * 365.25) / 12,
      look,
    }),
    [days, loan.repaymentMonths, look],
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
        <h1 className="display head-xl text-crimson">
          Borrow the book, not the money
        </h1>
        <p className="mt-4 max-w-[40ch] text-lg">
          That&rsquo;s you on top of every day you&rsquo;ll spend repaying a
          student loan. Get help from classmates and come down.
        </p>
      </div>

      <div className="bg-paper sticky top-0 z-10 max-lg:-mx-[clamp(1.125rem,4vw,3.5rem)] max-lg:mt-2 max-lg:h-[46svh] max-lg:min-h-80 lg:top-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:-mt-32 lg:h-svh">
        <Tower scene={scene} className="bottom-20 lg:bottom-32" />
        <div className="from-paper pointer-events-none absolute inset-x-0 bottom-20 h-16 bg-linear-to-t to-transparent lg:bottom-32 lg:h-40" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 px-[clamp(1.125rem,4vw,3.5rem)] pb-3 lg:px-0 lg:pb-10 lg:text-center">
          <p className="display text-crimson text-4xl whitespace-nowrap tabular-nums lg:text-6xl">
            <CountUp value={shown} duration={0.7} />{" "}
            {shown === 1 ? "day" : "days"} sooner
          </p>
          <p className="mt-1 font-semibold">
            {cash > 0
              ? `if you also borrow ${formatMoney(notBorrowed)} less`
              : "Pick something to start"}
          </p>
        </div>
      </div>

      <div className="mt-8 lg:col-start-1 lg:row-start-2">
        {past && past.total > 0 && (
          <div className="bg-blush mb-7 rounded-3xl p-5">
            <h2 className="text-lg font-bold">Classmates already covered</h2>
            <ul className="mt-1">
              {past.favors.map((favor) => (
                <li key={favor.id}>{favor.title}</li>
              ))}
            </ul>
          </div>
        )}
        <fieldset>
          <legend className="display head-md">
            {past?.total ? "What if someone also" : "What if a classmate"}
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
                    className={cn("btn px-5", on ? "btn-main" : "btn-quiet")}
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
          <label
            htmlFor={sliderId}
            className="flex justify-between gap-4 font-bold"
          >
            <span>Every term, for</span>
            <output htmlFor={sliderId}>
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

        <div className="mt-4 rounded-3xl bg-white p-5">
          <p className="text-lg font-bold">
            Ripple never charges you or pays your loan.
          </p>
          <p className="mt-1">
            Buying the same things would cost about {formatMoney(cash)}, or{" "}
            {formatMoney(neverRepaid)} once you repay it with interest.
          </p>
        </div>
        <details className="text-dim mt-4 max-w-[56ch]">
          <summary className="min-h-11 content-center font-bold">
            Where the numbers come from
          </summary>
          <div className="pb-2">
            Each sheet is one day of repaying. Prices are rough off-campus
            guesses. {source}
          </div>
        </details>
      </div>
    </section>
  );
}
