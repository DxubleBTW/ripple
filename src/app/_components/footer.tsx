import Link from "next/link";

const LINKS = [
  { href: "/board", label: "Board" },
  { href: "/needs/new", label: "Ask for help" },
  { href: "/offers/new", label: "Offer help" },
  { href: "/plan", label: "Borrow less" },
];

export function Footer() {
  return (
    <footer className="border-line relative border-t pt-12 pb-28 md:pb-12">
      <div className="wrap flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div className="max-w-md">
          <p className="display head-md">Ripple is free</p>
          <p className="text-dim mt-2">
            Credits aren&rsquo;t money. You can&rsquo;t buy them or cash them
            out. Built for Cosmo Hacks 2026.
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-1">
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="link inline-flex min-h-11 items-center"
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
