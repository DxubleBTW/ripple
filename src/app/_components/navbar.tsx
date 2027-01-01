import Link from "next/link";

import { AuthButton } from "~/app/_components/auth-button";
import { CreditBadge } from "~/app/_components/credit-badge";
import { MobileNav } from "~/app/_components/mobile-nav";
import { NavLinks } from "~/app/_components/nav-links";
import { auth } from "~/server/auth";

export async function Navbar() {
  const session = await auth();
  const signedIn = !!session?.user;

  return (
    <>
      <header className="px-snug fixed inset-x-0 top-3 z-50">
        <nav
          aria-label="Main"
          className="surface-floating gap-snug pr-tight pl-gutter mx-auto flex h-14 max-w-5xl items-center justify-between rounded-full"
        >
          <Link
            href="/"
            className="font-display text-ink hover:text-violet-ground ease-spring tracking-display flex min-h-11 items-center text-2xl font-extrabold transition-transform duration-[120ms] active:scale-95"
          >
            ripple
          </Link>
          <NavLinks layoutId="nav-desktop" className="hidden md:flex" />
          <div className="gap-snug flex items-center">
            {signedIn && <CreditBadge />}
            <AuthButton signedIn={signedIn} />
          </div>
        </nav>
      </header>
      <MobileNav />
    </>
  );
}
