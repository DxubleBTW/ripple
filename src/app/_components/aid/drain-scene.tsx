"use client";

import { useMemo, useState } from "react";

import { CoinPile } from "~/app/_components/aid/coin-pile";
import { DayScrubber } from "~/app/_components/aid/day-scrubber";
import { GapSummary } from "~/app/_components/aid/gap-summary";
import {
  HelpButton,
  HelpNeighbour,
} from "~/app/_components/aid/help-neighbour";
import { useDayPlayer } from "~/app/_components/aid/use-day-player";
import { useFeed } from "~/app/_components/feed/use-feed";
import { cn } from "~/lib/cn";
import { balanceAtDay, buildPile, coinUnit, firstShortDay } from "~/lib/drain";
import { beforeGap } from "~/lib/feed";
import {
  CREDIT_VALUE_USD,
  dateFromToday,
  formatDate,
  formatMoney,
  type GapResult,
} from "~/lib/gap";
import { type RouterOutputs } from "~/trpc/react";

type DrainSceneProps = {
  plan: NonNullable<RouterOutputs["aid"]["get"]>;
  gap: GapResult;
  currentUserId: string;
};

export function DrainScene({ plan, gap, currentUserId }: DrainSceneProps) {
  const feed = useFeed();
  const days = gap.daysUntilAid;
  const { day, playing, scrub, toggle } = useDayPlayer(days);
  const [helped, setHelped] = useState<string[]>([]);

  const needs = useMemo(
    () => beforeGap(feed.items, gap.firstGapDate, currentUserId),
    [feed.items, gap.firstGapDate, currentUserId],
  );
  const credits = needs
    .filter((need) => helped.includes(need.id))
    .reduce((sum, need) => sum + need.credits, 0);

  const unit = coinUnit(plan, gap);
  const balance = balanceAtDay(plan, gap, day);
  const short = balance < 0;
  const pile = buildPile(balance, credits, unit);
  const amount = `${formatMoney(Math.abs(balance))} ${short ? "short" : "left"}`;
  const earned = credits
    ? `plus ${formatMoney(credits * CREDIT_VALUE_USD)} of help earned`
    : "";
  const when = day === 0 ? "Today" : formatDate(dateFromToday(day));

  const toggleHelp = (id: string) =>
    setHelped((current) =>
      current.includes(id)
        ? current.filter((other) => other !== id)
        : [...current, id],
    );
  const help = { needs, helped, onToggle: toggleHelp };
  const canHelp = !!gap.firstGapDate && !feed.isPending;

  return (
    <section
      aria-label="Your money until aid lands"
      className="ground-violet shadow-elevated overflow-hidden rounded-[2rem] text-white"
    >
      <div className="gap-panel p-gutter md:p-panel grid lg:grid-cols-[1.35fr_1fr]">
        <div className="min-w-0">
          <div className="gap-x-cozy flex flex-wrap items-baseline justify-between">
            <p className="font-display tracking-display text-4xl leading-none font-extrabold tabular-nums md:text-6xl">
              {amount}
            </p>
            <p className="text-lg font-semibold">{when}</p>
          </div>
          <p role="status" className="min-h-7 text-base font-semibold">
            {earned}
          </p>
          <div className="bg-violet-deep mt-tight relative overflow-hidden rounded-3xl">
            <div
              aria-hidden
              className={cn(
                "ground-debt absolute inset-0 transition-opacity duration-300",
                short ? "opacity-100" : "opacity-0",
              )}
            />
            <CoinPile {...pile} />
          </div>
          <p className="mt-tight mb-cozy text-sm">
            Each coin is {formatMoney(unit)}. Empty rings are cash you are
            short. Pale coins are help you earned, not cash.
          </p>
          {canHelp && <HelpButton {...help} />}
          <div className="mt-cozy">
            <DayScrubber
              days={days}
              shortDay={firstShortDay(plan, gap)}
              day={day}
              playing={playing}
              valueText={`${when}, ${amount}`}
              onScrub={scrub}
              onToggle={toggle}
            />
          </div>
        </div>
        <div className="space-y-panel">
          <GapSummary plan={plan} gap={gap} />
          {canHelp && <HelpNeighbour {...help} />}
        </div>
      </div>
      <ul className="sr-only">
        {gap.weeks.map((week) => (
          <li key={week.index}>
            By {formatDate(week.endsOn)}: {formatMoney(week.balance)}
            {week.short ? ", short" : ", covered"}
          </li>
        ))}
      </ul>
    </section>
  );
}
