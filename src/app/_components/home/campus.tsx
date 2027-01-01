"use client";

import { useCampus } from "~/app/_components/home/use-campus";
import { Button } from "~/app/_components/ui/button";
import { CountUp } from "~/app/_components/ui/count-up";
import { useCalm } from "~/app/_components/ui/use-calm";

const RINGS = [28, 46, 64, 82, 100];

const pointIn = (event: React.PointerEvent<HTMLElement>) => {
  const rect = event.currentTarget.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
};

function Rings() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-1/2 left-1/2 size-[min(130vw,60rem)] -translate-x-1/2 -translate-y-1/2"
    >
      {RINGS.map((size, index) => (
        <span
          key={size}
          className="animate-ring border-veil/50 absolute rounded-full border-2 motion-reduce:opacity-20"
          style={{
            inset: `${(100 - size) / 2}%`,
            animationDelay: `${index * -1.4}s`,
          }}
        />
      ))}
    </div>
  );
}

export function Campus() {
  const { canvasRef, tipRef, tipText, stats, tap, trail, sendHelp, reset } =
    useCampus();
  const calm = useCalm();
  const done = stats.total > 0 && stats.met === stats.total;

  return (
    <div className="mt-gutter relative">
      <p className="sr-only">
        An imagined campus. Students who need something are matched with
        students who can help. Each match moves credits, until everyone is
        connected in one web.
      </p>
      <p className="wrap relative z-10 text-base">
        <span className="font-display text-coin text-2xl font-extrabold tabular-nums">
          <CountUp value={stats.moved} duration={0.6} />
        </span>{" "}
        {stats.moved === 1 ? "credit" : "credits"} moved, {stats.met} of{" "}
        {stats.total} needs met
      </p>
      <div className="relative h-[24rem] md:h-[31rem]">
        <Rings />
        <canvas
          ref={canvasRef}
          aria-hidden
          className="absolute inset-0 size-full cursor-crosshair touch-pan-y"
          onPointerDown={(event) => tap(pointIn(event))}
          onPointerMove={(event) => trail(pointIn(event))}
        />
        {tipText && (
          <p
            ref={tipRef}
            aria-hidden
            className="text-ink shadow-floating px-snug py-hair pointer-events-none absolute top-0 left-0 rounded-full bg-white text-sm font-semibold whitespace-nowrap"
          >
            {tipText}
          </p>
        )}
      </div>
      <div className="wrap mt-cozy gap-cozy flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <p className="text-base">
          {done
            ? `Every need on this imagined campus of ${stats.students} is met.`
            : `An imagined campus of ${stats.students}. Hollow dots need something. Tap or drag to send help.`}
        </p>
        {!calm && (
          <Button
            type="button"
            variant={done ? "light" : "coin"}
            onClick={done ? reset : sendHelp}
            className="shrink-0 self-start"
          >
            {done ? "Scatter the campus" : "Send help"}
          </Button>
        )}
      </div>
    </div>
  );
}
