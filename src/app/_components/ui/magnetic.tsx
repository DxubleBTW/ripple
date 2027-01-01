"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useRef } from "react";

import { useCalm } from "~/app/_components/ui/use-calm";
import { cn } from "~/lib/cn";

type MagneticProps = {
  children: React.ReactNode;
  strength?: number;
  className?: string;
};

const spring = { stiffness: 220, damping: 16, mass: 0.4 };

export function Magnetic({
  children,
  strength = 0.3,
  className,
}: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const calm = useCalm();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, spring);
  const springY = useSpring(y, spring);

  const handleMove = (event: React.PointerEvent) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || calm || event.pointerType !== "mouse") return;
    x.set((event.clientX - (rect.left + rect.width / 2)) * strength);
    y.set((event.clientY - (rect.top + rect.height / 2)) * strength);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      className={cn("inline-block", className)}
      style={{ x: springX, y: springY }}
      onPointerMove={handleMove}
      onPointerLeave={reset}
    >
      {children}
    </motion.div>
  );
}
