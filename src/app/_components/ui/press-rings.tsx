"use client";

import { useEffect } from "react";

const PRESSABLE = ".slab, .pick, .square, .tab";

/** Sends two rings out from wherever a button is pressed. */
export function PressRings() {
  useEffect(() => {
    const onPress = (event: PointerEvent) => {
      const button = (event.target as Element).closest?.(PRESSABLE);
      if (!button) return;
      const box = button.getBoundingClientRect();
      for (const delay of [0, 0.11]) {
        const ring = document.createElement("span");
        ring.className = "ripple-ring";
        ring.ariaHidden = "true";
        ring.style.left = `${event.clientX - box.left}px`;
        ring.style.top = `${event.clientY - box.top}px`;
        ring.style.animationDelay = `${delay}s`;
        button.append(ring);
        window.setTimeout(() => ring.remove(), 900);
      }
    };
    window.addEventListener("pointerdown", onPress);
    return () => window.removeEventListener("pointerdown", onPress);
  }, []);
  return null;
}
