"use client";

import {
  CancelNeedButton,
  ConfirmNeedButton,
  ReleaseNeedButton,
} from "~/app/_components/feed/need-actions";
import { CancelOfferButton } from "~/app/_components/feed/offer-actions";
import { Button, ButtonLink } from "~/app/_components/ui/button";
import { canClaim } from "~/lib/deck";
import { type FeedItem } from "~/lib/feed";

type CardActionProps = {
  item: FeedItem;
  currentUserId: string | null;
  inDeck?: boolean;
  onClaim: () => void;
};

export function CardAction({
  item,
  currentUserId,
  inDeck,
  onClaim,
}: CardActionProps) {
  if (inDeck && canClaim(item, currentUserId)) return null;

  if (!currentUserId) {
    return (
      <ButtonLink href="/signin" variant="dark" className="w-full">
        Sign in to {item.kind === "need" ? "help" : "claim"}
      </ButtonLink>
    );
  }

  if (item.ownerId === currentUserId) {
    if (item.kind === "offer") return <CancelOfferButton id={item.id} />;
    return item.claimedById ? (
      <ConfirmNeedButton
        id={item.id}
        helper={item.claimedByName?.split(" ")[0] ?? "they"}
      />
    ) : (
      <CancelNeedButton id={item.id} />
    );
  }

  if (item.claimedById === currentUserId) {
    return <ReleaseNeedButton id={item.id} />;
  }

  if (item.claimedById) {
    return <p className="font-semibold">Someone is already on this one.</p>;
  }

  return (
    <Button type="button" variant="dark" className="w-full" onClick={onClaim}>
      {item.kind === "need" ? "I got you" : `Claim for ${item.credits}`}
    </Button>
  );
}
