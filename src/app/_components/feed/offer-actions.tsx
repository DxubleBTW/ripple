"use client";

import { ActionButton } from "~/app/_components/feed/action-button";
import { useRefresh } from "~/app/_components/feed/use-refresh";
import { api } from "~/trpc/react";

export function ClaimOfferButton({
  id,
  credits,
  onDone,
}: {
  id: string;
  credits: number;
  onDone?: () => void;
}) {
  const refresh = useRefresh();
  const claim = api.offer.claim.useMutation({
    onSuccess: () => {
      refresh.afterDelay(onDone ? 2600 : 1400);
      onDone?.();
    },
    onError: () => void refresh.lists(),
  });

  return (
    <ActionButton
      label="Yes please"
      sub={`Spend ${credits} ${credits === 1 ? "credit" : "credits"}`}
      icon="check"
      doneLabel="Claimed"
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
      variant="quiet"
      label="Withdraw offer"
      icon="undo"
      doneLabel="Withdrawn"
      pending={cancel.isPending}
      done={cancel.isSuccess}
      error={cancel.error?.message}
      onClick={() => cancel.mutate({ id })}
    />
  );
}
