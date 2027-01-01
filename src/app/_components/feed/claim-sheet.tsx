"use client";

import { useEffect, useId, useRef, useState } from "react";

import { claimCopy } from "~/app/_components/feed/claim-copy";
import { useClaim } from "~/app/_components/feed/use-claim";
import { Button, ButtonLink } from "~/app/_components/ui/button";
import { Coins } from "~/app/_components/ui/coins";
import { type FeedItem } from "~/lib/feed";

type ClaimSheetProps = {
  item: FeedItem;
  signedIn: boolean;
  onClose: () => void;
};

const acceptLabel = (item: FeedItem, pending: boolean) => {
  if (pending) return "Claiming";
  return item.kind === "need" ? "I got you" : `Claim for ${item.credits}`;
};

export function ClaimSheet({ item, signedIn, onClose }: ClaimSheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [closing, setClosing] = useState(false);
  const headingId = useId();
  const claim = useClaim(item);
  const copy = claimCopy(item, claim);
  const leave = () => {
    const sheet = ref.current;
    if (!sheet || closing) return;
    const now = getComputedStyle(sheet);
    sheet.style.setProperty("--sheet-from", now.transform);
    sheet.style.setProperty("--sheet-fade", now.opacity);
    sheet.style.setProperty(
      "--sheet-dim",
      getComputedStyle(sheet, "::backdrop").opacity,
    );
    setClosing(true);
  };

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={headingId}
      data-closing={closing ? "" : undefined}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        leave();
      }}
      onAnimationEnd={(event) => {
        if (closing && event.target === ref.current) ref.current.close();
      }}
      onClick={(event) => {
        if (event.target === ref.current) leave();
      }}
      className="sheet text-ink surface-floating mx-auto mt-auto mb-0 w-full max-w-lg rounded-t-[2rem] sm:mb-auto sm:rounded-[2rem]"
    >
      <div className="p-roomy pb-panel" aria-live="polite">
        <Coins count={item.credits} held={!claim.done} />
        <h2
          id={headingId}
          className="font-display tracking-display mt-cozy text-4xl leading-none font-extrabold"
        >
          {copy.heading}
        </h2>
        <p className="mt-snug text-lg font-semibold break-words">
          {item.title}
        </p>
        <p className="mt-tight text-base break-words">{copy.body}</p>
        {claim.error && (
          <p role="alert" className="text-debt mt-snug font-semibold">
            {claim.error}
          </p>
        )}
        <div className="mt-roomy gap-snug flex">
          {claim.done ? (
            <Button
              type="button"
              variant="dark"
              size="lg"
              className="flex-1"
              onClick={leave}
            >
              Done
            </Button>
          ) : (
            <>
              <Button type="button" variant="outline" size="lg" onClick={leave}>
                Not now
              </Button>
              {signedIn ? (
                <Button
                  type="button"
                  size="lg"
                  className="flex-1"
                  disabled={claim.pending}
                  onClick={claim.claim}
                >
                  {acceptLabel(item, claim.pending)}
                </Button>
              ) : (
                <ButtonLink href="/signin" size="lg" className="flex-1">
                  Sign in first
                </ButtonLink>
              )}
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
