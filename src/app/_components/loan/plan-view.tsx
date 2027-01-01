"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { AidGapForm } from "~/app/_components/aid/aid-gap-form";
import { AidNote, ReturnRule } from "~/app/_components/loan/aid-note";
import { GapSection } from "~/app/_components/loan/gap-section";
import { MajorCompare } from "~/app/_components/loan/major-compare";
import { StepPath } from "~/app/_components/loan/step-path";
import { Button, ButtonLink } from "~/app/_components/ui/button";
import { CountUp } from "~/app/_components/ui/count-up";
import { ErrorState, Loading } from "~/app/_components/ui/states";
import { formatMoney } from "~/lib/gap";
import { rippleOf, toLoan, type Loan } from "~/lib/ripple";
import { api, type RouterOutputs } from "~/trpc/react";

type Plan = NonNullable<RouterOutputs["aid"]["get"]>;
type Kept = RouterOutputs["aid"]["kept"];

function Kept({ plan, loan, kept }: { plan: Plan; loan: Loan; kept: Kept }) {
  const ripple = rippleOf(kept.total, loan);

  return (
    <>
      <section className="bg-lily pt-28 pb-14 md:pt-36 md:pb-20">
        <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
          <div>
            <h1 className="display head-xl">
              {kept.total > 0 ? (
                <>
                  Your loan ends <CountUp value={Math.round(ripple.days)} />{" "}
                  {Math.round(ripple.days) === 1 ? "day" : "days"} sooner
                </>
              ) : (
                <>Your loan is {loan.repaymentMonths} payments long</>
              )}
            </h1>
            <p className="mt-6 max-w-xl text-lg">
              {kept.total > 0 ? (
                <>
                  Classmates covered {formatMoney(kept.total)} you would have
                  paid in cash. Borrow that much less and you never pay back{" "}
                  {formatMoney(ripple.neverRepaid)}.
                </>
              ) : (
                <>
                  Claim an offer with a cash price, or get help with something
                  you would have paid for, and these stones start to sink.
                </>
              )}
            </p>
          </div>
          {kept.favors.length > 0 ? (
            <ul className="divide-water/30 divide-y-2">
              {kept.favors.slice(0, 5).map((favor) => (
                <li
                  key={favor.id}
                  className="flex items-baseline justify-between gap-5 py-3"
                >
                  <span className="min-w-0 font-medium break-words">
                    {favor.title}
                  </span>
                  <span className="display text-2xl">
                    {formatMoney(favor.cash)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div>
              <ButtonLink href="/board">Find an offer</ButtonLink>
            </div>
          )}
        </div>
      </section>

      <section className="bg-water text-foam py-12 md:py-16">
        <div className="wrap">
          <p className="mb-6 max-w-2xl text-lg">
            GradBuddy&rsquo;s plan for {plan.major} at {plan.collegeName} is{" "}
            {formatMoney(loan.monthlyPayment)} a month. Every stone is one
            payment, and the yellow one is your last.
          </p>
          <StepPath months={loan.repaymentMonths} removed={ripple.months} />
        </div>
      </section>

      {kept.total > 0 && (
        <section className="bg-lily-pale py-20 md:py-28">
          <div className="wrap grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
            <div>
              <h2 className="display head-lg">
                Send the {formatMoney(kept.total)} back
              </h2>
              <p className="mt-5 max-w-lg text-lg">
                Those days only count if you borrow less. Here is the note to
                your aid office, with your number in it.
              </p>
              <div className="mt-5">
                <ReturnRule />
              </div>
            </div>
            <AidNote amount={kept.total} collegeName={plan.collegeName} />
          </div>
        </section>
      )}
    </>
  );
}

function PlanDetails({ plan }: { plan: Plan }) {
  if (!plan.planTitle) return null;
  return (
    <div>
      <h2 className="display head-lg">{plan.planTitle}</h2>
      {plan.planLead && (
        <p className="mt-5 max-w-xl text-lg">{plan.planLead}</p>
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

function Setup({ plan, onDone }: { plan: Plan | null; onDone?: () => void }) {
  return (
    <section
      id="details"
      className="bg-lily min-h-svh scroll-mt-0 pt-28 pb-32 md:pt-36"
    >
      <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h1 className="display head-xl">How long is your loan?</h1>
          <p className="mt-5 max-w-md text-lg">
            GradBuddy prices your school and major and plans the loan. Ripple
            uses it to show what each favor is worth to you.
          </p>
          {onDone && (
            <Button variant="line" className="mt-6" onClick={onDone}>
              Back to your loan
            </Button>
          )}
        </div>
        <AidGapForm initial={plan} onSaved={onDone} />
      </div>
    </section>
  );
}

export function PlanView({ userId }: { userId: string }) {
  const plan = api.aid.get.useQuery();
  const kept = api.aid.kept.useQuery();
  const [editing, setEditing] = useState(false);
  const loan = useMemo(() => toLoan(plan.data), [plan.data]);

  if (plan.isError || kept.isError) {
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

  if (plan.isPending || kept.isPending) {
    return (
      <div className="bg-lily min-h-svh pt-32">
        <Loading label="Laying out the stones" />
      </div>
    );
  }

  if (!plan.data) return <Setup plan={null} />;
  if (editing) {
    return (
      <Setup
        plan={plan.data}
        onDone={() => {
          setEditing(false);
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }

  const edit = () => {
    setEditing(true);
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      {loan ? (
        <Kept plan={plan.data} loan={loan} kept={kept.data} />
      ) : (
        <section className="bg-lily pt-28 pb-16 md:pt-36">
          <div className="wrap">
            <h1 className="display head-xl">
              {plan.data.planTitle
                ? "No loan to shorten"
                : "GradBuddy has not answered yet"}
            </h1>
            <p className="mt-5 max-w-xl text-lg">
              {plan.data.planTitle
                ? "GradBuddy expects you to cover school without borrowing. Every favor you trade still keeps cash in your account."
                : "Your details are saved. Ask again and your plan will show up here."}
            </p>
            <Button className="mt-6" onClick={edit}>
              Check your details
            </Button>
          </div>
        </section>
      )}
      <GapSection plan={plan.data} userId={userId} />
      <section className="bg-yolk pt-20 pb-32 md:py-28">
        <div className="wrap grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <PlanDetails plan={plan.data} />
            <Button className="mt-8" onClick={edit}>
              Change your details
            </Button>
            <p className="mt-6">
              Looking for credits instead?{" "}
              <Link href="/profile" className="link">
                See your history
              </Link>
            </p>
          </div>
          <MajorCompare plan={plan.data} />
        </div>
      </section>
    </>
  );
}
