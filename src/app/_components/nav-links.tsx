"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "~/lib/cn";

const LINKS = [
  { href: "/#board", page: "/", label: "Board" },
  { href: "/aid-gap", page: "/aid-gap", label: "Aid gap" },
  { href: "/profile", page: "/profile", label: "Profile" },
];

type NavLinksProps = {
  layoutId: string;
  onDark?: boolean;
  className?: string;
};

export function NavLinks({ layoutId, onDark, className }: NavLinksProps) {
  const pathname = usePathname();
  const idle = onDark
    ? "text-white hover:bg-white/15"
    : "text-ink hover:bg-haze";

  return (
    <ul className={cn("gap-hair items-center", className)}>
      {LINKS.map((link) => {
        const active = link.page === pathname;
        return (
          <li key={link.page}>
            <Link
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "ease-spring px-cozy relative flex min-h-11 items-center rounded-full text-base font-semibold transition-transform duration-[120ms] active:scale-95",
                active ? "text-ink hover:underline" : idle,
              )}
            >
              {active && (
                <motion.span
                  layoutId={layoutId}
                  className="bg-coin absolute inset-0 rounded-full"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative">{link.label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
