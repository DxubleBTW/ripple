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
import { itemKey, type FeedItem } from "~/lib/feed";

type FeedActionProps = {
  item: FeedItem;
  currentUserId: string | null;
  onDone?: () => void;
};

const Status = ({ children }: { children: React.ReactNode }) => (
  <p className="font-semibold">{children}</p>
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
    <div className="space-y-3">
      <Status>This is your post.</Status>
      <CancelNeedButton id={item.id} />
    </div>
  );
}

function OtherNeed({
  item,
  currentUserId,
  onDone,
}: {
  item: FeedItem;
  currentUserId: string;
  onDone?: () => void;
}) {
  if (item.claimedById === currentUserId) {
    return <ReleaseNeedButton id={item.id} />;
  }
  if (item.claimedById) return <Status>Someone else is already on it.</Status>;
  return (
    <ClaimNeedButton id={item.id} credits={item.credits} onDone={onDone} />
  );
}

export function FeedAction({ item, currentUserId, onDone }: FeedActionProps) {
  if (!currentUserId) {
    return (
      <ButtonLink
        href={`/signin?callbackUrl=${encodeURIComponent(`/board?post=${itemKey(item)}`)}`}
      >
        Sign in to {item.kind === "need" ? "help" : "claim"}
      </ButtonLink>
    );
  }

  const mine = item.ownerId === currentUserId;

  if (item.kind === "offer") {
    return mine ? (
      <CancelOfferButton id={item.id} />
    ) : (
      <ClaimOfferButton id={item.id} credits={item.credits} onDone={onDone} />
    );
  }

  return mine ? (
    <OwnNeed item={item} />
  ) : (
    <OtherNeed item={item} currentUserId={currentUserId} onDone={onDone} />
  );
}
