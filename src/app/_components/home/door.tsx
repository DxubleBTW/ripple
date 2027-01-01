"use client";

import { Crowd } from "~/app/_components/scene/scenes";

const SCENE = { mode: "door" } as const;

export function Door({ children }: { children: React.ReactNode }) {
  return (
    <section className="relative min-h-[max(100svh,44rem)]">
      <Crowd scene={SCENE} />
      <div className="from-ink pointer-events-none absolute inset-0 bg-linear-to-b from-60% to-transparent md:bg-linear-to-r md:from-25% md:to-65%" />
      <div className="wrap pointer-events-none relative flex min-h-[max(100svh,44rem)] items-start pt-24 pb-28 md:items-center">
        <div className="pointer-events-auto w-full max-w-md">{children}</div>
      </div>
    </section>
  );
}
