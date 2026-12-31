import Link from "next/link";

import { Feed } from "~/app/_components/feed";

const linkClass =
  "flex-1 rounded-full px-4 py-2.5 text-center text-sm font-semibold transition sm:flex-none";

export default function Home() {
  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Help a classmate. <span className="text-purple-600">Get helped.</span>
        </h1>
        <div className="flex gap-2">
          <Link
            href="/needs/new"
            className={`${linkClass} bg-purple-600 text-white hover:bg-purple-700`}
          >
            Post a need
          </Link>
          <Link
            href="/offers/new"
            className={`${linkClass} border border-purple-300 bg-white text-purple-700 hover:bg-purple-50`}
          >
            Post an offer
          </Link>
        </div>
      </section>
      <Feed />
    </div>
  );
}
