"use client";

import { useEffect, useRef } from "react";

import type { Stick } from "~/app/_components/scene/walk-world";

type ThumbStickProps = {
  /** Written to while a thumb is down. The scene reads it every frame. */
  value: Stick;
  hidden: boolean;
};

const REACH = 38;

/** Steers from the bottom right corner on touch screens. */
export function ThumbStick({ value, hidden }: ThumbStickProps) {
  const nub = useRef<HTMLElement>(null);

  const point = (x: number, y: number) => {
    Object.assign(value, { x, y });
    if (nub.current) {
      nub.current.style.transform = `translate(${x * REACH}px, ${y * REACH}px)`;
    }
  };

  useEffect(() => {
    if (hidden) Object.assign(value, { x: 0, y: 0 });
  }, [hidden, value]);

  const follow = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 2 - 1;
    const y = ((event.clientY - box.top) / box.height) * 2 - 1;
    const length = Math.max(1, Math.hypot(x, y));
    point(x / length, y / length);
  };

  if (hidden) return null;
  return (
    <div
      aria-hidden
      className="stick"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        follow(event);
      }}
      onPointerMove={follow}
      onPointerUp={() => point(0, 0)}
      onPointerCancel={() => point(0, 0)}
      onContextMenu={(event) => event.preventDefault()}
    >
      <i ref={nub} />
    </div>
  );
}
