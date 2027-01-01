import { cn } from "~/lib/cn";

type CoinProps = { held?: boolean; small?: boolean; className?: string };

export function Coin({ held, small, className }: CoinProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "border-coin-edge inline-block shrink-0 rounded-full border-2",
        small ? "size-4 md:size-6" : "size-6",
        held
          ? "bg-coin-pale border-dashed"
          : "bg-coin shadow-[inset_0_0_0_2px_#ffe59b]",
        className,
      )}
    />
  );
}

type CoinsProps = { count: number; max?: number; held?: boolean };

export function Coins({ count, max = 12, held }: CoinsProps) {
  return (
    <span aria-hidden className="flex pl-2.5">
      {Array.from({ length: Math.min(count, max) }, (_, index) => (
        <Coin key={index} held={held} className="-ml-2.5" />
      ))}
    </span>
  );
}
