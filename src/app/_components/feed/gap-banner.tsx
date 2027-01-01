"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useMemo } from "react";

import { showOnBoard } from "~/app/_components/feed/spotlight";
import { useFeed } from "~/app/_components/feed/use-feed";
import { ClockIcon } from "~/app/_components/ui/icons";
import {
  creditCount,
  daysLeft,
  itemKey,
  pickEarners,
  urgencyLabel,
} from "~/lib/feed";
import {
  computeGap,
  CREDIT_VALUE_USD,
  formatDate,
  formatMoney,
  isGapSoon,
} from "~/lib/gap";
import { api } from "~/trpc/react";

type GapBannerProps = { currentUserId: string | null };

export function GapBanner({ currentUserId }: GapBannerProps) {
  const aid = api.aid.get.useQuery(undefined, { enabled: !!currentUserId });
  const feed = useFeed();

  const gap = useMemo(
    () => (aid.data ? computeGap(aid.data) : null),
    [aid.data],
  );

  const suggestions = useMemo(
    () => pickEarners(feed.items, currentUserId, gap?.firstGapDate ?? null),
    [feed.items, currentUserId, gap],
  );

  if (!gap?.firstGapDate || !isGapSoon(gap)) return null;

  const earnable = suggestions.reduce((sum, need) => sum + need.credits, 0);

  return (
    <motion.aside
      aria-label="Aid gap alert"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 200, damping: 24 }}
      className="ground-debt py-panel text-white"
    >
      <div className="wrap">
        <p className="font-display tracking-display max-w-3xl text-3xl leading-tight font-bold text-balance md:text-4xl">
          Money runs short by {formatDate(gap.firstGapDate)}. You are{" "}
          {formatMoney(gap.amount)} under before aid lands.
        </p>
        {suggestions.length > 0 && (
          <>
            <p className="mt-snug max-w-2xl text-base">
              {suggestions.length === 1
                ? "Help with this one"
                : `Help with these ${suggestions.length}`}{" "}
              and you earn <strong>{creditCount(earnable)}</strong>, about{" "}
              {formatMoney(earnable * CREDIT_VALUE_USD)} of help you will not
              pay cash for at {formatMoney(CREDIT_VALUE_USD)} a credit. You
              still need {formatMoney(gap.amount)} in cash.
            </p>
            <ul className="mt-gutter gap-tight flex flex-wrap">
              {suggestions.map((need) => {
                const label = urgencyLabel(daysLeft(need.neededBy));
                return (
                  <li key={itemKey(need)}>
                    <a
                      href="#board"
                      onClick={() => showOnBoard(itemKey(need))}
                      className="text-ink surface-elevated hover:bg-haze ease-spring gap-x-snug px-cozy py-tight inline-flex min-h-11 flex-wrap items-center rounded-2xl text-base font-semibold transition-transform duration-[120ms] active:scale-95"
                    >
                      {need.title}
                      <span className="bg-coin px-tight rounded-full text-sm font-bold">
                        +{need.credits}
                      </span>
                      {label && (
                        <span className="gap-hair inline-flex items-center text-sm font-medium">
                          <ClockIcon /> {label}
                        </span>
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          </>
        )}
        <Link
          href="/aid-gap"
          className="hover:text-coin ease-spring mt-snug inline-flex min-h-11 items-center text-base font-semibold underline underline-offset-4 transition-transform duration-[120ms] active:scale-95"
        >
          See your full aid plan
        </Link>
      </div>
    </motion.aside>
  );
}
