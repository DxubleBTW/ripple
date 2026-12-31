"use client";

import { api } from "~/trpc/react";

export function GradBuddyStatus() {
  const status = api.aid.status.useQuery(undefined, {
    staleTime: 5 * 60_000,
    refetchOnWindowFocus: false,
  });

  const online = status.data?.online === true;
  const text = status.isPending
    ? "Checking the GradBuddy Plan API"
    : online
      ? `GradBuddy Plan API is live${status.data?.version ? ` · v${status.data.version}` : ""}. Every plan here comes from real API calls.`
      : "GradBuddy Plan API is not responding right now. Saved plans still show.";

  return (
    <p
      role="status"
      className="mt-6 inline-flex items-center gap-2.5 rounded-full border border-purple-200 bg-white px-4 py-2 text-sm text-purple-950/85"
    >
      <span
        aria-hidden
        className={
          online
            ? "size-2.5 rounded-full bg-emerald-600"
            : "size-2.5 rounded-full bg-amber-600"
        }
      />
      {text}
    </p>
  );
}
