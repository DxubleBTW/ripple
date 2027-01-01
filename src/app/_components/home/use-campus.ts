"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  drawCampus,
  type CampusPalette,
} from "~/app/_components/home/draw-campus";
import { useCampusTip } from "~/app/_components/home/use-campus-tip";
import {
  createCampus,
  dotAt,
  dotCount,
  helpNear,
  isAtRest,
  resizeCampus,
  scatterCampus,
  settleAll,
  stepCampus,
  type Campus,
  type Point,
} from "~/lib/campus";

const AMBIENT_SECONDS = 1.1;
const SCROLL_PER_HELP = 45;
const TAP_RADIUS = 80;
const TRAIL_RADIUS = 46;
const EMPTY = { students: 0, total: 0, met: 0, moved: 0 };

const statsOf = (campus: Campus) => ({
  students: campus.dots.length,
  total: campus.total,
  met: campus.met,
  moved: campus.moved,
});

const anywhere = (campus: Campus): Point => ({
  x: Math.random() * campus.width,
  y: Math.random() * campus.height,
});

const paletteOf = (node: Element): CampusPalette => {
  const style = getComputedStyle(node);
  return {
    coin: style.getPropertyValue("--color-coin"),
    helper: style.getPropertyValue("--color-halo"),
    web: style.getPropertyValue("--color-veil"),
  };
};

export function useCampus() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const campusRef = useRef<Campus | null>(null);
  const startRef = useRef<() => void>(() => undefined);
  const [stats, setStats] = useState(EMPTY);
  const { tipRef, tipText, placeTip, showTip } = useCampusTip(campusRef);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const palette = paletteOf(canvas);
    let frame = 0;
    let last = 0;
    let visible = false;
    let ambient = 0;
    let scrolled = 0;
    let scrollY = window.scrollY;

    const tick = (now: number) => {
      const campus = campusRef.current;
      if (!campus) return;
      const seconds = Math.min(0.05, (now - last) / 1000);
      last = now;
      ambient += seconds;
      if (ambient > AMBIENT_SECONDS) {
        ambient = 0;
        helpNear(campus, anywhere(campus));
      }
      const before = campus.met;
      stepCampus(campus, seconds);
      if (campus.met !== before) setStats(statsOf(campus));
      drawCampus(ctx, campus, palette);
      placeTip();
      if (!isAtRest(campus)) frame = requestAnimationFrame(tick);
    };

    const stop = () => cancelAnimationFrame(frame);
    const start = () => {
      stop();
      if (!visible || still.matches) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    startRef.current = start;

    const fit = (rebuild: boolean) => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const current = campusRef.current;
      if (current && !rebuild && current.width < 640 === width < 640) {
        resizeCampus(current, width, height);
      } else {
        campusRef.current = createCampus(width, height, dotCount(width));
      }
      const campus = campusRef.current!;
      if (still.matches && !isAtRest(campus)) settleAll(campus);
      setStats(statsOf(campus));
      drawCampus(ctx, campus, palette);
      placeTip();
      start();
    };

    const onScroll = () => {
      const travel = Math.abs(window.scrollY - scrollY);
      scrollY = window.scrollY;
      const campus = campusRef.current;
      if (!visible || still.matches || !campus) return;
      scrolled += travel;
      const sends = Math.min(3, Math.floor(scrolled / SCROLL_PER_HELP));
      if (sends === 0) return;
      scrolled = 0;
      helpNear(campus, anywhere(campus), undefined, sends);
    };

    const rebuild = () => fit(true);
    const sizes = new ResizeObserver(() => fit(false));
    const sight = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      if (visible) start();
      else stop();
    });

    sizes.observe(canvas);
    sight.observe(canvas);
    still.addEventListener("change", rebuild);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      stop();
      sizes.disconnect();
      sight.disconnect();
      still.removeEventListener("change", rebuild);
      window.removeEventListener("scroll", onScroll);
    };
  }, [placeTip]);

  const tap = (point: Point) => {
    const campus = campusRef.current;
    if (!campus) return;
    showTip(dotAt(campus, point));
    helpNear(campus, point, TAP_RADIUS, 3);
  };

  const trail = (point: Point) => {
    if (campusRef.current) helpNear(campusRef.current, point, TRAIL_RADIUS, 1);
  };

  const sendHelp = () => {
    const campus = campusRef.current;
    if (!campus) return;
    const middle = { x: campus.width / 2, y: campus.height / 2 };
    helpNear(campus, middle, undefined, 8);
  };

  const reset = useCallback(() => {
    if (!campusRef.current) return;
    showTip(null);
    scatterCampus(campusRef.current);
    startRef.current();
  }, [showTip]);

  return { canvasRef, tipRef, tipText, stats, tap, trail, sendHelp, reset };
}
