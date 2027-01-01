import { redirect } from "next/navigation";

import { AidGapView } from "~/app/_components/aid/aid-gap-view";
import { GradBuddyStatus } from "~/app/_components/aid/gradbuddy-status";
import { auth } from "~/server/auth";

export default async function AidGapPage() {
  const session = await auth();
  if (!session?.user) redirect("/signin?callbackUrl=/aid-gap");

  return (
    <main id="main" className="pt-stage pb-section md:pt-crown md:pb-stage">
      <div className="wrap">
        <h1 className="font-display tracking-display max-w-4xl text-5xl leading-[0.9] font-extrabold md:text-7xl">
          Watch your money until aid lands
        </h1>
        <p className="mt-cozy max-w-xl text-lg">
          Drag through the weeks before your aid arrives. See when the pile runs
          out, and what helping a neighbor earns you.
        </p>
        <GradBuddyStatus />
        <div className="mt-roomy md:mt-panel">
          <AidGapView currentUserId={session.user.id} />
        </div>
      </div>
    </main>
  );
}
