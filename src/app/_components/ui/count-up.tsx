"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

type CountUpProps = {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
};

const render = (value: number, prefix: string, suffix: string) =>
  `${prefix}${Math.round(value).toLocaleString("en-US")}${suffix}`;

export function CountUp({
  value,
  prefix = "",
  suffix = "",
  duration = 1.4,
  className,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!inView) return;
    const node = ref.current;
    if (!node) return;

    if (reduce) {
      shown.current = value;
      node.textContent = render(value, prefix, suffix);
      return;
    }

    const controls = animate(shown.current, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        shown.current = latest;
        node.textContent = render(latest, prefix, suffix);
      },
    });
    return () => controls.stop();
  }, [value, inView, duration, prefix, suffix, reduce]);

  return (
    <>
      <span className="sr-only">{render(value, prefix, suffix)}</span>
      <span ref={ref} aria-hidden className={className}>
        {render(0, prefix, suffix)}
      </span>
    </>
  );
}
