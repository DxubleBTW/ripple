"use client";

import type { LineupProps } from "~/app/_components/scene/lineup-scene";
import { Lineup } from "~/app/_components/scene/scenes";
import { lookOf, type Prop } from "~/lib/looks";

const who = (name: string, prop: Prop) => ({
  key: name,
  name: name.split(" ")[0]!,
  look: { ...lookOf(name), prop },
});

const SCENE: LineupProps = {
  people: [
    who("Maya Chen", "pack"),
    who("Jordan Reyes", "phones"),
    who("Priya Natarajan", "case"),
    who("Sam Okafor", "board"),
    who("Lena Brooks", "cup"),
  ],
  pose: "group",
  focus: "Maya Chen",
  cheer: 0,
  far: 9.5,
};

/** Maya and friends, waiting at the door. */
export function Maya({ className }: { className?: string }) {
  return <Lineup scene={SCENE} className={className} />;
}
