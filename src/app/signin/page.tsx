import { redirect } from "next/navigation";

import { Door } from "~/app/_components/home/door";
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
      <Door>
        <h1 className="display head-xl">Borrow Maya&rsquo;s account</h1>
        <p className="text-dim mt-4 text-lg">
          She&rsquo;s a made-up economics student at UT Austin with 12 credits.
          Everything resets each time someone signs in as her.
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
        <h2 className="display head-md mt-10">Or use your own</h2>
        <p className="text-dim mt-2">
          New accounts start with 5 credits. Ripple never asks for a card.
        </p>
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
      </Door>
    </main>
  );
}
