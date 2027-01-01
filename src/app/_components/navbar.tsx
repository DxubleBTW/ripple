import Link from "next/link";

import { AuthButton } from "~/app/_components/auth-button";
import { CreditBadge } from "~/app/_components/credit-badge";
import { NavLinks } from "~/app/_components/nav-links";
import { auth } from "~/server/auth";

const bar = "pointer-events-auto bg-white shadow-(--shadow-panel)";

export async function Navbar() {
  const session = await auth();
  const signedIn = !!session?.user;

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40">
        <div className="wrap flex items-center justify-between gap-3 py-3 md:py-5">
          <Link
            href="/"
            className={`${bar} display text-crimson hover:text-deep flex h-12 items-center rounded-full px-5 pb-0.5 text-2xl transition-colors active:opacity-70`}
          >
            ripple
          </Link>
          <div
            className={`${bar} flex h-12 items-center gap-1 rounded-full p-1`}
          >
            <NavLinks className="hidden md:flex" />
            {signedIn && <CreditBadge />}
            <AuthButton signedIn={signedIn} />
          </div>
        </div>
      </header>
      <nav
        aria-label="Main"
        className={`${bar} fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 rounded-full p-1 md:hidden`}
      >
        <NavLinks className="grid grid-cols-[1fr_0.8fr_1.35fr_0.8fr]" />
      </nav>
    </>
  );
}
