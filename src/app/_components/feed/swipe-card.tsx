"use client";

import {
  animate,
  motion,
  useIsPresent,
  useMotionValue,
  useTransform,
  type PanInfo,
} from "motion/react";
import { useRef } from "react";

import { useCalm } from "~/app/_components/ui/use-calm";
import { decideSwipe, stampOpacity, tiltFor } from "~/lib/deck";

export type Exit = { side: 1 | -1; speed: number };

type SwipeCardProps = {
  depth: number;
  claimable: boolean;
  claimLabel: string;
  returning: boolean;
  onSkip: (speed: number) => void;
  onClaim: () => void;
  children: React.ReactNode;
};

const FLY = 560;
const settle = { type: "spring" as const, stiffness: 320, damping: 30 };
const stampClass =
  "pointer-events-none absolute top-16 z-10 rounded-xl px-cozy py-hair font-display text-3xl font-extrabold shadow-elevated";

const variants = (top: boolean) => ({
  gone: ({ side, speed }: Exit) =>
    top
      ? {
          x: side * FLY,
          opacity: 0,
          transition: {
            x: {
              type: "spring" as const,
              stiffness: 170,
              damping: 26,
              velocity: speed,
            },
            opacity: { duration: 0.2, delay: 0.08 },
          },
        }
      : { opacity: 0, transition: { duration: 0.15 } },
});

export function SwipeCard({
  depth,
  claimable,
  claimLabel,
  returning,
  onSkip,
  onClaim,
  children,
}: SwipeCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  const present = useIsPresent();
  const calm = useCalm();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, tiltFor);
  const width = () => ref.current?.offsetWidth ?? 320;
  const claimStamp = useTransform(x, (value) =>
    claimable ? stampOpacity(value, 1, width()) : 0,
  );
  const skipStamp = useTransform(x, (value) =>
    stampOpacity(value, -1, width()),
  );
  const top = depth === 0;

  const restAfterTap = () => {
    if (!top || !present || dragged.current) return;
    const rest = calm ? { duration: 0 } : settle;
    animate(x, 0, rest);
    animate(y, 0, rest);
  };

  const handleEnd = (_event: unknown, info: PanInfo) => {
    const velocity = info.velocity.x;
    const result = decideSwipe({
      offset: info.offset.x,
      velocity,
      width: width(),
      claimable,
    });
    if (result === "skip") {
      onSkip(velocity);
      return;
    }
    animate(x, 0, calm ? { duration: 0 } : { ...settle, velocity });
    animate(y, 0, calm ? { duration: 0 } : settle);
    if (result === "claim") onClaim();
  };

  return (
    <motion.div
      ref={ref}
      inert={!top}
      className="absolute inset-0 cursor-grab active:cursor-grabbing"
      style={{ x, y, rotate, zIndex: present || !top ? 10 - depth : 20 }}
      variants={variants(top)}
      initial={
        returning
          ? { x: -FLY, y: 0, scale: 1, opacity: 1 }
          : { y: 44, scale: 0.86, opacity: 0 }
      }
      animate={{ x: 0, y: depth * 18, scale: 1 - depth * 0.06, opacity: 1 }}
      exit="gone"
      transition={settle}
      drag={top ? "x" : false}
      dragMomentum={false}
      onPointerDownCapture={() => {
        dragged.current = false;
      }}
      onPointerUp={restAfterTap}
      onPointerCancel={restAfterTap}
      onDragStart={() => {
        dragged.current = true;
      }}
      onDragEnd={handleEnd}
      onClickCapture={(event) => {
        if (!dragged.current || event.detail === 0) return;
        event.stopPropagation();
        event.preventDefault();
      }}
    >
      {children}
      <motion.span
        aria-hidden
        style={{ opacity: claimStamp }}
        className={`${stampClass} bg-coin text-ink left-5 -rotate-12`}
      >
        {claimLabel}
      </motion.span>
      <motion.span
        aria-hidden
        style={{ opacity: skipStamp }}
        className={`${stampClass} text-ink right-5 rotate-12 bg-white`}
      >
        Skip
      </motion.span>
    </motion.div>
  );
}
