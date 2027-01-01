"use client";

import { useId, useMemo, useState } from "react";

import { ProfileHeader } from "~/app/_components/profile/profile-header";
import {
  NeedList,
  OfferList,
  TransactionList,
} from "~/app/_components/profile/profile-lists";
import { ErrorState, Loading } from "~/app/_components/ui/states";
import { panelId, tabId, Tabs } from "~/app/_components/ui/tabs";
import { circleOf } from "~/lib/circle";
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

  const circle = useMemo(
    () => circleOf([...(needs.data ?? []), ...(offers.data ?? [])], userId),
    [needs.data, offers.data, userId],
  );

  const active = { credits: transactions, needs, offers }[tab];

  return (
    <div className="wrap">
      <ProfileHeader
        name={name}
        circle={circle}
        balance={balance.data}
        earned={totals.earned}
        spent={totals.spent}
        held={totals.held}
      />
      <section className="mt-14">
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
    </div>
  );
}
