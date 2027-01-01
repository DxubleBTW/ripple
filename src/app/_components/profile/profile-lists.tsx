"use client";

import {
  CancelNeedButton,
  ConfirmNeedButton,
  ReleaseNeedButton,
} from "~/app/_components/feed/need-actions";
import { CancelOfferButton } from "~/app/_components/feed/offer-actions";
import { StoneRow } from "~/app/_components/profile/stone-row";
import { EmptyState } from "~/app/_components/ui/states";
import { timeAgo } from "~/lib/time";
import { type RouterOutputs } from "~/trpc/react";

type Needs = RouterOutputs["need"]["getMine"];
type Need = Needs[number];
type Offers = RouterOutputs["offer"]["getMine"];
type Transactions = RouterOutputs["credit"]["getTransactions"];

const List = ({ children }: { children: React.ReactNode }) => (
  <ul className="divide-water/25 divide-y-2">{children}</ul>
);

const firstName = (name: string | null | undefined) =>
  name?.split(" ")[0] ?? "them";

function needBadge(need: Need, userId: string) {
  if (need.cancelled) return "Cancelled";
  if (need.fulfilled) return "Done";
  if (need.claimedById) {
    return need.claimedById === userId
      ? "It is yours until they confirm"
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
      {needs.map((need) => (
        <StoneRow
          key={need.id}
          seed={need.id}
          category={need.category}
          title={need.title}
          meta={`${need.createdById === userId ? "You asked" : "You are helping"} ${timeAgo(need.createdAt)}. ${needBadge(need, userId)}.`}
          amount={`${need.credits}`}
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
      {offers.map((offer) => (
        <StoneRow
          key={offer.id}
          seed={offer.id}
          category={offer.category}
          title={offer.title}
          meta={`${offer.createdById === userId ? "You offered this" : "You claimed this"} ${timeAgo(offer.createdAt)}. ${offer.cancelled ? "Withdrawn" : offer.claimed ? "Claimed" : "Open"}.`}
          amount={`${offer.credits}`}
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
      {transactions.map((tx) => (
        <StoneRow
          key={tx.id}
          seed={tx.id}
          category={tx.amount > 0 ? "notes" : "other"}
          title={tx.reason}
          meta={timeAgo(tx.createdAt)}
          amount={`${tx.amount > 0 ? "+" : ""}${tx.amount}`}
        />
      ))}
    </List>
  );
}
