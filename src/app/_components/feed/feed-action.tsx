"use client";

import { AnimatePresence, motion } from "motion/react";

import { Button, ButtonLink } from "~/app/_components/ui/button";
import { api } from "~/trpc/react";

type ActionButtonProps = {
  label: string;
  doneLabel: string;
  pending: boolean;
  done: boolean;
  error?: string;
  onClick: () => void;
};

function ActionButton({
  label,
  doneLabel,
  pending,
  done,
  error,
  onClick,
}: ActionButtonProps) {
  return (
    <div className="flex flex-col items-end">
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <motion.span
            key="done"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 18 }}
            className="inline-flex items-center gap-2 rounded-full bg-purple-600 px-5 py-3 text-sm font-bold text-white"
          >
            <span aria-hidden>✓</span> {doneLabel}
          </motion.span>
        ) : (
          <motion.div
            key="button"
            exit={{ scale: 0.7, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Button onClick={onClick} disabled={pending}>
              {pending ? "Working…" : label}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
      {error && (
        <p
          role="alert"
          className="mt-2 max-w-48 text-right text-xs font-medium text-fuchsia-700"
        >
          {error}
        </p>
      )}
    </div>
  );
}

function useRefresh() {
  const utils = api.useUtils();
  return async (remove: () => Promise<unknown>) => {
    await utils.credit.getBalance.invalidate();
    void utils.credit.getTransactions.invalidate();
    void utils.need.getMine.invalidate();
    void utils.offer.getMine.invalidate();
    window.setTimeout(() => void remove(), 1600);
  };
}

type ActionProps = { id: string; credits: number };

function NeedAction({ id, credits }: ActionProps) {
  const utils = api.useUtils();
  const refresh = useRefresh();
  const fulfill = api.need.fulfill.useMutation({
    onSuccess: () => refresh(() => utils.need.getAll.invalidate()),
  });

  return (
    <ActionButton
      label="I got you"
      doneLabel={`+${credits} credits`}
      pending={fulfill.isPending}
      done={fulfill.isSuccess}
      error={fulfill.error?.message}
      onClick={() => fulfill.mutate({ id })}
    />
  );
}

function OfferAction({ id, credits }: ActionProps) {
  const utils = api.useUtils();
  const refresh = useRefresh();
  const claim = api.offer.claim.useMutation({
    onSuccess: () => refresh(() => utils.offer.getAll.invalidate()),
  });

  return (
    <ActionButton
      label={`Claim for ${credits}`}
      doneLabel={`Claimed, -${credits}`}
      pending={claim.isPending}
      done={claim.isSuccess}
      error={claim.error?.message}
      onClick={() => claim.mutate({ id })}
    />
  );
}

type FeedActionProps = ActionProps & {
  kind: "need" | "offer";
  ownerId: string;
  currentUserId: string | null;
};

export function FeedAction({
  kind,
  ownerId,
  currentUserId,
  ...rest
}: FeedActionProps) {
  if (!currentUserId) {
    return (
      <ButtonLink href="/api/auth/signin" variant="outline">
        Sign in to {kind === "need" ? "help" : "claim"}
      </ButtonLink>
    );
  }

  if (ownerId === currentUserId) {
    return (
      <span className="text-xs font-bold tracking-widest text-purple-400 uppercase">
        Your post
      </span>
    );
  }

  return kind === "need" ? <NeedAction {...rest} /> : <OfferAction {...rest} />;
}
