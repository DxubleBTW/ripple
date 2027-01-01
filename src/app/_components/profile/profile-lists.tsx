"use client";

import {
  CancelNeedButton,
  ConfirmNeedButton,
  ReleaseNeedButton,
} from "~/app/_components/feed/need-actions";
import { CancelOfferButton } from "~/app/_components/feed/offer-actions";
import { HistoryRow } from "~/app/_components/profile/history-row";
import { EmptyState } from "~/app/_components/ui/states";
import { categoryLabel } from "~/lib/categories";
import { timeAgo } from "~/lib/time";
import { type RouterOutputs } from "~/trpc/react";

type Needs = RouterOutputs["need"]["getMine"];
type Need = Needs[number];
type Offers = RouterOutputs["offer"]["getMine"];
type Transactions = RouterOutputs["credit"]["getTransactions"];

const List = ({ children }: { children: React.ReactNode }) => (
  <ul className="space-y-snug">{children}</ul>
);

const firstName = (name: string | null | undefined) =>
  name?.split(" ")[0] ?? "them";

function needBadge(need: Need, userId: string) {
  if (need.cancelled) return "Cancelled";
  if (need.fulfilled) return "Fulfilled";
  if (need.claimedById) {
    return need.claimedById === userId
      ? "You are on it"
      : `${firstName(need.claimedBy?.name)} is on it`;
  }
  return "Open";
}

function needAction(need: Need, userId: string) {
  if (need.fulfilled || need.cancelled) return null;
  if (need.createdById === userId) {
    return need.claimedById ? (
      <ConfirmNeedButton
        id={need.id}
        helper={firstName(need.claimedBy?.name)}
      />
    ) : (
      <CancelNeedButton id={need.id} />
    );
  }
  return need.claimedById === userId ? (
    <ReleaseNeedButton id={need.id} />
  ) : null;
}

function needTone(need: Need, userId: string) {
  if (!need.fulfilled) return "neutral" as const;
  return need.createdById === userId ? ("down" as const) : ("up" as const);
}

export function NeedList({ needs, userId }: { needs: Needs; userId: string }) {
  if (needs.length === 0) {
    return (
      <EmptyState
        title="No needs yet"
        body="Post a need, or help someone else, and it shows up here."
        href="/needs/new"
        cta="Post a need"
      />
    );
  }

  return (
    <List>
      {needs.map((need, index) => (
        <HistoryRow
          key={need.id}
          index={index}
          title={need.title}
          meta={`${categoryLabel(need.category)} need ${need.createdById === userId ? "you posted" : "you took on"} ${timeAgo(need.createdAt)}`}
          coins={need.credits}
          held={need.escrowed && !need.fulfilled && !need.cancelled}
          badge={needBadge(need, userId)}
          amount={`${need.credits}`}
          tone={needTone(need, userId)}
          note={need.contact ? `Contact: ${need.contact}` : undefined}
          action={needAction(need, userId)}
        />
      ))}
    </List>
  );
}

export function OfferList({
  offers,
  userId,
}: {
  offers: Offers;
  userId: string;
}) {
  if (offers.length === 0) {
    return (
      <EmptyState
        title="No offers yet"
        body="Offer a skill or a ride and let classmates claim it."
        href="/offers/new"
        cta="Post an offer"
      />
    );
  }

  return (
    <List>
      {offers.map((offer, index) => (
        <HistoryRow
          key={offer.id}
          index={index}
          title={offer.title}
          meta={`${categoryLabel(offer.category)} offer ${offer.createdById === userId ? "you posted" : "you claimed, posted"} ${timeAgo(offer.createdAt)}`}
          coins={offer.credits}
          badge={
            offer.cancelled ? "Withdrawn" : offer.claimed ? "Claimed" : "Open"
          }
          amount={`${offer.credits}`}
          tone={
            !offer.claimed
              ? "neutral"
              : offer.createdById === userId
                ? "up"
                : "down"
          }
          action={
            offer.createdById === userId &&
            !offer.claimed &&
            !offer.cancelled ? (
              <CancelOfferButton id={offer.id} />
            ) : null
          }
        />
      ))}
    </List>
  );
}

export function TransactionList({
  transactions,
}: {
  transactions: Transactions;
}) {
  if (transactions.length === 0) {
    return (
      <EmptyState
        title="No credit activity"
        body="Every credit you earn or spend is logged here."
      />
    );
  }

  return (
    <List>
      {transactions.map((tx, index) => (
        <HistoryRow
          key={tx.id}
          index={index}
          title={tx.reason}
          meta={timeAgo(tx.createdAt)}
          coins={Math.abs(tx.amount)}
          held={tx.reason.startsWith("Held for")}
          amount={`${tx.amount > 0 ? "+" : ""}${tx.amount}`}
          tone={tx.amount > 0 ? "up" : "down"}
        />
      ))}
    </List>
  );
}
