import Link from "next/link";

import { Face } from "~/app/_components/ui/face";
import { cn } from "~/lib/cn";
import { daysLeft, itemKey, urgencyLabel, type FeedItem } from "~/lib/feed";
import { lookOf } from "~/lib/looks";
import { askLine, firstName } from "~/lib/marks";

function Body({ item }: { item: FeedItem }) {
  const due = urgencyLabel(daysLeft(item.neededBy));
  return (
    <>
      <Face
        look={lookOf(item.ownerName)}
        className="transition-transform duration-300 ease-(--ease-spring) group-hover:-rotate-6 md:size-16"
      />
      <span className="min-w-0 flex-1">
        <span className="block text-lg leading-snug font-bold">
          {item.title}
        </span>
        <span className="text-dim mt-0.5 block text-[0.9375rem] leading-snug">
          {firstName(item.ownerName)} {askLine(item)}
          {due && `. ${due}`}
        </span>
      </span>
      <span className="text-crimson display shrink-0 text-3xl tabular-nums md:text-4xl">
        {item.credits}
        <span className="sr-only"> credits</span>
      </span>
    </>
  );
}

const row =
  "group flex h-full w-full items-center gap-4 rounded-3xl p-3.5 pr-5 text-left transition-[background-color,transform] duration-200 active:scale-[0.98]";

type PostRowProps = { item: FeedItem; active: boolean; onOpen: () => void };

export function PostRow({ item, active, onOpen }: PostRowProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onOpen}
      className={cn(row, active ? "bg-blush" : "hover:bg-blush bg-white")}
    >
      <Body item={item} />
    </button>
  );
}

export function PostLink({ item }: { item: FeedItem }) {
  return (
    <Link
      href={`/board?post=${itemKey(item)}`}
      className={cn(row, "hover:bg-blush bg-white")}
    >
      <Body item={item} />
    </Link>
  );
}
