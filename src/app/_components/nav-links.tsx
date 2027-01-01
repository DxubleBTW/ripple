"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "~/lib/cn";

const LINKS = [
  { href: "/board", label: "Board" },
  { href: "/needs/new", label: "Ask" },
  { href: "/plan", label: "Borrow less" },
  { href: "/profile", label: "You" },
];

export function NavLinks() {
  const pathname = usePathname();

  return (
    <ul className="flex max-[820px]:grid max-[820px]:grid-cols-[1fr_0.8fr_1.45fr_0.8fr]">
      {LINKS.map((link) => {
        const active = link.href === pathname;
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "tab group relative flex h-12 items-center justify-center overflow-hidden rounded-[4px] px-5 font-bold whitespace-nowrap transition-transform duration-200 ease-(--ease-spring) active:translate-y-0.5 max-[820px]:px-1",
                active &&
                  "bg-crimson shadow-[inset_0_-4px_0_var(--color-deep)]",
              )}
            >
              {link.label}
              {!active && (
                <span
                  aria-hidden
                  className="bg-crimson absolute inset-x-0 bottom-0 h-[5px] origin-bottom scale-y-0 transition-transform duration-200 group-hover:scale-y-100"
                />
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
