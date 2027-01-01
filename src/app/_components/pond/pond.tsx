"use client";

import { useEffect, useImperativeHandle, useRef, useState } from "react";

import { startPond, type PondEngine } from "~/app/_components/pond/engine";
import { cn } from "~/lib/cn";

export type PondHandle = {
  /** Drop something at a point measured from the pond's top left corner. */
  drop: (x: number, y: number, power?: number) => void;
  /** Re-read which elements need open water around them. */
  refresh: () => void;
};

type PondProps = {
  children: React.ReactNode;
  className?: string;
  density?: number;
  ref?: React.Ref<PondHandle>;
} & Omit<React.HTMLAttributes<HTMLElement>, "children" | "className">;

export function Pond({
  children,
  className,
  density,
  ref,
  ...rest
}: PondProps) {
  const hostRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engine = useRef<PondEngine | null>(null);
  const [live, setLive] = useState(false);

  useImperativeHandle(ref, () => ({
    drop: (x, y, power) => engine.current?.drop(x, y, power),
    refresh: () => engine.current?.refresh(),
  }));

  useEffect(() => {
    let stopped = false;
    const begin = () => {
      const canvas = canvasRef.current;
      const host = hostRef.current;
      if (stopped || !canvas || !host || engine.current) return;
      const still = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      engine.current = startPond(canvas, host, { still, density });
      setLive(!!engine.current);
    };
    // The leaves trace the real letters, so wait for the real font.
    void document.fonts.ready.then(begin);
    return () => {
      stopped = true;
      engine.current?.destroy();
      engine.current = null;
    };
  }, [density]);

  return (
    <section
      {...rest}
      ref={hostRef}
      data-live={live}
      className={cn("pond relative isolate overflow-clip", className)}
    >
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 size-full"
      />
      {children}
    </section>
  );
}
