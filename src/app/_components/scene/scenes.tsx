"use client";

import { type CampusProps } from "~/app/_components/scene/campus-scene";
import { type LineupProps } from "~/app/_components/scene/lineup-scene";
import { SceneCanvas } from "~/app/_components/scene/scene-canvas";
import { cn } from "~/lib/cn";
import { type TowerProps } from "~/app/_components/scene/tower-scene";

const loadCampus = () =>
  import("~/app/_components/scene/campus-scene").then((m) => m.createCampus);
const loadLineup = () =>
  import("~/app/_components/scene/lineup-scene").then((m) => m.createLineup);
const loadTower = () =>
  import("~/app/_components/scene/tower-scene").then((m) => m.createTower);

/** Memoize `scene`: each new object is sent to the 3D scene. */
export function Campus(props: { scene: CampusProps; className?: string }) {
  return <SceneCanvas load={loadCampus} {...props} />;
}

export function Lineup(props: { scene: LineupProps; className?: string }) {
  return (
    <SceneCanvas
      load={loadLineup}
      scene={props.scene}
      className={cn("scene-soft", props.className)}
    />
  );
}

export function Tower(props: { scene: TowerProps; className?: string }) {
  return <SceneCanvas load={loadTower} {...props} />;
}
