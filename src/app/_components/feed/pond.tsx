"use client";

import { motion } from "motion/react";

import { categoryTone } from "~/lib/categories";
import { cn } from "~/lib/cn";
import { formatDate } from "~/lib/gap";
import { gapToX, HORIZON_DAYS, type PondNode } from "~/lib/pond";

type PondProps = {
  nodes: PondNode[];
  selectedKey: string | null;
  highlighted: Set<string>;
  gapDate: Date | null;
  onSelect: (key: string) => void;
};

const TICKS = [
  { day: 0, label: "Today" },
  { day: 5, label: "5 days" },
  { day: 10, label: "10 days" },
];

const dayX = (day: number) => 5 + (day / HORIZON_DAYS) * 55;

function describe(node: PondNode) {
  const { item } = node;
  return `${item.kind === "need" ? "Need" : "Offer"}: ${item.title}, ${item.credits} credits`;
}

function Bubble({
  node,
  selected,
  glow,
  dim,
  index,
  onSelect,
}: {
  node: PondNode;
  selected: boolean;
  glow: boolean;
  dim: boolean;
  index: number;
  onSelect: () => void;
}) {
  const tone = categoryTone(node.item.category);
  const isNeed = node.item.kind === "need";

  return (
    <motion.div
      className="absolute"
      style={{ left: `${node.x}%`, top: `${node.y}%` }}
      initial={{ opacity: 0, scale: 0.2 }}
      animate={{ opacity: dim ? 0.7 : 1, scale: 1 }}
      transition={{
        delay: Math.min(index, 20) * 0.04,
        type: "spring",
        stiffness: 220,
        damping: 16,
      }}
    >
      <div
        className="animate-bob -translate-x-1/2 -translate-y-1/2"
        style={{ animationDelay: `${(index % 7) * 0.7}s` }}
      >
        {selected && (
          <>
            <span
              aria-hidden
              className="animate-ring absolute inset-[-40%] rounded-full border-2 border-white"
            />
            <span
              aria-hidden
              className="animate-ring absolute inset-[-40%] rounded-full border border-white [animation-delay:2.3s]"
            />
          </>
        )}
        <button
          type="button"
          aria-label={describe(node)}
          aria-pressed={selected}
          onClick={onSelect}
          style={{ width: node.size, height: node.size }}
          className={cn(
            "font-display relative flex items-center justify-center rounded-full border-[3px] text-lg font-extrabold shadow-lg shadow-purple-950/30 transition-transform duration-300 hover:scale-110 focus-visible:scale-110",
            isNeed
              ? `${tone.bubble} border-white text-white`
              : "border-current bg-white",
            !isNeed && tone.ink,
            glow && "ring-4 ring-white/70",
            selected && "scale-110 ring-4 ring-white",
          )}
        >
          {node.item.credits}
        </button>
      </div>
    </motion.div>
  );
}

export function Pond({
  nodes,
  selectedKey,
  highlighted,
  gapDate,
  onSelect,
}: PondProps) {
  const gapX = gapToX(gapDate);

  return (
    <div
      role="group"
      aria-label="Needs and offers on the pond. Distance from the left is how soon a need is due."
      className="bg-pond overflow-x-auto rounded-[2rem] shadow-xl shadow-purple-700/20"
    >
      <div className="relative h-[27rem] min-w-[42rem] md:h-[31rem]">
        {gapX !== null && (
          <>
            <div
              aria-hidden
              className="absolute inset-y-0 left-0 bg-white/10"
              style={{ width: `${gapX}%` }}
            />
            <div
              aria-hidden
              className="absolute inset-y-0 border-l-2 border-dashed border-white"
              style={{ left: `${gapX}%` }}
            />
            {gapDate && (
              <p
                className="absolute top-3 -translate-x-full pr-3 text-right text-xs font-bold text-white"
                style={{ left: `${gapX}%` }}
              >
                Your gap opens {formatDate(gapDate)}.
                <span className="block font-medium text-white/90">
                  Bright rings land before it.
                </span>
              </p>
            )}
          </>
        )}

        {TICKS.map((tick) => (
          <span
            key={tick.day}
            aria-hidden
            className="absolute bottom-3 -translate-x-1/2 text-[11px] font-semibold text-white/85"
            style={{ left: `${dayX(tick.day)}%` }}
          >
            {tick.label}
          </span>
        ))}
        <span
          aria-hidden
          className="absolute bottom-3 -translate-x-1/2 text-[11px] font-semibold text-white/85"
          style={{ left: "71.5%" }}
        >
          No deadline
        </span>
        <span
          aria-hidden
          className="absolute bottom-3 -translate-x-1/2 text-[11px] font-semibold text-white/85"
          style={{ left: "89%" }}
        >
          Offers
        </span>
        <div
          aria-hidden
          className="absolute inset-y-4 left-[63.5%] border-l border-white/25"
        />
        <div
          aria-hidden
          className="absolute inset-y-4 left-[80%] border-l border-white/25"
        />

        {nodes.map((node, index) => (
          <Bubble
            key={node.key}
            node={node}
            index={index}
            selected={node.key === selectedKey}
            glow={highlighted.has(node.key)}
            dim={highlighted.size > 0 && !highlighted.has(node.key)}
            onSelect={() => onSelect(node.key)}
          />
        ))}
      </div>
    </div>
  );
}
