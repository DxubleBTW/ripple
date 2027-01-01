"use client";

import { useEffect, useRef } from "react";

import type { MakeWorld, World } from "~/app/_components/scene/world";

type WorldViewProps<P> = {
  /** Must keep the same identity between renders. */
  load: () => Promise<MakeWorld<P>>;
  /** Memoize it: each new object is sent to the scene. */
  scene: P;
  /** Called when 3D cannot start, so the page can show a plain version. */
  onFail?: () => void;
  className?: string;
};

/** Fills its section with a 3D scene, loaded after the page is usable. */
export function WorldView<P>({
  load,
  scene,
  onFail,
  className,
}: WorldViewProps<P>) {
  const host = useRef<HTMLDivElement>(null);
  const world = useRef<World<P> | null>(null);
  const latest = useRef(scene);
  const fail = useRef(onFail);

  useEffect(() => {
    latest.current = scene;
    fail.current = onFail;
    world.current?.set(scene);
  }, [scene, onFail]);

  useEffect(() => {
    let gone = false;
    const node = host.current;
    const start = async () => {
      const [make] = await Promise.all([load(), document.fonts.ready]);
      if (gone || !node) return;
      world.current = make(node, latest.current);
      node.dataset.ready = "true";
    };
    start().catch((error: unknown) => {
      console.warn("The 3D scene could not start", error);
      node?.replaceChildren();
      if (!gone) fail.current?.();
    });
    return () => {
      gone = true;
      world.current?.stop();
      world.current = null;
      node?.replaceChildren();
      delete node?.dataset.ready;
    };
  }, [load]);

  return <div ref={host} className={`world ${className ?? ""}`} />;
}
