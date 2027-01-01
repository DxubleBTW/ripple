import Link from "next/link";

import { AuthButton } from "~/app/_components/auth-button";
import { CreditBadge } from "~/app/_components/credit-badge";
import { NavLinks } from "~/app/_components/nav-links";
import { auth } from "~/server/auth";

const bar =
  "bg-ink rounded-[4px] text-white shadow-[inset_0_-4px_0_var(--color-pitch),var(--shadow-lift)]";

export async function Navbar() {
  const session = await auth();
  const signedIn = !!session?.user;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center gap-2.5 px-(--side) py-3.5 *:pointer-events-auto">
      <Link
        href="/"
        className="bg-ink flex h-[2.9rem] items-center rounded-[4px] pr-6 pb-1 pl-3.5 text-[1.7rem] leading-none font-black tracking-[-0.05em] text-white [font-stretch:125%] shadow-[inset_-0.5rem_0_0_var(--color-crimson)] transition-transform duration-200 ease-(--ease-spring) hover:-translate-y-0.5 active:translate-y-0.5"
      >
        ripple
      </Link>
      <nav
        aria-label="Main"
        className={`${bar} mx-auto max-[820px]:fixed max-[820px]:inset-x-2.5 max-[820px]:bottom-[max(0.6rem,env(safe-area-inset-bottom))]`}
      >
        <NavLinks />
      </nav>
      <div className="flex items-center gap-2.5 max-[820px]:ml-auto">
        {signedIn && <CreditBadge />}
        <AuthButton
          signedIn={signedIn}
          className={signedIn ? "max-[820px]:hidden" : undefined}
        />
      </div>
    </header>
  );
}
