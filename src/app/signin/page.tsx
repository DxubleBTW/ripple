import { redirect } from "next/navigation";

import { SignInPond } from "~/app/_components/home/sign-in-pond";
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
      <SignInPond>
        <p className="display head-md">Borrow Maya&rsquo;s account</p>
        <p className="mt-2 text-lg">
          She is a sophomore in economics at UT Austin with 12 credits and a
          GradBuddy plan. Everything resets each time someone signs in as her.
        </p>
        <form
          action={async () => {
            "use server";
            await signIn("demo", { redirectTo: target });
          }}
        >
          <Button type="submit" variant="sun" className="mt-5 w-full">
            Try it as Maya
          </Button>
        </form>
        <p className="display head-md mt-9">Or bring your own</p>
        <p className="mt-2 text-lg">New accounts start with 5 credits.</p>
        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: target });
          }}
        >
          <Button type="submit" variant="line" className="mt-5 w-full">
            Continue with Google
          </Button>
        </form>
      </SignInPond>
    </main>
  );
}
