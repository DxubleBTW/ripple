"use client";

import { motion } from "motion/react";
import { useMemo } from "react";

import { PostLink } from "~/app/_components/feed/post-row";
import { useFeed } from "~/app/_components/feed/use-feed";
import { ButtonLink } from "~/app/_components/ui/button";
import { itemKey } from "~/lib/feed";
import { computeGap, formatDate, formatMoney, type GapWeek } from "~/lib/gap";
import { cn } from "~/lib/cn";
import { coverWithFavors } from "~/lib/ripple";
import { api, type RouterOutputs } from "~/trpc/react";

type Plan = NonNullable<RouterOutputs["aid"]["get"]>;

/** Balance per week around a waterline at zero. */
function Waterline({ weeks }: { weeks: GapWeek[] }) {
  const high = Math.max(0, ...weeks.map((week) => week.balance));
  const low = Math.min(0, ...weeks.map((week) => week.balance));
  const span = Math.max(1, high - low);
  const zero = (high / span) * 100;
  const step = Math.ceil(weeks.length / 6);

  return (
    <div>
      <ul className="sr-only">
        {weeks.map((week) => (
          <li key={week.index}>
            Week ending {formatDate(week.endsOn)}: {formatMoney(week.balance)}
          </li>
        ))}
      </ul>
      <div aria-hidden className="relative h-56 md:h-72">
        <div
          className="bg-slate absolute inset-x-0 bottom-0"
          style={{ top: `${zero}%` }}
        />
        <div className="absolute inset-0 flex gap-1.5 px-2 md:gap-3 md:px-4">
          {weeks.map((week) => {
            const size = (Math.abs(week.balance) / span) * 100;
            return (
              <div key={week.index} className="relative min-w-0 flex-1">
                <motion.div
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{
                    delay: week.index * 0.05,
                    type: "spring",
                    stiffness: 120,
                    damping: 15,
                  }}
                  className={cn(
                    "absolute inset-x-0",
                    week.short
                      ? "bg-crimson origin-top rounded-b-lg"
                      : "bg-paper origin-bottom rounded-t-lg",
                  )}
                  style={{
                    top: `${week.short ? zero : zero - size}%`,
                    height: `${Math.max(1.5, size)}%`,
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>
      <div
        aria-hidden
        className="mt-3 flex gap-1.5 px-2 text-sm md:gap-3 md:px-4"
      >
        {weeks.map((week) => (
          <span key={week.index} className="min-w-0 flex-1 whitespace-nowrap">
            {week.index % step === 0 ? formatDate(week.endsOn) : ""}
          </span>
        ))}
      </div>
    </div>
  );
}

export function GapSection({ plan, userId }: { plan: Plan; userId: string }) {
  const feed = useFeed();
  const balance = api.credit.getBalance.useQuery();
  const gap = useMemo(() => computeGap(plan), [plan]);
  const credits = balance.data ?? 0;
  const cover = useMemo(
    () => coverWithFavors(feed.items, userId, credits, gap.amount),
    [feed.items, userId, credits, gap.amount],
  );

  if (gap.weeks.length === 0) return null;
  const short = gap.amount > 0 && gap.firstGapDate;

  return (
    <section className="border-line border-t py-20 md:py-28">
      <div className="wrap">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-end lg:gap-16">
          <div>
            <h2 className="display head-lg">
              {short
                ? "Your money runs out before your aid arrives"
                : "Your money lasts until your aid arrives"}
            </h2>
            <p className="text-dim mt-5 max-w-lg text-lg">
              {short ? (
                <>
                  By your numbers you&rsquo;ll be about{" "}
                  <strong>{formatMoney(gap.amount)}</strong> short, starting
                  around {formatDate(gap.firstGapDate!)}. Aid arrives{" "}
                  {formatDate(plan.disbursementDate)}. That counts your savings,
                  your {formatMoney(plan.billAmount)} bill and{" "}
                  {formatMoney(plan.weeklyLiving)} a week.
                </>
              ) : (
                <>
                  Your savings cover the {formatMoney(plan.billAmount)} bill and{" "}
                  {formatMoney(plan.weeklyLiving)} a week until{" "}
                  {formatDate(plan.disbursementDate)}.
                </>
              )}
            </p>
          </div>
          <Waterline weeks={gap.weeks} />
        </div>

        {short && (
          <div className="mt-16 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-center lg:gap-16">
            {cover.picks.length > 0 ? (
              <>
                <div>
                  <h3 className="display head-md">
                    Your {credits} credits can cover these instead
                  </h3>
                  <p className="text-dim mt-3 max-w-md">
                    If any of these are on your list before{" "}
                    {formatDate(plan.disbursementDate)}, a classmate can help so
                    you don&rsquo;t have to pay someone. Credits can&rsquo;t pay
                    a bill.
                  </p>
                </div>
                <ul className="divide-line divide-y">
                  {cover.picks.map((item) => (
                    <li key={itemKey(item)}>
                      <PostLink item={item} />
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <div>
                <h3 className="display head-md">
                  Help someone first, then claim what you need
                </h3>
                <p className="text-dim mt-3 max-w-md">
                  No offer on the board fits your {credits} credits right now.
                </p>
                <ButtonLink href="/board" className="mt-5">
                  Find someone to help
                </ButtonLink>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
