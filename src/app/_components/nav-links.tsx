"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "~/lib/cn";

const LINKS = [
  { href: "/", label: "Board" },
  { href: "/aid-gap", label: "Aid gap" },
  { href: "/profile", label: "Profile" },
];

export function NavLinks({
  layoutId,
  className,
}: {
  layoutId: string;
  className?: string;
}) {
  const pathname = usePathname();

  return (
    <ul className={cn("flex items-center gap-1", className)}>
      {LINKS.map((link) => {
        const active = link.href === pathname;
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              className={cn(
                "relative block rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-300",
                active
                  ? "text-white"
                  : "text-purple-950/70 hover:text-purple-700",
              )}
            >
              {active && (
                <motion.span
                  layoutId={layoutId}
                  className="bg-ink absolute inset-0 rounded-full"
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
