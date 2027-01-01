import { redirect } from "next/navigation";

import { Arrow, Button } from "~/app/_components/ui/button";
import { Coins } from "~/app/_components/ui/coins";
import { auth, signIn } from "~/server/auth";

const safeTarget = (raw: string | string[] | undefined) => {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value?.startsWith("/") && !value.startsWith("//") ? value : "/";
};

type SignInPageProps = {
  searchParams: Promise<{ callbackUrl?: string | string[] }>;
};

export const metadata = { title: "Sign in. Ripple" };

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const target = safeTarget((await searchParams).callbackUrl);
  const session = await auth();
  if (session?.user) redirect(target);

  return (
    <main
      id="main"
      className="ground-violet pt-stage pb-section grid min-h-dvh items-start text-white lg:items-center"
    >
      <div className="wrap gap-panel grid lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div>
          <h1 className="font-display tracking-display text-6xl leading-[0.88] font-extrabold md:text-8xl">
            Join the ripple
          </h1>
          <p className="mt-gutter max-w-md text-lg">
            Post what you need, help where you can. New accounts start with
            these 5 credits.
          </p>
          <div className="mt-gutter">
            <Coins count={5} />
          </div>
        </div>

        <div className="space-y-cozy">
          <form
            action={async () => {
              "use server";
              await signIn("google", { redirectTo: target });
            }}
          >
            <Button variant="coin" size="lg" className="w-full">
              Continue with Google <Arrow />
            </Button>
          </form>

          <form
            action={async () => {
              "use server";
              await signIn("demo", { redirectTo: target });
            }}
            className="text-ink surface-floating p-roomy rounded-[2rem]"
          >
            <h2 className="font-display text-2xl font-bold">Just looking?</h2>
            <p className="mt-tight text-base">
              Try Ripple as Maya, a sophomore with a bill due before her aid
              lands. Her board, credits and GradBuddy plan are ready, and the
              data resets each time you start.
            </p>
            <Button variant="dark" size="lg" className="mt-gutter w-full">
              Try the demo as Maya
            </Button>
          </form>
        </div>
      </div>
    </main>
  );
}
