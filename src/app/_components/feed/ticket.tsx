"use client";

import { useState } from "react";

import { FeedAction } from "~/app/_components/feed/feed-action";
import { Icon } from "~/app/_components/ui/icons";
import { daysLeft, urgencyLabel, type FeedItem } from "~/lib/feed";
import { askLine, firstName } from "~/lib/marks";

type TicketProps = {
  item: FeedItem;
  currentUserId: string | null;
  onDone: (item: FeedItem) => void;
  onClose: () => void;
};

/** One post as a ticket. Answering it tears off the credit stub. */
export function Ticket({ item, currentUserId, onDone, onClose }: TicketProps) {
  const [torn, setTorn] = useState(false);
  const earns = item.kind === "need" && item.ownerId !== currentUserId;
  const due = urgencyLabel(daysLeft(item.neededBy));
  return (
    <article
      className="ticket"
      data-torn={torn}
      aria-label={`${firstName(item.ownerName)} ${askLine(item)}`}
    >
      <div className="ticket-body">
        <p className="text-deep flex min-h-10 items-center gap-2.5 pr-12 leading-tight font-semibold">
          <Icon category={item.category} />
          <span>
            <b className="font-extrabold">{firstName(item.ownerName)}</b>{" "}
            {askLine(item)}
          </span>
        </p>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="square absolute top-3 right-3.5"
        >
          <Icon name="close" />
        </button>
        <h2 className="display mt-2 text-[1.35rem] leading-[1.04] md:text-[1.9rem]">
          {item.title}
        </h2>
        <p className="text-dim mt-2 line-clamp-2 text-[0.9375rem] leading-snug break-words md:line-clamp-4 md:text-base">
          {item.description}
        </p>
        <div className="mt-3.5">
          <FeedAction
            item={item}
            currentUserId={currentUserId}
            onDone={() => {
              setTorn(true);
              onDone(item);
            }}
          />
        </div>
      </div>
      <div className="ticket-stub">
        <b>
          {earns ? "+" : ""}
          {item.credits}
        </b>
        <span>{item.credits === 1 ? "credit" : "credits"}</span>
        {due && <small>{due}</small>}
      </div>
    </article>
  );
}
