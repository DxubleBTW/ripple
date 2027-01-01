"use client";

import { useEffect, useRef } from "react";

import type { Actor } from "~/app/_components/scene/stage";
import { cn } from "~/lib/cn";

type SceneCanvasProps<P> = {
  /** Must keep the same identity between renders. */
  load: () => Promise<(tags: HTMLElement) => Actor<P>>;
  scene: P;
  className?: string;
};

/** Loads three.js after the page is usable. Without WebGL the page stays whole. */
export function SceneCanvas<P>({
  load,
  scene,
  className,
}: SceneCanvasProps<P>) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const tags = useRef<HTMLDivElement>(null);
  const actor = useRef<Actor<P> | null>(null);
  const latest = useRef(scene);

  useEffect(() => {
    latest.current = scene;
    actor.current?.set(scene);
  }, [scene]);

  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    const labels = tags.current;

    const start = async () => {
      const [{ mount }, make] = await Promise.all([
        import("~/app/_components/scene/stage"),
        load(),
      ]);
      if (gone || !canvas.current || !labels) return;
      const made = make(labels);
      stop = mount(canvas.current, made);
      actor.current = made;
      made.set(latest.current);
      canvas.current.style.opacity = "1";
    };
    start().catch((error: unknown) => {
      console.warn("The 3D scene could not start", error);
    });

    return () => {
      gone = true;
      actor.current = null;
      stop?.();
      labels?.replaceChildren();
    };
  }, [load]);

  return (
    <div aria-hidden className={cn("scene", className)}>
      <canvas ref={canvas} />
      <div ref={tags} className="scene-tags" />
    </div>
  );
}
