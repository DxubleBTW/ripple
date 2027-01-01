"use client";

import { motion } from "motion/react";
import { useMemo } from "react";

import { StoneLink } from "~/app/_components/feed/stone-button";
import { useFeed } from "~/app/_components/feed/use-feed";
import { ButtonLink } from "~/app/_components/ui/button";
import { itemKey } from "~/lib/feed";
import { computeGap, formatDate, formatMoney, type GapWeek } from "~/lib/gap";
import { cn } from "~/lib/cn";
import { coverWithFavors, toLoan } from "~/lib/ripple";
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
          className="bg-water absolute inset-x-0 bottom-0 rounded-b-[1.5rem]"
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
                      ? "bg-clay origin-top rounded-b-2xl"
                      : "bg-foam origin-bottom rounded-t-2xl",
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
  const loan = toLoan(plan);
  const gap = useMemo(() => computeGap(plan), [plan]);
  const credits = balance.data ?? 0;
  const cover = useMemo(
    () => coverWithFavors(feed.items, userId, credits, gap.amount),
    [feed.items, userId, credits, gap.amount],
  );

  if (gap.weeks.length === 0) return null;
  const short = gap.amount > 0 && gap.firstGapDate;

  return (
    <section className="bg-sky py-20 md:py-28">
      <div className="wrap">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-end lg:gap-16">
          <div>
            <h2 className="display head-lg">
              {short
                ? `You run ${formatMoney(gap.amount)} short before aid lands`
                : "You make it to aid day"}
            </h2>
            <p className="mt-5 max-w-lg text-lg">
              {short ? (
                <>
                  Your account goes under around{" "}
                  <strong>{formatDate(gap.firstGapDate!)}</strong>, and aid
                  arrives {formatDate(plan.disbursementDate)}. That uses your
                  savings, your {formatMoney(plan.billAmount)} bill and{" "}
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

        {short && loan && (
          <div className="mt-16 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-center lg:gap-16">
            {cover.picks.length > 0 ? (
              <>
                <div>
                  <h3 className="display head-md">
                    Your {credits} credits could keep {formatMoney(cover.cash)}{" "}
                    in your account
                  </h3>
                  <p className="mt-3 max-w-md">
                    Claim these instead of paying for them before{" "}
                    {formatDate(plan.disbursementDate)}. It won&rsquo;t pay your
                    bill. It only helps with things you were going to buy.
                  </p>
                </div>
                <ul className="flex flex-wrap items-center gap-5">
                  {cover.picks.map((item) => (
                    <li key={itemKey(item)}>
                      <StoneLink item={item} loan={loan} onSky />
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <div>
                <h3 className="display head-md">
                  Help someone first, then claim what you need
                </h3>
                <p className="mt-3 max-w-md">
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
