import { useId } from "react";

import { PauseIcon, PlayIcon } from "~/app/_components/ui/icons";
import { dateFromToday, formatDate } from "~/lib/gap";

type DayScrubberProps = {
  days: number;
  shortDay: number | null;
  day: number;
  playing: boolean;
  valueText: string;
  onScrub: (day: number) => void;
  onToggle: () => void;
};

const trackFor = (days: number, shortDay: number | null) => {
  const turn = shortDay === null ? 100 : (shortDay / days) * 100;
  return `linear-gradient(to right, var(--color-coin) ${turn}%, var(--color-debt-track) ${turn}%)`;
};

export function DayScrubber({
  days,
  shortDay,
  day,
  playing,
  valueText,
  onScrub,
  onToggle,
}: DayScrubberProps) {
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className="text-base font-semibold">
        Drag today toward aid day
      </label>
      <div className="mt-tight gap-snug flex items-center">
        <button
          type="button"
          onClick={onToggle}
          aria-label={playing ? "Pause" : "Play the days until aid lands"}
          className="text-ink surface-elevated hover:bg-haze ease-spring flex size-12 shrink-0 items-center justify-center rounded-full transition-transform duration-[120ms] active:scale-90"
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
        </button>
        <input
          id={id}
          type="range"
          min={0}
          max={days}
          step={1}
          value={day}
          aria-valuetext={valueText}
          onChange={(event) => onScrub(Number(event.target.value))}
          className="scrubber min-w-0 flex-1 rounded-full"
          style={{ "--track": trackFor(days, shortDay) } as React.CSSProperties}
        />
      </div>
      <div className="mt-hair flex justify-between pl-[3.75rem] text-sm font-medium">
        <span>Today</span>
        <span>Aid lands {formatDate(dateFromToday(days))}</span>
      </div>
    </div>
  );
}
