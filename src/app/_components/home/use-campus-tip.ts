"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { dotPosition, type Campus, type Dot } from "~/lib/campus";

const TIP_MS = 2600;
const EDGE = 8;
const TOP = 48;

export function useCampusTip(campusRef: React.RefObject<Campus | null>) {
  const tipRef = useRef<HTMLParagraphElement>(null);
  const [dot, setDot] = useState<Dot | null>(null);
  const shown = useRef<Dot | null>(null);

  const placeTip = useCallback(() => {
    const node = tipRef.current;
    const campus = campusRef.current;
    if (!node || !campus || !shown.current) return;
    const at = dotPosition(shown.current, campus.time);
    const reach = node.offsetWidth / 2 + EDGE;
    const x = Math.min(campus.width - reach, Math.max(reach, at.x));
    const y = Math.max(TOP, at.y);
    node.style.transform = `translate(${x}px, ${y}px) translate(-50%, calc(-100% - 12px))`;
  }, [campusRef]);

  const showTip = useCallback((next: Dot | null) => {
    shown.current = next;
    setDot(next);
  }, []);

  useEffect(() => {
    if (!dot) return;
    placeTip();
    const timer = window.setTimeout(() => showTip(null), TIP_MS);
    return () => window.clearTimeout(timer);
  }, [dot, placeTip, showTip]);

  return { tipRef, tipText: dot?.label ?? null, placeTip, showTip };
}
