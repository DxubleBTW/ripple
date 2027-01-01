import Link from "next/link";

import { cn } from "~/lib/cn";
import { signOut } from "~/server/auth";

const face = "pick min-h-[2.9rem] whitespace-nowrap";

type AuthButtonProps = { signedIn: boolean; className?: string };

export function AuthButton({ signedIn, className }: AuthButtonProps) {
  if (signedIn) {
    return (
      <form
        className={className}
        action={async () => {
          "use server";
          await signOut({ redirectTo: "/" });
        }}
      >
        <button className={face}>Sign out</button>
      </form>
    );
  }

  return (
    <Link href="/signin" className={cn(face, className)}>
      Sign in
    </Link>
  );
}
