"use client";

import { ActionButton } from "~/app/_components/feed/action-button";
import { useRefresh } from "~/app/_components/feed/use-refresh";
import { api } from "~/trpc/react";

type IdProps = { id: string; onDone?: () => void };

export function ClaimNeedButton({
  id,
  credits,
  onDone,
}: IdProps & { credits: number }) {
  const refresh = useRefresh();
  const claim = api.need.claim.useMutation({
    onSuccess: (data) => {
      if (!data.settled) return refresh.all();
      // Leave the post up long enough to watch the credits move.
      refresh.afterDelay(onDone ? 2600 : 1400);
      onDone?.();
    },
    onError: () => void refresh.lists(),
  });

  const settled = claim.data?.settled === true;

  return (
    <ActionButton
      label="I got you"
      sub={`Earn ${credits} ${credits === 1 ? "credit" : "credits"}`}
      icon="check"
      doneLabel={settled ? `+${credits} credits` : "This one is yours"}
      pending={claim.isPending}
      done={claim.isSuccess}
      error={claim.error?.message}
      note={
        claim.data && !settled
          ? claim.data.contact
            ? `Reach them here: ${claim.data.contact}`
            : "They confirm once it happens, then the credits are yours."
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
      icon="check"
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
      variant="quiet"
      label="Step back"
      icon="undo"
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
      variant="quiet"
      label="Cancel and refund"
      icon="undo"
      doneLabel="Refunded"
      pending={cancel.isPending}
      done={cancel.isSuccess}
      error={cancel.error?.message}
      onClick={() => cancel.mutate({ id })}
    />
  );
}
