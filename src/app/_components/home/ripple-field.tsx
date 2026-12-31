"use client";

import { useEffect, useRef } from "react";

type Ring = {
  x: number;
  y: number;
  born: number;
  reach: number;
  power: number;
};

const LIFE = 2600;

export function RippleField({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const rings: Ring[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let lastSpawn = 0;
    let lastAmbient = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = host.clientWidth;
      height = host.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const spawn = (x: number, y: number, reach: number, power: number) => {
      if (rings.length > 40) rings.shift();
      rings.push({ x, y, born: performance.now(), reach, power });
    };

    const local = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };

    const onMove = (event: PointerEvent) => {
      const now = performance.now();
      if (now - lastSpawn < 140) return;
      lastSpawn = now;
      const { x, y } = local(event);
      spawn(x, y, 120, 0.5);
    };

    const onDown = (event: PointerEvent) => {
      const { x, y } = local(event);
      spawn(x, y, 320, 1);
      window.setTimeout(() => spawn(x, y, 220, 0.7), 140);
      window.setTimeout(() => spawn(x, y, 140, 0.5), 280);
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      if (!reduce.matches && now - lastAmbient > 2200) {
        lastAmbient = now;
        spawn(Math.random() * width, Math.random() * height, 200, 0.45);
      }

      for (let i = rings.length - 1; i >= 0; i -= 1) {
        const ring = rings[i];
        if (!ring) continue;
        const t = Math.max(0, (now - ring.born) / LIFE);
        if (t >= 1) {
          rings.splice(i, 1);
          continue;
        }
        const ease = 1 - Math.pow(1 - t, 3);
        const radius = ring.reach * ease;
        const alpha = (1 - t) * 0.5 * ring.power;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, radius * 0.72, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(233,213,255,${alpha * 0.6})`;
        ctx.stroke();
      }

      frame = requestAnimationFrame(draw);
    };

    resize();
    spawn(width * 0.7, height * 0.4, 280, 0.8);
    frame = requestAnimationFrame(draw);

    const observer = new ResizeObserver(resize);
    observer.observe(host);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerdown", onDown);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={className ?? "pointer-events-none absolute inset-0 size-full"}
    />
  );
}
