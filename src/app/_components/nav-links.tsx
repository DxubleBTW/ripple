"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId } from "react";

import { cn } from "~/lib/cn";

const LINKS = [
  { href: "/board", label: "Board" },
  { href: "/needs/new", label: "Ask" },
  { href: "/plan", label: "Borrow less" },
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
                "relative isolate flex min-h-12 items-center justify-center px-2 text-center text-[0.9375rem] leading-tight font-semibold whitespace-nowrap transition-colors active:opacity-70 md:min-h-10 md:px-4 md:text-base",
                active ? "text-ink" : "hover:text-crimson-lit",
              )}
            >
              {active && (
                <motion.span
                  layoutId={`nav-${id}`}
                  className="bg-paper absolute inset-0 -z-10 rounded-lg"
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
