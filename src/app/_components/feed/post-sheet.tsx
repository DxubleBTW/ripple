"use client";

import { useEffect, useRef } from "react";

import { FeedAction } from "~/app/_components/feed/feed-action";
import { CloseIcon } from "~/app/_components/ui/icons";
import { categoryLabel } from "~/lib/categories";
import { daysLeft, urgencyLabel, type FeedItem } from "~/lib/feed";
import { timeAgo } from "~/lib/time";

type PostSheetProps = {
  item: FeedItem | null;
  currentUserId: string | null;
  onClose: () => void;
  onDone: (item: FeedItem) => void;
};

export function PostSheet({
  item,
  currentUserId,
  onClose,
  onDone,
}: PostSheetProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (item && !dialog.open) dialog.showModal();
    if (!item && dialog.open) dialog.close();
  }, [item]);

  const due = item ? urgencyLabel(daysLeft(item.neededBy)) : null;
  const owner = item?.ownerName ?? "A student";

  return (
    <dialog
      ref={ref}
      aria-labelledby="post-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="sheet"
    >
      {item && (
        <div className="p-7 pb-9 md:p-9">
          <div className="flex items-start justify-between gap-4">
            <p className="pt-2 font-semibold">
              {item.kind === "need"
                ? `${owner} needs a hand`
                : `${owner} is offering`}
            </p>
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="border-edge hover:bg-slate-lit flex size-11 shrink-0 items-center justify-center rounded-lg border transition-transform active:scale-90"
            >
              <CloseIcon />
            </button>
          </div>
          <h2 id="post-title" className="display head-lg mt-4">
            {item.title}
          </h2>
          <p className="mt-5 text-lg break-words whitespace-pre-line">
            {item.description}
          </p>
          <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5">
            <dt className="text-dim">
              {item.kind === "need" ? "You earn" : "You spend"}
            </dt>
            <dd className="font-semibold">
              {item.credits} {item.credits === 1 ? "credit" : "credits"}
            </dd>
            {due && (
              <>
                <dt className="text-dim">When</dt>
                <dd className="font-semibold">{due}</dd>
              </>
            )}
            <dt className="text-dim">Kind</dt>
            <dd className="font-semibold">{categoryLabel(item.category)}</dd>
            <dt className="text-dim">Posted</dt>
            <dd className="font-semibold">{timeAgo(item.createdAt)}</dd>
          </dl>
          <div className="mt-8">
            <FeedAction
              item={item}
              currentUserId={currentUserId}
              onDone={() => onDone(item)}
            />
          </div>
        </div>
      )}
    </dialog>
  );
}
