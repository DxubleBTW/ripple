"use client";

import { useMemo } from "react";

import { AidGapForm } from "~/app/_components/aid/aid-gap-form";
import { DrainScene } from "~/app/_components/aid/drain-scene";
import { MajorCompare } from "~/app/_components/aid/major-compare";
import { PlanCard } from "~/app/_components/aid/plan-card";
import { Coins } from "~/app/_components/ui/coins";
import { ErrorState, SkeletonList } from "~/app/_components/ui/states";
import { computeGap } from "~/lib/gap";
import { api } from "~/trpc/react";

function Placeholder() {
  return (
    <div className="border-ink/40 p-panel flex min-h-72 flex-col items-center justify-center rounded-[2rem] border-2 border-dashed text-center">
      <Coins count={7} held />
      <p className="font-display mt-cozy text-3xl font-extrabold">
        Your savings pile goes here
      </p>
      <p className="mt-tight max-w-sm text-base">
        Fill in the form. You will be able to drag through the weeks and watch
        it drain.
      </p>
    </div>
  );
}

export function AidGapView({ currentUserId }: { currentUserId: string }) {
  const aid = api.aid.get.useQuery();
  const plan = aid.data;
  const gap = useMemo(() => (plan ? computeGap(plan) : null), [plan]);

  if (aid.isError) {
    return (
      <ErrorState
        message="Could not load your aid plan."
        onRetry={() => void aid.refetch()}
      />
    );
  }

  if (aid.isPending) return <SkeletonList count={1} className="[&>li]:h-96" />;

  return (
    <div className="space-y-roomy">
      {plan && gap && gap.totalWeeks > 0 && (
        <DrainScene plan={plan} gap={gap} currentUserId={currentUserId} />
      )}
      {gap?.totalWeeks === 0 && (
        <p className="font-display ground-violet p-roomy rounded-[2rem] text-3xl font-extrabold text-white">
          Your aid has already landed. Set the next date to plan ahead.
        </p>
      )}
      <div className="gap-roomy grid lg:grid-cols-2 lg:items-start">
        <AidGapForm initial={plan ?? null} />
        <div className="space-y-roomy min-w-0">
          {plan ? (
            <>
              <PlanCard plan={plan} />
              <MajorCompare plan={plan} />
            </>
          ) : (
            <Placeholder />
          )}
        </div>
      </div>
    </div>
  );
}
