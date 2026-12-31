"use client";

import { HistoryRow } from "~/app/_components/profile/history-row";
import { EmptyState } from "~/app/_components/ui/states";
import { categoryLabel } from "~/lib/categories";
import { timeAgo } from "~/lib/time";
import { type RouterOutputs } from "~/trpc/react";

type Needs = RouterOutputs["need"]["getMine"];
type Offers = RouterOutputs["offer"]["getMine"];
type Transactions = RouterOutputs["credit"]["getTransactions"];

const List = ({ children }: { children: React.ReactNode }) => (
  <ul className="space-y-3">{children}</ul>
);

export function NeedList({ needs, userId }: { needs: Needs; userId: string }) {
  if (needs.length === 0) {
    return (
      <EmptyState
        title="No needs yet"
        body="Post a need, or fulfill someone else's, and it shows up here."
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
          meta={`${need.createdById === userId ? "You asked" : "You helped"} · ${categoryLabel(need.category)} · ${timeAgo(need.createdAt)}`}
          badge={need.fulfilled ? "Fulfilled" : "Open"}
          amount={`${need.credits}`}
          tone={
            !need.fulfilled
              ? "neutral"
              : need.createdById === userId
                ? "down"
                : "up"
          }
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
          meta={`${offer.createdById === userId ? "You offered" : "You claimed"} · ${categoryLabel(offer.category)} · ${timeAgo(offer.createdAt)}`}
          badge={offer.claimed ? "Claimed" : "Open"}
          amount={`${offer.credits}`}
          tone={
            !offer.claimed
              ? "neutral"
              : offer.createdById === userId
                ? "up"
                : "down"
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
          amount={`${tx.amount > 0 ? "+" : ""}${tx.amount}`}
          tone={tx.amount > 0 ? "up" : "down"}
        />
      ))}
    </List>
  );
}
