"use client";

import { ActionButton } from "~/app/_components/feed/action-button";
import { useRefresh } from "~/app/_components/feed/use-refresh";
import { api } from "~/trpc/react";

export function ClaimOfferButton({
  id,
  credits,
}: {
  id: string;
  credits: number;
}) {
  const refresh = useRefresh();
  const claim = api.offer.claim.useMutation({
    onSuccess: () => refresh.afterDelay(1400),
    onError: () => void refresh.lists(),
  });

  return (
    <ActionButton
      label={`Claim for ${credits}`}
      doneLabel={`Claimed for ${credits}`}
      pending={claim.isPending}
      done={claim.isSuccess}
      error={claim.error?.message}
      onClick={() => claim.mutate({ id })}
    />
  );
}

export function CancelOfferButton({ id }: { id: string }) {
  const refresh = useRefresh();
  const cancel = api.offer.cancel.useMutation({
    onSettled: () => void refresh.lists(),
  });

  return (
    <ActionButton
      variant="outline"
      label="Withdraw offer"
      doneLabel="Withdrawn"
      pending={cancel.isPending}
      done={cancel.isSuccess}
      error={cancel.error?.message}
      onClick={() => cancel.mutate({ id })}
    />
  );
}
