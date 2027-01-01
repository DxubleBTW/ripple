import Link from "next/link";

const LINKS = [
  { href: "/board", label: "Board" },
  { href: "/needs/new", label: "Ask for help" },
  { href: "/offers/new", label: "Offer help" },
  { href: "/plan", label: "Your loan" },
];

export function Footer() {
  return (
    <footer className="bg-weed pt-14 pb-28 md:pb-14">
      <div className="wrap flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <p className="max-w-sm">
          Built for Cosmo Hacks 2026. Loan figures come from GradBuddy&rsquo;s
          Plan API and are estimates, not an offer.
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="link">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
