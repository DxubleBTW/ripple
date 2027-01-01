import Link from "next/link";

import { cn } from "~/lib/cn";
import { categoryLabel } from "~/lib/categories";
import { daysLeft, urgencyLabel, type FeedItem } from "~/lib/feed";

/** The same little person the 3D crowd is made of. */
export function Peg({ kind }: { kind: FeedItem["kind"] }) {
  return (
    <svg
      viewBox="0 0 20 40"
      aria-hidden
      className={cn(
        "h-10 w-5 shrink-0 transition-transform duration-300 ease-(--ease-spring) group-hover:-translate-y-1.5",
        kind === "need" ? "text-crimson" : "text-paper",
      )}
      fill="currentColor"
    >
      <circle cx="10" cy="7" r="6" />
      <rect x="2.5" y="14.5" width="15" height="25" rx="7.5" />
    </svg>
  );
}

const firstName = (item: FeedItem) =>
  item.ownerName?.split(" ")[0] ?? "Someone";

function Body({ item }: { item: FeedItem }) {
  const due = urgencyLabel(daysLeft(item.neededBy));
  const who =
    item.kind === "need"
      ? `${firstName(item)} needs a hand`
      : `${firstName(item)} is offering`;
  return (
    <>
      <Peg kind={item.kind} />
      <span className="min-w-0 flex-1">
        <span className="display head-md block">{item.title}</span>
        <span className="text-dim mt-1.5 block">
          {who}. {due ?? categoryLabel(item.category)}.
        </span>
      </span>
      <span className="shrink-0 text-right leading-tight">
        <span className="display block text-2xl tabular-nums md:text-3xl">
          {item.credits}
        </span>
        <span className="text-dim text-sm">
          {item.credits === 1 ? "credit" : "credits"}
        </span>
      </span>
    </>
  );
}

const row =
  "group flex w-full items-center gap-4 rounded-xl px-2 py-5 text-left transition-colors hover:bg-slate active:bg-slate-lit md:gap-7 md:px-5";

type PostRowProps = {
  item: FeedItem;
  onOpen: () => void;
  onHover: (on: boolean) => void;
};

export function PostRow({ item, onOpen, onHover }: PostRowProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      onFocus={() => onHover(true)}
      onBlur={() => onHover(false)}
      className={row}
    >
      <Body item={item} />
    </button>
  );
}

export function PostLink({ item }: { item: FeedItem }) {
  return (
    <Link href="/board" className={row}>
      <Body item={item} />
    </Link>
  );
}
