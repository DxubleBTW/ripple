import Link from "next/link";

import { signOut } from "~/server/auth";

const className =
  "flex h-10 items-center rounded-lg px-3 md:px-4 font-semibold whitespace-nowrap transition-colors hover:text-crimson-lit active:opacity-70";

export function AuthButton({ signedIn }: { signedIn: boolean }) {
  if (signedIn) {
    return (
      <form
        action={async () => {
          "use server";
          await signOut({ redirectTo: "/" });
        }}
      >
        <button className={className}>Sign out</button>
      </form>
    );
  }

  return (
    <Link href="/signin" className={className}>
      Sign in
    </Link>
  );
}
