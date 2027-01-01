import { redirect } from "next/navigation";

import { PlanView } from "~/app/_components/loan/plan-view";
import { auth } from "~/server/auth";

export const metadata = { title: "Your loan. Ripple" };

export default async function PlanPage() {
  const session = await auth();
  if (!session?.user) redirect("/signin?callbackUrl=/plan");

  return (
    <main id="main">
      <PlanView userId={session.user.id} />
    </main>
  );
}
