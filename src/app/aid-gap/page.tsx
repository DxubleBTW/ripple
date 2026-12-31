import { redirect } from "next/navigation";

import { AidGapView } from "~/app/_components/aid/aid-gap-view";
import { GradBuddyStatus } from "~/app/_components/aid/gradbuddy-status";
import { auth } from "~/server/auth";

export default async function AidGapPage() {
  const session = await auth();
  if (!session?.user) redirect("/signin?callbackUrl=/aid-gap");

  return (
    <main id="main" className="relative overflow-hidden pt-32 md:pt-40">
      <div
        aria-hidden
        className="animate-float absolute top-20 -left-40 -z-10 size-[30rem] rounded-full bg-purple-300/40 blur-[110px]"
      />
      <div className="wrap">
        <h1 className="font-display max-w-3xl text-5xl leading-[0.9] font-extrabold tracking-tighter sm:text-6xl md:text-8xl">
          See the gap before it{" "}
          <span className="text-purple-700">sees you.</span>
        </h1>
        <p className="mt-5 max-w-xl text-lg text-purple-950/80">
          Tell us when aid lands and what is due. We map the weeks you could run
          short and point you to needs that earn credits in time.
        </p>
        <GradBuddyStatus />
        <div className="mt-10">
          <AidGapView />
        </div>
      </div>
    </main>
  );
}
