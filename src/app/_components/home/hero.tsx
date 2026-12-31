"use client";

import { motion } from "motion/react";

import { GapPlayground } from "~/app/_components/home/gap-playground";
import { RippleField } from "~/app/_components/home/ripple-field";
import { Arrow, ButtonLink } from "~/app/_components/ui/button";
import { Magnetic } from "~/app/_components/ui/magnetic";
import { SplitText } from "~/app/_components/ui/split-text";

export function Hero() {
  return (
    <section className="bg-pond relative isolate overflow-hidden pt-28 pb-16 text-white md:pt-36 md:pb-24">
      <RippleField className="pointer-events-none absolute inset-0 -z-10 size-full" />
      <div className="wrap grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
        <div>
          <h1 className="font-display text-[clamp(2.9rem,10vw,5.6rem)] leading-[0.9] font-extrabold tracking-tighter">
            <SplitText text="Ask for help." delay={0.15} />
            <br />
            <SplitText
              text="Be the help."
              delay={0.5}
              className="text-purple-100"
            />
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.8 }}
            className="mt-7 max-w-lg text-lg text-white/90 md:text-xl"
          >
            Tutoring, rides, textbooks, notes. Earn credits by helping a
            classmate, spend them when you need a hand, and see the weeks before
            your aid lands when money gets tight.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.15, duration: 0.8 }}
            className="mt-9 flex flex-wrap gap-3"
          >
            <Magnetic>
              <ButtonLink
                href="#board"
                variant="light"
                className="px-7 py-4 text-base"
              >
                Explore the pond <Arrow />
              </ButtonLink>
            </Magnetic>
            <Magnetic>
              <ButtonLink
                href="/needs/new"
                variant="dark"
                className="border border-white/30 px-7 py-4 text-base"
              >
                Post a need
              </ButtonLink>
            </Magnetic>
          </motion.div>
          <p className="mt-6 text-sm text-white/80">
            Tap anywhere on the purple to make a ripple.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <GapPlayground />
        </motion.div>
      </div>
    </section>
  );
}
