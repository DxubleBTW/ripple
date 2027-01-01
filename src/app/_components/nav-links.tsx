"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId } from "react";

import { cn } from "~/lib/cn";

const LINKS = [
  { href: "/board", label: "Board" },
  { href: "/needs/new", label: "Ask" },
  { href: "/plan", label: "Loan" },
  { href: "/profile", label: "You" },
];

export function NavLinks({ className }: { className?: string }) {
  const pathname = usePathname();
  const id = useId();

  return (
    <ul className={cn("items-center", className)}>
      {LINKS.map((link) => {
        const active = link.href === pathname;
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative isolate flex min-h-11 items-center justify-center px-4 font-semibold transition-colors active:opacity-70 md:min-h-10",
                active ? "text-water" : "hover:text-yolk",
              )}
            >
              {active && (
                <motion.span
                  layoutId={`nav-${id}`}
                  className="bg-yolk absolute inset-0 -z-10 rounded-[1.3rem_1.15rem_1.4rem_1.2rem]"
                  transition={{ type: "spring", stiffness: 420, damping: 30 }}
                />
              )}
              {link.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
