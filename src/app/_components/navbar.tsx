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
      <header className="fixed inset-x-0 top-3 z-50 px-3">
        <nav className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 rounded-full border border-white/40 bg-white/75 pr-2 pl-5 shadow-lg shadow-purple-900/10 backdrop-blur-xl">
          <Link
            href="/"
            className="font-display text-ink text-xl font-extrabold tracking-tight"
          >
            ripple<span className="text-purple-600">.</span>
          </Link>
          <NavLinks layoutId="nav-desktop" className="hidden md:flex" />
          <div className="flex items-center gap-2">
            {signedIn && <CreditBadge />}
            <AuthButton signedIn={signedIn} />
          </div>
        </nav>
      </header>
      <div className="fixed inset-x-0 bottom-4 z-50 flex justify-center px-3 md:hidden">
        <div className="rounded-full border border-white/40 bg-white/80 p-1 shadow-xl shadow-purple-900/20 backdrop-blur-xl">
          <NavLinks layoutId="nav-mobile" />
        </div>
      </div>
    </>
  );
}
