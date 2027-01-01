"use client";

import { type LineupProps } from "~/app/_components/scene/lineup-scene";
import { SceneCanvas } from "~/app/_components/scene/scene-canvas";
import { cn } from "~/lib/cn";

const loadLineup = () =>
  import("~/app/_components/scene/lineup-scene").then((m) => m.createLineup);

/** Memoize `scene`: each new object is sent to the 3D scene. */
export function Lineup(props: { scene: LineupProps; className?: string }) {
  return (
    <SceneCanvas
      load={loadLineup}
      scene={props.scene}
      className={cn("scene-soft", props.className)}
    />
  );
}
