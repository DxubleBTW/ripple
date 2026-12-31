import { redirect } from "next/navigation";

import { Arrow, Button } from "~/app/_components/ui/button";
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
    <main id="main" className="relative overflow-hidden pt-32 pb-24 md:pt-44">
      <div
        aria-hidden
        className="animate-float absolute top-10 -right-32 -z-10 size-[30rem] rounded-full bg-purple-300/40 blur-[110px]"
      />
      <div className="wrap max-w-xl">
        <h1 className="font-display text-6xl leading-[0.9] font-extrabold tracking-tighter md:text-7xl">
          Join the ripple<span className="text-purple-700">.</span>
        </h1>
        <p className="mt-5 text-lg text-purple-950/75">
          Sign in with Google to post, help and earn credits. New accounts start
          with 5 credits.
        </p>

        <div className="mt-10 space-y-4">
          <form
            action={async () => {
              "use server";
              await signIn("google", { redirectTo: target });
            }}
          >
            <Button className="w-full py-4 text-base">
              Continue with Google <Arrow />
            </Button>
          </form>

          <form
            action={async () => {
              "use server";
              await signIn("demo", { redirectTo: target });
            }}
            className="rounded-3xl border border-purple-200 bg-white p-6"
          >
            <p className="font-display text-xl font-bold">Just looking?</p>
            <p className="mt-1 text-sm text-purple-950/75">
              Try Ripple as Maya, a sophomore with a bill due before her aid
              lands. Her board, credits and GradBuddy plan are ready, and the
              data resets each time you start.
            </p>
            <Button variant="dark" className="mt-4 w-full py-3.5">
              Try the demo as Maya
            </Button>
          </form>
        </div>
      </div>
    </main>
  );
}
