"use client";

import { useState } from "react";

import { StoneLink } from "~/app/_components/feed/stone-button";
import { useFeed } from "~/app/_components/feed/use-feed";
import { Handoff } from "~/app/_components/home/handoff";
import { Hero } from "~/app/_components/home/hero";
import { LoanLab, type PickedSchool } from "~/app/_components/home/loan-lab";
import { AidNote, ReturnRule } from "~/app/_components/loan/aid-note";
import { ButtonLink } from "~/app/_components/ui/button";
import { EXAMPLE_LOAN, EXAMPLE_STUDENT } from "~/lib/example-plan";
import { itemKey, sortItems } from "~/lib/feed";
import { formatMoney } from "~/lib/gap";
import { toLoan } from "~/lib/ripple";
import { api } from "~/trpc/react";

const EXAMPLE: PickedSchool = {
  loan: EXAMPLE_LOAN,
  label: `${EXAMPLE_STUDENT.major} at ${EXAMPLE_STUDENT.college}, family income ${formatMoney(EXAMPLE_STUDENT.familyIncome)}`,
  url: null,
};

function BoardPeek({ loan }: { loan: PickedSchool["loan"] }) {
  const feed = useFeed();
  const items = sortItems(feed.items, "urgent").slice(0, 5);
  if (items.length === 0) return null;

  return (
    <section className="bg-sky py-20 md:py-28">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <h2 className="display head-lg max-w-2xl">
            These classmates are waiting on a yes
          </h2>
          <ButtonLink href="/board">See the whole board</ButtonLink>
        </div>
        <ul className="mt-12 flex flex-wrap items-center justify-center gap-5 md:gap-7">
          {items.map((item) => (
            <li key={itemKey(item)}>
              <StoneLink item={item} loan={loan} onSky />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Landing({ signedIn }: { signedIn: boolean }) {
  const [picked, setPicked] = useState<PickedSchool | null>(null);
  const [cash, setCash] = useState(130);
  const kept = cash || 85;
  const plan = api.aid.get.useQuery(undefined, { enabled: signedIn });

  const ownLoan = toLoan(plan.data);
  const own: PickedSchool | null =
    plan.data && ownLoan
      ? {
          loan: ownLoan,
          label: `${plan.data.major} at ${plan.data.collegeName}, family income ${formatMoney(plan.data.familyIncome)}`,
          url: plan.data.planUrl,
        }
      : null;
  const school = picked ?? own ?? EXAMPLE;

  return (
    <main id="main">
      <Hero
        loan={school.loan}
        signedIn={signedIn}
        source={
          school === EXAMPLE
            ? "Example loan from GradBuddy: economics at Minnesota."
            : "Using your own GradBuddy plan."
        }
      />
      <LoanLab {...school} onSchool={setPicked} onCash={setCash} />
      <BoardPeek loan={school.loan} />
      <Handoff />
      <section className="bg-lily-pale py-20 md:py-28">
        <div className="wrap grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div>
            <h2 className="display head-lg">
              Credits stay on campus. The {formatMoney(kept)} goes back to your
              lender.
            </h2>
            <p className="mt-5 max-w-lg text-lg">
              Credits are not money and never turn into it. Ripple adds up the
              cash you kept and writes the note that makes your loan smaller.
            </p>
            <div className="mt-5">
              <ReturnRule />
            </div>
            <ButtonLink
              href={signedIn ? "/plan" : "/signin?callbackUrl=/plan"}
              className="mt-8"
            >
              {signedIn ? "See your loan" : "Start with your loan"}
            </ButtonLink>
          </div>
          <AidNote amount={kept} />
        </div>
      </section>
    </main>
  );
}
