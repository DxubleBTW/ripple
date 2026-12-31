"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useMemo } from "react";

import { computeGap, formatDate, formatMoney, isGapSoon } from "~/lib/gap";
import { api } from "~/trpc/react";

type GapBannerProps = { currentUserId: string | null };

export function GapBanner({ currentUserId }: GapBannerProps) {
  const aid = api.aid.get.useQuery(undefined, { enabled: !!currentUserId });
  const needs = api.need.getAll.useQuery();

  const gap = useMemo(
    () => (aid.data ? computeGap(aid.data) : null),
    [aid.data],
  );

  const suggestions = useMemo(
    () =>
      (needs.data ?? [])
        .filter((need) => need.createdById !== currentUserId)
        .sort((a, b) => b.credits - a.credits)
        .slice(0, 3),
    [needs.data, currentUserId],
  );

  if (!gap?.firstGapDate || !isGapSoon(gap)) return null;

  return (
    <motion.aside
      initial={{ opacity: 0, y: -20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 200, damping: 20 }}
      className="wrap relative z-10 -mt-6"
    >
      <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-fuchsia-600 via-purple-600 to-purple-700 p-6 text-white shadow-2xl shadow-purple-700/30 md:p-8">
        <p className="text-xs font-bold tracking-widest text-white/70 uppercase">
          Aid gap alert
        </p>
        <p className="font-display mt-2 text-2xl leading-tight font-bold md:text-4xl">
          You have a {formatMoney(gap.amount)} gap on{" "}
          {formatDate(gap.firstGapDate)} — here are needs you could fulfill to
          earn credits this week
        </p>
        {suggestions.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2">
            {suggestions.map((need) => (
              <li key={need.id}>
                <a
                  href="#board"
                  className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold backdrop-blur transition hover:bg-white hover:text-purple-800"
                >
                  {need.title}
                  <span className="rounded-full bg-white/25 px-2 py-0.5 text-xs">
                    +{need.credits}
                  </span>
                </a>
              </li>
            ))}
          </ul>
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
