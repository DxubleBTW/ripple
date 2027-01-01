"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

const PLAY_MS = 6000;

export function useDayPlayer(days: number) {
  const [picked, setPicked] = useState(0);
  const [playing, setPlaying] = useState(false);
  const still = useReducedMotion();
  const day = Math.min(picked, days);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(
      () => setPicked((current) => Math.min(days, current + 1)),
      Math.max(16, PLAY_MS / Math.max(1, days)),
    );
    return () => window.clearInterval(timer);
  }, [playing, days]);

  useEffect(() => {
    if (playing && day >= days) setPlaying(false);
  }, [playing, day, days]);

  const scrub = (next: number) => {
    setPlaying(false);
    setPicked(next);
  };

  const toggle = () => {
    if (still) {
      setPicked(day >= days ? 0 : days);
      return;
    }
    if (!playing && day >= days) setPicked(0);
    setPlaying(!playing);
  };

  return { day, playing, scrub, toggle };
}
