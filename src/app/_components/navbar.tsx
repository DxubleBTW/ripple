import Link from "next/link";

import { AuthButton } from "~/app/_components/auth-button";
import { CreditBadge } from "~/app/_components/credit-badge";
import { auth } from "~/server/auth";

export async function Navbar() {
  const session = await auth();

  return (
    <header className="sticky top-0 z-10 border-b border-purple-100 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-3 px-4">
        <Link
          href="/"
          className="text-xl font-extrabold tracking-tight text-purple-700"
        >
          Ripple
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          {session?.user && <CreditBadge />}
          <AuthButton signedIn={!!session?.user} />
        </div>
      </nav>
    </header>
  );
}
