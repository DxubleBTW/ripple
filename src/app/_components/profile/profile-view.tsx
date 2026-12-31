"use client";

import { useState } from "react";

import { ProfileHeader } from "~/app/_components/profile/profile-header";
import {
  NeedList,
  OfferList,
  TransactionList,
} from "~/app/_components/profile/profile-lists";
import { ErrorState, SkeletonList } from "~/app/_components/ui/states";
import { Tabs } from "~/app/_components/ui/tabs";
import { api } from "~/trpc/react";

const TABS = [
  { id: "credits", label: "Credits" },
  { id: "needs", label: "Needs" },
  { id: "offers", label: "Offers" },
] as const;

type TabId = (typeof TABS)[number]["id"];

type ProfileViewProps = { userId: string; name: string };

export function ProfileView({ userId, name }: ProfileViewProps) {
  const [tab, setTab] = useState<TabId>("credits");
  const balance = api.credit.getBalance.useQuery();
  const transactions = api.credit.getTransactions.useQuery();
  const needs = api.need.getMine.useQuery();
  const offers = api.offer.getMine.useQuery();

  const earned = (transactions.data ?? [])
    .filter((tx) => tx.amount > 0)
    .reduce((sum, tx) => sum + tx.amount, 0);
  const spent = (transactions.data ?? [])
    .filter((tx) => tx.amount < 0)
    .reduce((sum, tx) => sum - tx.amount, 0);

  const active = { credits: transactions, needs, offers }[tab];

  return (
    <>
      <ProfileHeader
        name={name}
        balance={balance.data}
        earned={earned}
        spent={spent}
      />
      <section className="wrap py-10 md:py-14">
        <Tabs
          tabs={TABS}
          value={tab}
          onChange={setTab}
          layoutId="profile-tab"
          className="w-fit"
        />
        <div className="mt-8">
          {active.isError ? (
            <ErrorState
              message="Could not load your history."
              onRetry={() => void active.refetch()}
            />
          ) : active.isPending ? (
            <SkeletonList count={3} className="[&>li]:h-20" />
          ) : tab === "credits" && transactions.data ? (
            <TransactionList transactions={transactions.data} />
          ) : tab === "needs" && needs.data ? (
            <NeedList needs={needs.data} userId={userId} />
          ) : offers.data ? (
            <OfferList offers={offers.data} userId={userId} />
          ) : null}
        </div>
      </section>
    </>
  );
}
