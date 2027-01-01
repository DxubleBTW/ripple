"use client";

import { useState } from "react";

import { AidGapForm } from "~/app/_components/aid/aid-gap-form";
import { AidNote, ReturnRule } from "~/app/_components/loan/aid-note";
import { GapSection } from "~/app/_components/loan/gap-section";
import { MajorCompare } from "~/app/_components/loan/major-compare";
import {
  SchoolForm,
  type PickedSchool,
} from "~/app/_components/loan/school-form";
import {
  scenarioCash,
  TowerLab,
  type Scenario,
} from "~/app/_components/loan/tower-lab";
import { Button } from "~/app/_components/ui/button";
import { ErrorState, Loading } from "~/app/_components/ui/states";
import { EXAMPLE_LOAN, EXAMPLE_STUDENT } from "~/lib/example-plan";
import { formatMoney } from "~/lib/gap";
import { OVER_BUDGET } from "~/lib/plan-figures";
import { toLoan } from "~/lib/ripple";
import { api, type RouterOutputs } from "~/trpc/react";

type Plan = NonNullable<RouterOutputs["aid"]["get"]>;

const EXAMPLE: PickedSchool = {
  loan: EXAMPLE_LOAN,
  label: `${EXAMPLE_STUDENT.major} at ${EXAMPLE_STUDENT.college}, family income ${formatMoney(EXAMPLE_STUDENT.familyIncome)}`,
  url: null,
  overBudget: false,
};

function PlanDetails({ plan }: { plan: Plan }) {
  if (!plan.planTitle) return null;
  return (
    <div>
      <h2 className="display head-lg">{plan.planTitle}</h2>
      {plan.planLead && (
        <p className="text-dim mt-5 max-w-xl text-lg">{plan.planLead}</p>
      )}
      {plan.startingSalary && plan.incomeSharePct ? (
        <p className="mt-4 max-w-xl text-lg">
          The payment is about {Math.round(plan.incomeSharePct)}% of a{" "}
          {formatMoney(plan.startingSalary)} starting salary in this major.
        </p>
      ) : null}
      {plan.planUrl && (
        <p className="mt-6">
          <a
            href={plan.planUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="link"
          >
            Open this plan on GradBuddy
          </a>
        </p>
      )}
    </div>
  );
}

function Source({ school }: { school: PickedSchool }) {
  const { loan, label, url, overBudget } = school;
  return (
    <>
      {school === EXAMPLE
        ? "This one is an example from GradBuddy"
        : "This one comes from GradBuddy"}{" "}
      for {label}: {formatMoney(loan.totalBorrowed)} borrowed and{" "}
      {loan.repaymentMonths} payments of about{" "}
      {formatMoney(loan.monthlyPayment)}.
      {overBudget &&
        " That is the minimum over ten years, and GradBuddy says it is more than this major’s starting pay can comfortably cover."}{" "}
      Estimates, not an offer.
      {url && (
        <>
          {" "}
          <a
            className="link text-paper"
            href={url}
            target="_blank"
            rel="noreferrer noopener"
          >
            Open it on GradBuddy
          </a>
        </>
      )}
    </>
  );
}

function YourSchool({
  plan,
  userId,
  onPick,
}: {
  plan: Plan | null;
  userId: string | null;
  onPick: (school: PickedSchool) => void;
}) {
  const toTop = () => window.scrollTo({ top: 0 });
  return (
    <section
      id="school"
      className="border-line scroll-mt-16 border-t py-20 md:py-28"
    >
      <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-20">
        <div>
          <h2 className="display head-lg">
            {plan ? "Change your details" : "See it with your own loan"}
          </h2>
          <p className="text-dim mt-4 max-w-md text-lg">
            Tell GradBuddy your school and major. It works out what you&rsquo;d
            likely borrow, and the tower rebuilds to match.
          </p>
        </div>
        {userId ? (
          <AidGapForm initial={plan} onSaved={toTop} />
        ) : (
          <SchoolForm
            onPlan={(school) => {
              onPick(school);
              toTop();
            }}
          />
        )}
      </div>
    </section>
  );
}

export function PlanView({ userId }: { userId: string | null }) {
  const signedIn = userId !== null;
  const plan = api.aid.get.useQuery(undefined, { enabled: signedIn });
  const kept = api.aid.kept.useQuery(undefined, { enabled: signedIn });
  const [picked, setPicked] = useState<PickedSchool | null>(null);
  const [choice, setChoice] = useState<Scenario | null>(null);

  if (signedIn && (plan.isError || kept.isError)) {
    return (
      <div className="wrap min-h-svh pt-32">
        <ErrorState
          message="Your loan did not load"
          onRetry={() => {
            void plan.refetch();
            void kept.refetch();
          }}
        />
      </div>
    );
  }
  if (signedIn && (plan.isPending || kept.isPending)) {
    return (
      <div className="min-h-svh pt-32">
        <Loading label="Stacking up the days" />
      </div>
    );
  }

  const mine = plan.data ?? null;
  const loan = toLoan(mine);
  const own: PickedSchool | null =
    mine && loan
      ? {
          loan,
          label: `${mine.major} at ${mine.collegeName}, family income ${formatMoney(mine.familyIncome)}`,
          url: mine.planUrl,
          overBudget: mine.planKind === OVER_BUDGET,
        }
      : null;
  const school = own ?? picked ?? EXAMPLE;
  const past = kept.data && kept.data.total > 0 ? kept.data : null;
  const scenario = choice ?? { picked: past ? [] : ["book"], terms: 1 };
  const cash = scenarioCash(scenario) + (past?.total ?? 0);

  return (
    <>
      <TowerLab
        loan={school.loan}
        source={<Source school={school} />}
        past={past}
        scenario={scenario}
        onChange={setChoice}
      />

      {mine && !loan && (
        <section className="border-line border-t py-16">
          <div className="wrap">
            <h2 className="display head-lg">
              {mine.totalBorrowed === 0
                ? "You may not need a loan at all"
                : "GradBuddy hasn’t sent your plan yet"}
            </h2>
            <p className="text-dim mt-4 max-w-xl text-lg">
              {mine.totalBorrowed === 0
                ? "GradBuddy expects you to cover school without borrowing, so the tower above is an example."
                : "The tower above is an example until it does. Your details are saved, so you can ask again."}
            </p>
            <Button
              className="mt-6"
              onClick={() =>
                document.getElementById("school")?.scrollIntoView()
              }
            >
              Check your details
            </Button>
          </div>
        </section>
      )}

      {cash > 0 && (
        <section className="border-line border-t py-20 md:py-28">
          <div className="wrap grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
            <div>
              <h2 className="display head-lg">
                It only counts if you ask for a smaller loan
              </h2>
              <p className="text-dim mt-5 max-w-lg text-lg">
                Ripple can&rsquo;t touch your loan. Your aid office can. Send
                them this note once you know you won&rsquo;t need the money.
              </p>
              <div className="mt-5">
                <ReturnRule />
              </div>
            </div>
            <AidNote amount={cash} collegeName={mine?.collegeName} />
          </div>
        </section>
      )}

      {mine && userId && <GapSection plan={mine} userId={userId} />}

      {mine?.planTitle && (
        <section className="border-line border-t py-20 md:py-28">
          <div className="wrap grid gap-14 lg:grid-cols-2 lg:gap-20">
            <PlanDetails plan={mine} />
            <MajorCompare plan={mine} />
          </div>
        </section>
      )}

      <YourSchool plan={mine} userId={userId} onPick={setPicked} />
    </>
  );
}
