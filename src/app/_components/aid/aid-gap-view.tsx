"use client";

import { AidGapForm } from "~/app/_components/aid/aid-gap-form";
import { GapResults } from "~/app/_components/aid/gap-results";
import { ErrorState, SkeletonList } from "~/app/_components/ui/states";
import { api } from "~/trpc/react";

export function AidGapView() {
  const aid = api.aid.get.useQuery();

  if (aid.isError) {
    return (
      <ErrorState
        message="Could not load your aid plan."
        onRetry={() => void aid.refetch()}
      />
    );
  }

  if (aid.isPending) {
    return <SkeletonList count={2} className="lg:grid-cols-2" />;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.05fr] lg:items-start">
      <AidGapForm initial={aid.data} />
      <GapResults plan={aid.data} />
    </div>
  );
}
