import Link from "next/link";

const LINKS = [
  { href: "/board", label: "Board" },
  { href: "/needs/new", label: "Ask for help" },
  { href: "/offers/new", label: "Offer help" },
  { href: "/plan", label: "Borrow less" },
];

export function Footer() {
  return (
    <footer className="bg-ink text-paper relative pt-14 pb-32 md:pb-14">
      <div className="wrap flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="display head-lg">Ripple is free</p>
          <p className="mt-2">Built for Cosmo Hacks 2026.</p>
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-1">
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="link hover:text-pink inline-flex min-h-11 items-center"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
