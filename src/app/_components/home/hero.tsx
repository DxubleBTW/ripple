"use client";

import { animate, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

import { Pond, type PondHandle } from "~/app/_components/pond/pond";
import { ButtonLink } from "~/app/_components/ui/button";
import { stoneStyle } from "~/app/_components/ui/stone";
import { formatMoney } from "~/lib/gap";
import { rippleOf, soonerLabel, type Loan } from "~/lib/ripple";

const FAVORS = [
  { name: "Stats textbook", cash: 85, category: "textbook" },
  { name: "Ride home", cash: 45, category: "ride" },
  { name: "Calc tutoring", cash: 60, category: "tutoring" },
] as const;

const HOPS = [
  { at: 0.36, time: 0.56, lift: 1 },
  { at: 0.64, time: 0.46, lift: 0.7 },
  { at: 0.84, time: 0.38, lift: 0.46 },
  { at: 1, time: 0.32, lift: 0.28 },
] as const;

const SIZE = 132;
const EDGE = 84;

type Point = { x: number; y: number };
type Landing = Point & { text: string };

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** How far a throw can travel before it would leave the pond. */
function reachOf(from: Point, dir: Point, width: number, height: number) {
  const limits = [Math.hypot(width, height) * 0.72];
  if (dir.x > 0) limits.push((width - EDGE - from.x) / dir.x);
  if (dir.x < 0) limits.push((EDGE - from.x) / dir.x);
  if (dir.y > 0) limits.push((height - EDGE - from.y) / dir.y);
  if (dir.y < 0) limits.push((EDGE + 20 - from.y) / dir.y);
  return Math.min(...limits);
}

type HeroProps = { loan: Loan; source: string; signedIn: boolean };

export function Hero({ loan, source, signedIn }: HeroProps) {
  const pond = useRef<PondHandle>(null);
  const stone = useRef<HTMLButtonElement>(null);
  const flyer = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const dragged = useRef(false);
  const touched = useRef(false);
  const [turn, setTurn] = useState(0);
  const [flying, setFlying] = useState(false);
  const [landings, setLandings] = useState<Landing[]>([]);

  const favor = FAVORS[turn % FAVORS.length] ?? FAVORS[0];
  const ripple = rippleOf(favor.cash, loan);

  const throwStone = useCallback(
    async (velocity?: Point) => {
      const button = stone.current;
      const body = flyer.current;
      const host = button?.closest("section");
      if (busy.current || !button || !body || !host) return;
      busy.current = true;

      const pondBox = host.getBoundingClientRect();
      const box = button.getBoundingClientRect();
      const { width, height } = pondBox;
      const start = {
        x: box.left - pondBox.left + box.width / 2,
        y: box.top - pondBox.top + box.height / 2,
      };

      const aim = { x: width * 0.24 - start.x, y: height * 0.2 - start.y };
      const unit = (p: Point) => {
        const length = Math.hypot(p.x, p.y) || 1;
        return { x: p.x / length, y: p.y / length };
      };
      let dir = unit(velocity ?? aim);
      if (reachOf(start, dir, width, height) < 260) dir = unit(aim);
      const reach = reachOf(start, dir, width, height);

      const lines = [
        `${formatMoney(favor.cash)} not spent`,
        `${formatMoney(ripple.notBorrowed)} not borrowed`,
        `${formatMoney(ripple.neverRepaid)} never repaid`,
        `Loan over ${soonerLabel(ripple.days)} sooner`,
      ];
      const points = HOPS.map((hop, index) => ({
        x: start.x + dir.x * reach * hop.at,
        y: start.y + dir.y * reach * hop.at,
        text: lines[index] ?? "",
      }));

      setLandings([]);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setLandings(points);
        setTurn((value) => value + 1);
        busy.current = false;
        return;
      }

      setFlying(true);
      let from: Point = start;
      for (const [index, hop] of HOPS.entries()) {
        const to = points[index];
        if (!to) break;
        const origin = from;
        await animate(0, 1, {
          duration: hop.time,
          ease: "linear",
          onUpdate: (t) => {
            const up = Math.sin(t * Math.PI) * hop.lift;
            const x = origin.x + (to.x - origin.x) * t - SIZE / 2;
            const y = origin.y + (to.y - origin.y) * t - SIZE / 2 - up * 34;
            const scale = 0.62 + up * 0.5;
            body.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${(index + t) * 130}deg) scale(${scale})`;
          },
        });
        pond.current?.drop(to.x, to.y, 1.15 - index * 0.16);
        setLandings((current) => [...current, to]);
        from = to;
      }
      await animate(1, 0, {
        duration: 0.35,
        onUpdate: (t) => {
          body.style.opacity = String(t);
        },
      });
      setFlying(false);
      body.style.opacity = "1";
      setTurn((value) => value + 1);
      await wait(350);
      busy.current = false;
    },
    [favor.cash, ripple.days, ripple.neverRepaid, ripple.notBorrowed],
  );

  // Throw the first stone for anyone who has not touched it yet.
  const auto = useRef(throwStone);
  auto.current = throwStone;
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => {
      if (!touched.current) void auto.current();
    }, 2600);
    return () => window.clearTimeout(timer);
  }, []);

  const shape = stoneStyle(favor.name, favor.category);

  return (
    <Pond
      ref={pond}
      className="flex min-h-[max(100svh,40rem)] flex-col justify-between gap-6 px-[clamp(1.25rem,4vw,3.5rem)] pt-24 pb-6 md:pt-24 md:pb-10"
    >
      <h1 className="display text-[18.4vw] md:text-[clamp(5rem,min(12.4vw,23svh),14rem)]">
        <span data-clear="text">One</span> <span data-clear="text">favor</span>{" "}
        <br className="md:hidden" />
        <span data-clear="text">goes</span> <br className="hidden md:inline" />
        <span data-clear="text">a</span> <br className="md:hidden" />
        <span data-clear="text">long</span> <span data-clear="text">way</span>
      </h1>

      {landings.map((landing, index) => (
        <motion.p
          key={`${turn}-${index}-${Math.round(landing.x)}`}
          aria-hidden
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 380, damping: 20 }}
          className={`pointer-events-none absolute z-20 w-max rounded-[1.1rem_1rem_1.2rem_1rem] px-3.5 py-2 font-semibold ${index === 3 ? "bg-yolk text-water" : "bg-foam text-water"}`}
          style={{
            left: `clamp(0.75rem, ${landing.x - 84}px, calc(100% - 14.5rem))`,
            top: landing.y - 20,
          }}
        >
          {landing.text}
        </motion.p>
      ))}
      <p className="sr-only" role="status">
        {landings.length === HOPS.length
          ? landings.map((landing) => landing.text).join(". ")
          : ""}
      </p>

      <div className="flex flex-col-reverse gap-7 md:flex-row md:items-end md:justify-between">
        <div data-clear="box" data-clear-pad="20" className="max-w-[29rem]">
          <p className="text-lg leading-snug font-medium md:text-xl">
            Trade help with classmates instead of paying cash, and see how much
            sooner your student loans end.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {signedIn ? (
              <>
                <ButtonLink href="/board" variant="sun">
                  Open the board
                </ButtonLink>
                <ButtonLink href="/plan" variant="line">
                  Your loan
                </ButtonLink>
              </>
            ) : (
              <>
                <ButtonLink href="/signin" variant="sun">
                  Try it as Maya
                </ButtonLink>
                <ButtonLink href="#loan" variant="line">
                  Use my school
                </ButtonLink>
              </>
            )}
          </div>
          <p className="mt-4 text-sm">{source}</p>
        </div>

        <div className="flex items-center gap-3 self-end md:mr-[4vw] md:mb-4">
          <p
            data-clear="box"
            data-clear-pad="8"
            className="max-w-28 text-right leading-tight font-semibold"
          >
            {turn === 0 ? "Flick the stone" : "Throw another"}
          </p>
          <div data-clear="round" data-clear-pad="12">
            <motion.button
              ref={stone}
              type="button"
              aria-label={`Throw a favor: ${favor.name}, worth ${formatMoney(favor.cash)}`}
              drag
              dragSnapToOrigin
              dragElastic={0.5}
              dragMomentum={false}
              whileHover={{ scale: 1.07, rotate: -4 }}
              whileTap={{ scale: 0.94 }}
              animate={{ opacity: flying ? 0 : 1, scale: flying ? 0.4 : 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 18 }}
              onPointerDown={() => {
                touched.current = true;
                dragged.current = false;
              }}
              onDragStart={() => {
                dragged.current = true;
              }}
              onDragEnd={(_, info) => {
                const flick =
                  Math.hypot(info.velocity.x, info.velocity.y) > 80
                    ? info.velocity
                    : info.offset;
                void throwStone(flick);
              }}
              onClick={() => {
                touched.current = true;
                if (!dragged.current) void throwStone();
                dragged.current = false;
              }}
              style={{ ...shape, width: SIZE, height: SIZE * 0.88 }}
              className="stone flex cursor-grab touch-none flex-col items-center justify-center px-4 text-center leading-tight active:cursor-grabbing"
            >
              <span className="font-semibold">{favor.name}</span>
              <span className="display text-2xl">
                {formatMoney(favor.cash)}
              </span>
            </motion.button>
          </div>
        </div>
      </div>

      <div
        ref={flyer}
        aria-hidden
        className="stone pointer-events-none absolute top-0 left-0 z-10"
        style={{
          ...shape,
          width: SIZE,
          height: SIZE * 0.88,
          visibility: flying ? "visible" : "hidden",
        }}
      />
    </Pond>
  );
}
