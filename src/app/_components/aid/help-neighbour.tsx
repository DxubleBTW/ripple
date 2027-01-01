import { Button, ButtonLink } from "~/app/_components/ui/button";
import { CheckIcon, PlusIcon } from "~/app/_components/ui/icons";
import { cn } from "~/lib/cn";
import { type FeedItem } from "~/lib/feed";
import { CREDIT_VALUE_USD, formatMoney } from "~/lib/gap";

type HelpProps = {
  needs: FeedItem[];
  helped: string[];
  onToggle: (id: string) => void;
};

export function HelpButton({ needs, helped, onToggle }: HelpProps) {
  const next = needs.find((need) => !helped.includes(need.id));
  if (needs.length === 0) return null;

  return (
    <Button
      type="button"
      variant="coin"
      size="lg"
      className="w-full"
      disabled={!next}
      onClick={() => next && onToggle(next.id)}
    >
      {next ? `Help a neighbor, +${next.credits}` : "You helped everyone"}
    </Button>
  );
}

export function HelpNeighbour({ needs, helped, onToggle }: HelpProps) {
  if (needs.length === 0) {
    return (
      <div>
        <h3 className="font-display text-2xl leading-tight font-bold">
          No open needs land before your gap
        </h3>
        <p className="mt-tight text-base">
          New posts show up on the board all day.
        </p>
        <ButtonLink href="/#board" variant="coin" className="mt-cozy">
          Check the board
        </ButtonLink>
      </div>
    );
  }

  return (
    <div>
      <h3 className="font-display text-2xl leading-tight font-bold">
        {needs.length}{" "}
        {needs.length === 1 ? "neighbor needs" : "neighbors need"} help before
        your gap
      </h3>
      <p className="mt-tight text-base">
        Try it here first. A credit covers about {formatMoney(CREDIT_VALUE_USD)}{" "}
        of help you would otherwise pay for. It does not pay the bill itself.
      </p>
      <ul className="mt-cozy space-y-tight">
        {needs.map((need) => {
          const active = helped.includes(need.id);
          return (
            <li key={need.id}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => onToggle(need.id)}
                className={cn(
                  "ease-spring shadow-base gap-snug px-cozy py-tight flex min-h-12 w-full items-center rounded-2xl text-left text-base font-medium transition-transform duration-[120ms] active:scale-[0.97]",
                  active
                    ? "bg-coin-pale text-ink hover:bg-white"
                    : "bg-violet-deep hover:bg-ink text-white",
                )}
              >
                {active ? <CheckIcon /> : <PlusIcon className="size-4" />}
                <span className="min-w-0 flex-1 break-words">{need.title}</span>
                <span className="font-display text-lg font-bold">
                  {need.credits}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <ButtonLink href="/#board" variant="light" className="mt-cozy w-full">
        Help for real on the board
      </ButtonLink>
    </div>
  );
}
