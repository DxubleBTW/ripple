"use client";

import { type CrowdProps } from "~/app/_components/scene/crowd-scene";
import { SceneCanvas } from "~/app/_components/scene/scene-canvas";
import { type TowerProps } from "~/app/_components/scene/tower-scene";

const loadCrowd = () =>
  import("~/app/_components/scene/crowd-scene").then((m) => m.createCrowd);
const loadTower = () =>
  import("~/app/_components/scene/tower-scene").then((m) => m.createTower);

/** Memoize `scene`: each new object is sent to the 3D scene. */
export function Crowd(props: { scene: CrowdProps; className?: string }) {
  return <SceneCanvas load={loadCrowd} {...props} />;
}

export function Tower(props: { scene: TowerProps; className?: string }) {
  return <SceneCanvas load={loadTower} {...props} />;
}
