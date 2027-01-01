"use client";

import { FeedAction } from "~/app/_components/feed/feed-action";
import { cn } from "~/lib/cn";
import { daysLeft, urgencyLabel, type FeedItem } from "~/lib/feed";
import { askLine, firstName } from "~/lib/marks";

type PostCardProps = {
  item: FeedItem;
  currentUserId: string | null;
  onDone: (item: FeedItem) => void;
  className?: string;
  /** Puts the button beside the post when there is room. */
  wide?: boolean;
  /** Sits in the top right corner. */
  corner?: React.ReactNode;
};

/** One post, with the button that answers it. */
export function PostCard({
  item,
  currentUserId,
  onDone,
  className,
  wide,
  corner,
}: PostCardProps) {
  const mine = item.ownerId === currentUserId;
  const worth = mine ? "Worth" : item.kind === "need" ? "Earns" : "Costs";
  const due = urgencyLabel(daysLeft(item.neededBy));
  return (
    <article
      className={cn(
        "red rounded-[2rem] p-6",
        wide
          ? "md:grid md:grid-cols-[minmax(0,1fr)_auto] md:gap-x-8"
          : "md:p-8",
        className,
      )}
    >
      <div>
        <div className="flex items-start justify-between gap-4">
          <p className="text-lg leading-snug font-bold">
            {firstName(item.ownerName)} {askLine(item)}
            {due && <span className="block font-medium">{due}</span>}
          </p>
          {corner}
        </div>
        <h2 className="display mt-2.5 text-[1.75rem] leading-[1.04] md:text-4xl">
          {item.title}
        </h2>
      </div>
      <div
        className={cn(
          "mt-4 flex flex-wrap items-center gap-x-5 gap-y-3",
          wide &&
            "md:col-start-2 md:row-span-2 md:row-start-1 md:mt-0 md:max-w-64 md:flex-col md:flex-nowrap md:items-start md:justify-center",
        )}
      >
        <FeedAction
          item={item}
          currentUserId={currentUserId}
          onDone={() => onDone(item)}
        />
        <p className="font-bold">
          {worth} {item.credits} {item.credits === 1 ? "credit" : "credits"}
        </p>
      </div>
      <p
        className={cn(
          "mt-4 break-words whitespace-pre-line",
          wide && "md:col-start-1 md:mt-3",
        )}
      >
        {item.description}
      </p>
    </article>
  );
}
