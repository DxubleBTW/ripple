"use client";

import { ActionButton } from "~/app/_components/feed/action-button";
import { useRefresh } from "~/app/_components/feed/use-refresh";
import { api } from "~/trpc/react";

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
