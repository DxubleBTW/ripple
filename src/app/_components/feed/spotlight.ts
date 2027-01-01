"use client";

import { useSyncExternalStore } from "react";

export type Spotlight = { key: string };

let current: Spotlight | null = null;
const listeners = new Set<() => void>();

const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
};

export const showOnBoard = (key: string) => {
  current = { key };
  listeners.forEach((notify) => notify());
};

export const useSpotlight = () =>
  useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
