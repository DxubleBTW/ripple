"use client";

import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useRef } from "react";

import { Stats } from "~/app/_components/home/stats";
import { Arrow, ButtonLink } from "~/app/_components/ui/button";
import { Magnetic } from "~/app/_components/ui/magnetic";
import { SplitText } from "~/app/_components/ui/split-text";

const RING_SIZES = [26, 40, 56, 76, 100];

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const glowX = useSpring(mouseX, { stiffness: 90, damping: 18 });
  const glowY = useSpring(mouseY, { stiffness: 90, damping: 18 });

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const ringsY = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const handleMove = (event: React.PointerEvent) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set(event.clientX - rect.left - 200);
    mouseY.set(event.clientY - rect.top - 200);
  };

  return (
    <section
      ref={ref}
      onPointerMove={handleMove}
      className="from-ink via-grape relative isolate overflow-hidden bg-gradient-to-br to-purple-800 pt-32 pb-10 text-white md:pt-40"
    >
      <motion.div
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 -z-10 size-[400px] rounded-full bg-purple-400/30 blur-[90px]"
        style={{ x: glowX, y: glowY }}
      />
      <div
        aria-hidden
        className="animate-float absolute top-1/3 -left-24 -z-10 size-96 rounded-full bg-fuchsia-500/25 blur-[100px]"
      />
      <motion.div
        aria-hidden
        style={{ y: ringsY }}
        className="pointer-events-none absolute top-[72%] right-[-30%] -z-10 size-[min(140vw,900px)] -translate-y-1/2 md:top-1/2 md:right-[-16%]"
      >
        {RING_SIZES.map((size, index) => (
          <span
            key={size}
            className="animate-ring absolute top-1/2 left-1/2 aspect-square rounded-full border border-purple-300/60"
            style={{
              width: `${size}%`,
              marginLeft: `${-size / 2}%`,
              marginTop: `${-size / 2}%`,
              animationDelay: `${index * 1.4}s`,
            }}
          />
        ))}
        <span className="absolute top-1/2 left-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_60px_20px_rgba(216,180,254,0.8)]" />
      </motion.div>

      <motion.div style={{ y: textY, opacity: fade }} className="wrap">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.7 }}
          className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-widest uppercase backdrop-blur"
        >
          <span className="size-1.5 animate-pulse rounded-full bg-purple-300" />
          Campus peer-help economy
        </motion.p>

        <h1 className="font-display mt-6 text-[clamp(3.2rem,12.5vw,10.5rem)] leading-[0.88] font-extrabold tracking-tighter">
          <SplitText text="Ask for help." delay={0.2} />
          <br />
          <SplitText
            text="Be the help."
            delay={0.55}
            className="text-outline text-purple-200"
          />
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 0.8 }}
          className="mt-8 max-w-xl text-lg text-white/75 md:text-xl"
        >
          Tutoring, rides, textbooks, notes. Earn credits by lending a hand and
          spend them when you need one. Every favor sends a ripple across
          campus.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.25, duration: 0.8 }}
          className="mt-10 flex flex-wrap gap-4"
        >
          <Magnetic>
            <ButtonLink
              href="/needs/new"
              variant="light"
              className="px-8 py-4 text-base"
            >
              Post a need <Arrow />
            </ButtonLink>
          </Magnetic>
          <Magnetic>
            <ButtonLink
              href="#board"
              variant="dark"
              className="border border-white/25 px-8 py-4 text-base"
            >
              Browse the board
            </ButtonLink>
          </Magnetic>
        </motion.div>

        <Stats />
      </motion.div>
    </section>
  );
}
