import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-ink relative mt-24 overflow-hidden pt-16 pb-28 text-white md:pb-10">
      <div className="wrap">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <p className="max-w-sm text-lg text-white/90">
            Every favor is a ripple. Help someone today, get helped tomorrow.
          </p>
          <ul className="flex gap-6 text-sm font-semibold text-white/80">
            <li>
              <Link className="hover:text-purple-300" href="/">
                Board
              </Link>
            </li>
            <li>
              <Link className="hover:text-purple-300" href="/aid-gap">
                Aid gap
              </Link>
            </li>
            <li>
              <Link className="hover:text-purple-300" href="/profile">
                Profile
              </Link>
            </li>
          </ul>
        </div>
        <p
          aria-hidden
          className="font-display mt-10 text-[26vw] leading-[0.8] font-extrabold tracking-tighter text-purple-600/30 select-none md:text-[18rem]"
        >
          ripple
        </p>
        <p className="mt-6 text-xs text-white/40">
          Built for CosmoHacks 2026. Financial planning by GradBuddy.
        </p>
      </div>
    </footer>
  );
}
