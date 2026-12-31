"use client";

import { CountUp } from "~/app/_components/ui/count-up";

type ProfileHeaderProps = {
  name: string;
  balance?: number;
  earned: number;
  spent: number;
  held: number;
};

function Tile({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur md:p-5">
      <p className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">
        {children}
      </p>
      <p className="mt-1 text-[11px] font-bold tracking-widest text-white/85 uppercase">
        {label}
      </p>
    </div>
  );
}

export function ProfileHeader({
  name,
  balance,
  earned,
  spent,
  held,
}: ProfileHeaderProps) {
  return (
    <header className="from-ink via-grape relative isolate overflow-hidden bg-gradient-to-br to-purple-800 pt-32 pb-14 text-white md:pt-40">
      <div
        aria-hidden
        className="animate-float absolute top-0 -right-32 -z-10 size-[28rem] rounded-full bg-fuchsia-500/30 blur-[100px]"
      />
      <div className="wrap">
        <h1 className="font-display text-5xl leading-[0.9] font-extrabold tracking-tighter md:text-8xl">
          {name}
        </h1>
        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 md:gap-5">
          <Tile label="Balance">
            {balance === undefined ? "–" : <CountUp value={balance} />}
          </Tile>
          <Tile label="Earned">
            <CountUp value={earned} prefix="+" />
          </Tile>
          <Tile label="Spent">
            <CountUp value={spent} prefix="-" />
          </Tile>
          <Tile label="Held for posts">
            <CountUp value={held} />
          </Tile>
        </div>
      </div>
    </header>
  );
}
