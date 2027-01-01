"use client";

import { useMemo } from "react";

import type { LineupProps } from "~/app/_components/scene/lineup-scene";
import { Lineup } from "~/app/_components/scene/scenes";
import { CountUp } from "~/app/_components/ui/count-up";
import { lookOf } from "~/lib/looks";
import { firstName } from "~/lib/marks";

type ProfileHeaderProps = {
  name: string;
  /** Full names of everyone this student has traded help with. */
  circle: string[];
  balance?: number;
  earned: number;
  spent: number;
  held: number;
};

export function ProfileHeader({
  name,
  circle,
  balance,
  earned,
  spent,
  held,
}: ProfileHeaderProps) {
  const scene = useMemo<LineupProps>(
    () => ({
      people: [
        { key: "you", name: "You", look: lookOf(name) },
        ...circle.map((other) => ({
          key: other,
          name: firstName(other),
          look: lookOf(other),
        })),
      ],
      pose: "group",
      focus: "you",
      cheer: 0,
      far: 8.6,
    }),
    [name, circle],
  );
  const totals = [
    ["Earned", earned],
    ["Spent", spent],
    ["Held for your posts", held],
  ] as const;

  return (
    <header className="grid items-center gap-x-10 lg:grid-cols-2">
      <div className="relative h-[40svh] min-h-72 lg:order-2 lg:h-[62svh]">
        <Lineup scene={scene} />
      </div>
      <div>
        <h1 className="display head-lg">{firstName(name)}, you have</h1>
        <p className="display text-crimson text-[clamp(6.5rem,17vw,15rem)] leading-[0.82] tabular-nums">
          {balance === undefined ? "…" : <CountUp value={balance} />}
        </p>
        <p className="display head-lg mt-2">credits to give away</p>
        <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
          {totals.map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="text-dim">{label}</dt>
              <dd className="display text-3xl">
                <CountUp value={value} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </header>
  );
}
