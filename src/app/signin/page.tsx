import { redirect } from "next/navigation";

import { Maya } from "~/app/_components/home/maya";
import { Button } from "~/app/_components/ui/button";
import { auth, signIn } from "~/server/auth";

const safeTarget = (raw: string | string[] | undefined) => {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value?.startsWith("/") && !value.startsWith("//") ? value : "/board";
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
    <main id="main">
      <div className="wrap grid min-h-svh gap-6 pt-20 pb-24 md:grid-cols-2 md:items-center md:gap-14">
        <div className="relative h-[38svh] min-h-64 md:h-[78svh]">
          <Maya className="md:-left-16" />
        </div>
        <div className="w-full max-w-md">
          <h1 className="display head-xl text-crimson">Meet Maya</h1>
          <p className="mt-4 text-lg">
            A made-up student with 12 credits. Try anything, it all resets.
          </p>
          <form
            action={async () => {
              "use server";
              await signIn("demo", { redirectTo: target });
            }}
          >
            <Button type="submit" variant="main" className="mt-5 w-full">
              Try it as Maya
            </Button>
          </form>
          <h2 className="display head-md mt-9">Or be yourself</h2>
          <p className="mt-1.5">You start with 5 credits. No card, ever.</p>
          <form
            action={async () => {
              "use server";
              await signIn("google", { redirectTo: target });
            }}
          >
            <Button type="submit" variant="quiet" className="mt-5 w-full">
              Continue with Google
            </Button>
          </form>
        </div>
      </div>
    </main>
  );
}
