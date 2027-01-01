"use client";

import { api } from "~/trpc/react";

export function GradBuddyStatus() {
  const status = api.aid.status.useQuery(undefined, {
    staleTime: 5 * 60_000,
    refetchOnWindowFocus: false,
  });

  const online = status.data?.online === true;
  const text = status.isPending
    ? "Checking GradBuddy"
    : online
      ? "GradBuddy is online. Your plan and estimates come from there."
      : "GradBuddy is not responding right now. Saved plans still show.";

  return (
    <p
      role="status"
      className="mt-cozy gap-tight flex items-baseline text-base"
    >
      <span
        aria-hidden
        className={
          online
            ? "bg-good size-2.5 shrink-0 rounded-full"
            : "bg-warn size-2.5 shrink-0 rounded-full"
        }
      />
      {text}
    </p>
  );
}
