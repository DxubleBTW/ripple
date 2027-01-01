"use client";

import { useId, useMemo, useState } from "react";

import {
  NeedList,
  OfferList,
  TransactionList,
} from "~/app/_components/profile/profile-lists";
import { ProfileRoom } from "~/app/_components/profile/profile-room";
import { ErrorState, Loading } from "~/app/_components/ui/states";
import { panelId, tabId, Tabs } from "~/app/_components/ui/tabs";
import { keepsakesOf } from "~/lib/keepsakes";
import { summarizeLedger } from "~/lib/ledger";
import { api } from "~/trpc/react";

const TABS = [
  { id: "credits", label: "Credits" },
  { id: "needs", label: "Needs" },
  { id: "offers", label: "Offers" },
] as const;

type TabId = (typeof TABS)[number]["id"];

type ProfileViewProps = { userId: string; name: string };

export function ProfileView({ userId, name }: ProfileViewProps) {
  const idBase = useId();
  const [tab, setTab] = useState<TabId>("credits");
  const balance = api.credit.getBalance.useQuery();
  const transactions = api.credit.getTransactions.useQuery();
  const needs = api.need.getMine.useQuery();
  const offers = api.offer.getMine.useQuery();

  const totals = useMemo(
    () => summarizeLedger(transactions.data ?? [], needs.data ?? [], userId),
    [transactions.data, needs.data, userId],
  );

  const things = useMemo(
    () => keepsakesOf(needs.data ?? [], offers.data ?? [], userId),
    [needs.data, offers.data, userId],
  );

  const active = { credits: transactions, needs, offers }[tab];

  return (
    <>
      <ProfileRoom name={name} balance={balance.data} things={things} />
      <section className="wrap py-16 md:py-24">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <h2 className="display head-lg">Where your credits went</h2>
          <dl className="flex flex-wrap gap-x-8 gap-y-3">
            {(
              [
                ["Earned", totals.earned],
                ["Spent", totals.spent],
                ["Held for your posts", totals.held],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="flex flex-col-reverse">
                <dt className="text-dim">{label}</dt>
                <dd className="display text-3xl">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <Tabs
          label="Your activity"
          idBase={idBase}
          tabs={TABS}
          value={tab}
          onChange={setTab}
        />
        <div
          role="tabpanel"
          id={panelId(idBase, tab)}
          aria-labelledby={tabId(idBase, tab)}
          tabIndex={0}
          className="mt-8"
        >
          {active.isError ? (
            <ErrorState
              message="Your history did not load"
              onRetry={() => void active.refetch()}
            />
          ) : active.isPending ? (
            <Loading label="Loading your history" />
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
