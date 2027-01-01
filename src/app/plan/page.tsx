import { PlanView } from "~/app/_components/loan/plan-view";
import { auth } from "~/server/auth";

export const metadata = { title: "Borrow less. Ripple" };

export default async function PlanPage() {
  const session = await auth();

  return (
    <main id="main">
      <PlanView
        userId={session?.user?.id ?? null}
        name={session?.user?.name ?? "Maya Chen"}
      />
    </main>
  );
}
