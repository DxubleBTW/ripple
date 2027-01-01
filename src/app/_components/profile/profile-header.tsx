"use client";

import { CountUp } from "~/app/_components/ui/count-up";

type ProfileHeaderProps = {
  name: string;
  balance?: number;
  earned: number;
  spent: number;
  held: number;
};

export function ProfileHeader({
  name,
  balance,
  earned,
  spent,
  held,
}: ProfileHeaderProps) {
  return (
    <header className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-end">
      <h1 className="display head-xl">{name}</h1>
      <div>
        <p className="display text-crimson text-6xl md:text-8xl">
          {balance === undefined ? "…" : <CountUp value={balance} />}
        </p>
        <p className="mt-2 text-lg">
          credits to spend. You have earned{" "}
          <strong>
            <CountUp value={earned} />
          </strong>
          , spent{" "}
          <strong>
            <CountUp value={spent} />
          </strong>{" "}
          and have{" "}
          <strong>
            <CountUp value={held} />
          </strong>{" "}
          held for your own posts.
        </p>
      </div>
    </header>
  );
}
