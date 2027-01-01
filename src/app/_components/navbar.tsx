import Link from "next/link";

import { AuthButton } from "~/app/_components/auth-button";
import { CreditBadge } from "~/app/_components/credit-badge";
import { NavLinks } from "~/app/_components/nav-links";
import { auth } from "~/server/auth";

export async function Navbar() {
  const session = await auth();
  const signedIn = !!session?.user;

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-start justify-between gap-3 p-3 md:p-5">
        <Link
          href="/"
          className="display bg-water text-foam hover:bg-water-lit pointer-events-auto flex h-12 items-center rounded-[1.5rem_1.3rem_1.6rem_1.35rem] px-5 pb-0.5 text-2xl transition-transform active:scale-95"
        >
          ripple
        </Link>
        <div className="bg-water text-foam pointer-events-auto flex h-12 items-center gap-1 rounded-[1.35rem_1.6rem_1.3rem_1.5rem] p-1">
          <NavLinks className="hidden md:flex" />
          {signedIn && <CreditBadge />}
          <AuthButton signedIn={signedIn} />
        </div>
      </header>
      {signedIn && (
        <nav
          aria-label="Main"
          className="bg-water text-foam fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 rounded-[1.7rem_1.5rem_1.8rem_1.55rem] p-1 md:hidden"
        >
          <NavLinks className="grid grid-cols-4" />
        </nav>
      )}
    </>
  );
}
