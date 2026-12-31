"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useMemo } from "react";

import { useFeed } from "~/app/_components/feed/use-feed";
import { ClockIcon } from "~/app/_components/ui/icons";
import { pickEarners, daysLeft, urgencyLabel } from "~/lib/feed";
import {
  computeGap,
  formatDate,
  formatMoney,
  isGapSoon,
  projectGapAfterHelping,
  CREDIT_VALUE_USD,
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
  const projection = projectGapAfterHelping(gap, earnable);

  return (
    <motion.aside
      aria-label="Aid gap alert"
      initial={{ opacity: 0, y: -20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 200, damping: 20 }}
      className="wrap relative z-10 -mt-6"
    >
      <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-fuchsia-800 via-purple-800 to-purple-900 p-6 text-white shadow-2xl shadow-purple-900/30 md:p-8">
        <p className="font-display text-2xl leading-tight font-bold md:text-4xl">
          Money runs short on {formatDate(gap.firstGapDate)}. You are{" "}
          {formatMoney(gap.amount)} under before aid lands.
        </p>
        {suggestions.length > 0 && (
          <>
            <p className="mt-4 max-w-2xl text-base text-white/90">
              Help with these {suggestions.length} and you earn{" "}
              <strong>{earnable} credits</strong>, about{" "}
              {formatMoney(projection.offset)} of help you would otherwise pay
              for at {formatMoney(CREDIT_VALUE_USD)} a credit.{" "}
              {projection.closed
                ? "That closes the gap."
                : `Your gap shrinks to ${formatMoney(projection.remaining)}.`}
            </p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {suggestions.map((need) => {
                const label = urgencyLabel(daysLeft(need.neededBy));
                return (
                  <li key={`${need.kind}-${need.id}`}>
                    <a
                      href="#board"
                      className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2.5 text-sm font-semibold transition hover:bg-white hover:text-purple-900"
                    >
                      {need.title}
                      <span className="rounded-full bg-white/25 px-2 py-0.5 text-xs">
                        +{need.credits}
                      </span>
                      {label && (
                        <span className="inline-flex items-center gap-1 text-xs opacity-90">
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
          className="mt-5 inline-block text-sm font-semibold underline underline-offset-4"
        >
          See your full aid plan
        </Link>
      </div>
    </motion.aside>
  );
}
