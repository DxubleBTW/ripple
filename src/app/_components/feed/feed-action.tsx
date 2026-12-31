"use client";

import {
  CancelNeedButton,
  ClaimNeedButton,
  ConfirmNeedButton,
  ReleaseNeedButton,
} from "~/app/_components/feed/need-actions";
import {
  CancelOfferButton,
  ClaimOfferButton,
} from "~/app/_components/feed/offer-actions";
import { ButtonLink } from "~/app/_components/ui/button";
import { type FeedItem } from "~/lib/feed";

type FeedActionProps = { item: FeedItem; currentUserId: string | null };

const Status = ({ children }: { children: React.ReactNode }) => (
  <span className="text-right text-xs font-bold tracking-wide text-purple-800 uppercase">
    {children}
  </span>
);

function OwnNeed({ item }: { item: FeedItem }) {
  if (item.claimedById) {
    return (
      <ConfirmNeedButton
        id={item.id}
        helper={item.claimedByName?.split(" ")[0] ?? "them"}
      />
    );
  }
  return (
    <div className="flex flex-col items-end gap-2">
      <Status>Your post</Status>
      <CancelNeedButton id={item.id} />
    </div>
  );
}

function OtherNeed({
  item,
  currentUserId,
}: {
  item: FeedItem;
  currentUserId: string;
}) {
  if (item.claimedById === currentUserId) {
    return <ReleaseNeedButton id={item.id} />;
  }
  if (item.claimedById) return <Status>Someone is on it</Status>;
  return <ClaimNeedButton id={item.id} credits={item.credits} />;
}

export function FeedAction({ item, currentUserId }: FeedActionProps) {
  if (!currentUserId) {
    return (
      <ButtonLink href="/signin" variant="outline">
        Sign in to {item.kind === "need" ? "help" : "claim"}
      </ButtonLink>
    );
  }

  const mine = item.ownerId === currentUserId;

  if (item.kind === "offer") {
    return mine ? (
      <CancelOfferButton id={item.id} />
    ) : (
      <ClaimOfferButton id={item.id} credits={item.credits} />
    );
  }

  return mine ? (
    <OwnNeed item={item} />
  ) : (
    <OtherNeed item={item} currentUserId={currentUserId} />
  );
}
