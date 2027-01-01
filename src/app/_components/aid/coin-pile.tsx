import { memo } from "react";

import { MAX_COINS, moundSlots, type Pile } from "~/lib/drain";

const GAP_X = 15;
const GAP_Y = 13;
const RADIUS = 7;
const SLOTS = moundSlots(MAX_COINS * 2);
const INDEXES = Array.from({ length: MAX_COINS }, (_, index) => index);
const QUICK =
  "transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.16s ease-out";
const DROP =
  "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.16s ease-out";

type Rest = "above" | "below" | "still";

function place(index: number, side: 1 | -1, shown: boolean, rest: Rest) {
  const slot = SLOTS[index] ?? { x: 0, y: 0 };
  const y = side * (slot.y * GAP_Y + RADIUS + 5);
  const travel = { above: -90, below: 40, still: 0 }[rest];
  return {
    transform: `translate(${slot.x * GAP_X}px, ${shown ? y : y + travel}px)`,
    opacity: shown ? 1 : 0,
    transition: rest === "above" ? DROP : QUICK,
  };
}

type PileCoinProps = { earned?: boolean; style: React.CSSProperties };

const PileCoin = ({ earned, style }: PileCoinProps) => (
  <circle
    r={RADIUS}
    fill={earned ? "var(--color-coin-pale)" : "var(--color-coin)"}
    stroke="var(--color-coin-edge)"
    strokeWidth="1.5"
    style={style}
  />
);

export const CoinPile = memo(function CoinPile({ saved, debt, earned }: Pile) {
  return (
    <svg
      aria-hidden
      viewBox="-172 -118 344 236"
      className="relative block h-auto w-full overflow-hidden"
    >
      <line x1="-172" x2="172" y1="0" y2="0" stroke="white" strokeWidth="2" />
      {INDEXES.map((index) => (
        <circle
          key={`debt-${index}`}
          r={RADIUS - 0.75}
          fill="none"
          stroke="var(--color-debt-ring)"
          strokeWidth="1.75"
          style={place(index, 1, index < debt, "still")}
        />
      ))}
      {INDEXES.map((index) => (
        <PileCoin
          key={`saved-${index}`}
          style={place(index, -1, index < saved, "below")}
        />
      ))}
      {INDEXES.map((index) => (
        <PileCoin
          key={`earned-${index}`}
          earned
          style={place(saved + index, -1, index < earned, "above")}
        />
      ))}
    </svg>
  );
});
