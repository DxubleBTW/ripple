"use client";

import { ActionButton } from "~/app/_components/feed/action-button";
import { useRefresh } from "~/app/_components/feed/use-refresh";
import { api } from "~/trpc/react";

type IdProps = { id: string };

export function ClaimNeedButton({
  id,
  credits,
}: IdProps & { credits: number }) {
  const refresh = useRefresh();
  const claim = api.need.claim.useMutation({
    onSuccess: () => refresh.all(),
    onError: () => void refresh.lists(),
  });

  const settled = claim.data?.settled === true;

  return (
    <ActionButton
      label="I got you"
      doneLabel={settled ? `+${credits} credits` : "You are on it"}
      pending={claim.isPending}
      done={claim.isSuccess}
      error={claim.error?.message}
      note={
        claim.data && !settled
          ? claim.data.contact
            ? `Contact: ${claim.data.contact}`
            : "The poster confirms once you help."
          : undefined
      }
      onClick={() => claim.mutate({ id })}
    />
  );
}

export function ConfirmNeedButton({
  id,
  helper,
}: IdProps & { helper: string }) {
  const refresh = useRefresh();
  const confirm = api.need.confirm.useMutation({
    onSuccess: () => refresh.all(),
    onError: () => void refresh.lists(),
  });

  return (
    <ActionButton
      label={`Confirm ${helper} helped`}
      doneLabel="Credits sent"
      pending={confirm.isPending}
      done={confirm.isSuccess}
      error={confirm.error?.message}
      onClick={() => confirm.mutate({ id })}
    />
  );
}

export function ReleaseNeedButton({ id }: IdProps) {
  const refresh = useRefresh();
  const release = api.need.release.useMutation({
    onSettled: () => void refresh.lists(),
  });

  return (
    <ActionButton
      variant="outline"
      label="Step back"
      doneLabel="Released"
      pending={release.isPending}
      done={release.isSuccess}
      error={release.error?.message}
      onClick={() => release.mutate({ id })}
    />
  );
}

export function CancelNeedButton({ id }: IdProps) {
  const refresh = useRefresh();
  const cancel = api.need.cancel.useMutation({
    onSuccess: () => refresh.all(),
    onError: () => void refresh.lists(),
  });

  return (
    <ActionButton
      variant="outline"
      label="Cancel and refund"
      doneLabel="Refunded"
      pending={cancel.isPending}
      done={cancel.isSuccess}
      error={cancel.error?.message}
      onClick={() => cancel.mutate({ id })}
    />
  );
}
