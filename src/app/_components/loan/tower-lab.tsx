"use client";

import { useCallback, useId, useMemo, useRef, useState } from "react";

import type {
  DescentProps,
  Level,
} from "~/app/_components/scene/descent-world";
import { WorldView } from "~/app/_components/scene/world-view";
import { Button } from "~/app/_components/ui/button";
import { Icon } from "~/app/_components/ui/icons";
import { type Category } from "~/lib/categories";
import { formatMoney } from "~/lib/gap";
import { lookOf } from "~/lib/looks";
import { rippleOf, type Loan } from "~/lib/ripple";

const loadDescent = () =>
  import("~/app/_components/scene/descent-world").then((m) => m.createDescent);

/** Rough off-campus prices. Nothing on Ripple is ever charged. */
const FAVORS: { id: string; text: string; category: Category; cash: number }[] =
  [
    { id: "book", text: "Lends a book", category: "textbook", cash: 85 },
    { id: "ride", text: "Drives you home", category: "ride", cash: 45 },
    { id: "tutor", text: "Tutors you twice", category: "tutoring", cash: 80 },
    { id: "move", text: "Helps you move", category: "other", cash: 60 },
  ];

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

const glide = (): ScrollBehavior =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";

const count = (value: number) => value.toLocaleString("en-US");

export function TowerLab({
  name,
  loan,
  source,
  past,
  scenario,
  onChange,
}: TowerLabProps) {
  const sliderId = useId();
  const ride = useRef<HTMLElement>(null);
  const dayText = useRef<HTMLSpanElement>(null);
  const [level, setLevel] = useState<Level>("top");
  const { picked, terms } = scenario;
  const cash = scenarioCash(scenario) + (past?.total ?? 0);
  const { days, neverRepaid, notBorrowed } = rippleOf(cash, loan);
  const shown = Math.round(days);
  const total = Math.round((loan.repaymentMonths * 365.25) / 12);

  const look = useMemo(
    () => ({ ...lookOf(name), prop: "none" as const }),
    [name],
  );
  // The day changes every frame, so it skips React.
  const onDay = useCallback((day: number) => {
    if (dayText.current) dayText.current.textContent = count(day);
  }, []);
  const scene = useMemo<DescentProps>(
    () => ({ days, total, look, onLevel: setLevel, onDay }),
    [days, total, look, onDay],
  );

  const toTop = () => {
    const top = ride.current?.offsetTop ?? 0;
    if (window.scrollY > top) window.scrollTo({ top, behavior: glide() });
  };
  const change = (next: Scenario) => {
    onChange(next);
    toTop();
  };
  const toggle = (id: string) =>
    change({
      terms,
      picked: picked.includes(id)
        ? picked.filter((other) => other !== id)
        : [...picked, id],
    });
  const rideDown = () => {
    const node = ride.current;
    if (!node) return;
    window.scrollTo({
      top: node.offsetTop + node.offsetHeight - window.innerHeight,
      behavior: glide(),
    });
  };

  const atTop = level === "top";
  const note = atTop
    ? shown > 0
      ? `That’s how far favors brought you down, if you also borrow ${formatMoney(notBorrowed)} less.`
      : `${count(total)} days of paying back a student loan. Each sheet is one.`
    : level === "ground"
      ? "Help here means less to climb."
      : "Still paying.";

  return (
    <>
      <section ref={ride} data-ride className="relative h-[340svh]">
        <div
          data-stage
          className="bg-sand sticky top-0 h-svh min-h-[34rem] overflow-clip"
        >
          <WorldView load={loadDescent} scene={scene} />
          <div className="over">
            <div className="over-head">
              <h1 className="display head-xl block-head">
                {level === "ground" ? (
                  "Back on campus"
                ) : level === "riding" ? (
                  <>
                    Day{" "}
                    <span ref={dayText} className="tabular-nums">
                      {count(shown)}
                    </span>
                  </>
                ) : shown > 0 ? (
                  `${count(shown)} ${shown === 1 ? "day" : "days"} sooner`
                ) : (
                  "Standing on a loan"
                )}
              </h1>
              <p className="block-note max-w-sm">{note}</p>
            </div>

            <div className="over-foot">
              <div hidden={atTop}>
                <Button variant="ink" icon="undo" onClick={toTop}>
                  Back to the top
                </Button>
              </div>
              <div hidden={!atTop}>
                <Button
                  variant="ink"
                  icon="down"
                  onClick={rideDown}
                  className="max-md:min-h-12 max-md:py-2"
                >
                  See how far down
                </Button>
                <fieldset className="mt-3">
                  <legend className="sr-only">What if a classmate</legend>
                  <div className="grid grid-cols-2 gap-2">
                    {FAVORS.map((favor) => (
                      <button
                        key={favor.id}
                        type="button"
                        aria-pressed={picked.includes(favor.id)}
                        onClick={() => toggle(favor.id)}
                        className="pick max-md:gap-2 max-md:px-3 max-md:text-[0.9375rem]"
                      >
                        <Icon
                          category={favor.category}
                          className="size-5 shrink-0"
                        />
                        {favor.text}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <div className="mt-2 grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-3 rounded-[4px] bg-white px-3.5">
                  <label htmlFor={sliderId} className="font-bold">
                    For{" "}
                    <span className="text-xl font-black tabular-nums">
                      {terms}
                    </span>{" "}
                    {terms === 1 ? "term" : "terms"}
                  </label>
                  <input
                    id={sliderId}
                    type="range"
                    min={1}
                    max={8}
                    value={terms}
                    className="slider"
                    onChange={(event) =>
                      change({ picked, terms: Number(event.target.value) })
                    }
                  />
                </div>
                <p className="mt-2 rounded-[4px] bg-white px-3.5 py-1.5 text-sm font-semibold">
                  Ripple never charges you or pays your loan.
                </p>
              </div>
            </div>
          </div>
          <p aria-live="polite" className="sr-only">
            {shown} days sooner
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="wrap grid gap-10 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="display head-lg">Borrow the book, not the money</h2>
            <p className="mt-4 max-w-md text-lg">
              Buying the same things would cost about {formatMoney(cash)}, or{" "}
              {formatMoney(neverRepaid)} once you repay it with interest.
            </p>
            <details className="mt-3 max-w-[56ch]">
              <summary className="min-h-11 content-center font-bold">
                Where the numbers come from
              </summary>
              <div className="pb-2">
                Prices are rough off-campus guesses. {source}
              </div>
            </details>
          </div>
          {past && past.total > 0 && (
            <div className="bg-sand self-start rounded-[5px] p-6">
              <h3 className="display head-md">Classmates already covered</h3>
              <ul className="mt-2 text-lg">
                {past.favors.map((favor) => (
                  <li key={favor.id}>{favor.title}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
