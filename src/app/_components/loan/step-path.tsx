"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { grain } from "~/app/_components/ui/stone";

type StepPathProps = { months: number; removed: number };

/** One stepping stone per loan payment. Favors sink them from the far end. */
export function StepPath({ months, removed }: StepPathProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(() => setWidth(node.clientWidth));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const total = Math.max(1, Math.round(months));
  const { spots, height, size } = useMemo(() => {
    const narrow = width < 640;
    const target = total > 90 ? (narrow ? 27 : 38) : narrow ? 41 : 74;
    const perRow = Math.max(4, Math.floor(width / target));
    const cell = width / perRow;
    const rowHeight = cell * 1.12;
    const rows = Math.ceil(total / perRow);
    return {
      size: cell * 0.84,
      height: rows * rowHeight + cell * 0.5,
      spots: Array.from({ length: total }, (_, index) => {
        const row = Math.floor(index / perRow);
        const along = index % perRow;
        const col = row % 2 ? perRow - 1 - along : along;
        return {
          x: col * cell + cell * 0.08,
          y:
            row * rowHeight +
            cell * 0.26 +
            Math.sin(col * 0.9 + row) * cell * 0.17,
          turn: grain(`step-${index}`, 7) * 50 - 25,
          wide: 46 + grain(`step-${index}`, 9) * 10,
        };
      }),
    };
  }, [width, total]);

  const left = Math.max(0, total - removed);
  const lastStone = Math.max(0, Math.ceil(left) - 1);

  return (
    <div>
      <p className="sr-only">
        {total} monthly payments in the plan. Favors remove about{" "}
        {removed.toFixed(1)} of them.
      </p>
      <div ref={ref} aria-hidden className="relative" style={{ height }}>
        {width > 0 &&
          spots.map((spot, index) => {
            const share = Math.min(1, Math.max(0, left - index));
            const gone = share <= 0;
            const last = index === lastStone;
            return (
              <span
                key={index}
                className="absolute flex items-center justify-center transition-transform duration-700 ease-(--ease-glide)"
                style={{
                  left: spot.x,
                  top: spot.y,
                  width: size,
                  height: size * 0.84,
                  transitionDelay: `${Math.min(500, Math.max(0, total - index) * 22)}ms`,
                  transform: `rotate(${spot.turn}deg) scale(${gone ? 0.94 : 0.72 + share * 0.28})`,
                }}
              >
                <span
                  className="absolute inset-0 border-2 border-dashed border-current opacity-40"
                  style={{ borderRadius: `${spot.wide}% ${100 - spot.wide}%` }}
                />
                <span
                  className="stone absolute inset-0 transition-[transform,opacity,background-color] duration-700 ease-(--ease-glide)"
                  style={
                    {
                      "--stone": last
                        ? "var(--color-yolk)"
                        : "var(--color-pebble)",
                      borderRadius: `${spot.wide}% ${100 - spot.wide}%`,
                      opacity: gone ? 0 : 1,
                      transform: `scale(${gone ? 0.2 : 1})`,
                    } as React.CSSProperties
                  }
                />
                {(index === 0 || last) && !gone && (
                  <span
                    className="text-water relative font-semibold tabular-nums"
                    style={{
                      transform: `rotate(${-spot.turn}deg)`,
                      fontSize: Math.max(12, size * 0.3),
                    }}
                  >
                    {index + 1}
                  </span>
                )}
              </span>
            );
          })}
      </div>
    </div>
  );
}
