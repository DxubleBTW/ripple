"use client";

import { usePathname } from "next/navigation";

import { NavLinks } from "~/app/_components/nav-links";

export function MobileNav() {
  if (usePathname() === "/signin") return null;

  return (
    <nav
      aria-label="Sections"
      className="px-snug pointer-events-none fixed inset-x-0 bottom-3 z-50 flex justify-center md:hidden"
    >
      <NavLinks
        layoutId="nav-mobile"
        onDark
        className="bg-ink shadow-floating p-hair pointer-events-auto flex rounded-full"
      />
    </nav>
  );
}
