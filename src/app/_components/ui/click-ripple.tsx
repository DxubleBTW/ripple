"use client";

import { useEffect, useState } from "react";

type Ring = { id: number; x: number; y: number };

export function ClickRipple() {
  const [rings, setRings] = useState<Ring[]>([]);

  useEffect(() => {
    let nextId = 0;

    const handleDown = (event: PointerEvent) => {
      const ring = { id: nextId++, x: event.clientX, y: event.clientY };
      setRings((current) => [...current.slice(-5), ring]);
      window.setTimeout(
        () => setRings((current) => current.filter((r) => r.id !== ring.id)),
        900,
      );
    };

    window.addEventListener("pointerdown", handleDown);
    return () => window.removeEventListener("pointerdown", handleDown);
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[100] overflow-hidden"
    >
      {rings.map((ring) => (
        <span
          key={ring.id}
          className="animate-click border-violet-ground/70 absolute size-14 rounded-full border-2"
          style={{ left: ring.x - 28, top: ring.y - 28 }}
        />
      ))}
    </div>
  );
}
