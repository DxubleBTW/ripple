import Link from "next/link";

const LINKS = [
  { href: "/#board", label: "Board" },
  { href: "/needs/new", label: "Post a need" },
  { href: "/offers/new", label: "Post an offer" },
  { href: "/aid-gap", label: "Aid gap" },
  { href: "/profile", label: "Profile" },
];

export function Footer() {
  return (
    <footer className="ground-ink pt-section pb-crown md:pb-panel overflow-hidden text-white">
      <div className="wrap">
        <div className="gap-roomy flex flex-col justify-between md:flex-row md:items-end">
          <p className="font-display max-w-md text-3xl leading-tight font-bold">
            Help someone today. Get helped tomorrow.
          </p>
          <ul className="gap-x-roomy flex flex-wrap">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  className="hover:text-coin ease-spring inline-flex min-h-11 items-center text-base font-semibold underline-offset-4 transition-transform duration-[120ms] hover:underline active:scale-95"
                  href={link.href}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-panel text-sm text-white/80">
          Built for CosmoHacks 2026. Financial planning by GradBuddy.
        </p>
      </div>
    </footer>
  );
}
