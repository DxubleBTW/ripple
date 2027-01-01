"use client";

import { useEffect, useRef } from "react";

import { FeedAction } from "~/app/_components/feed/feed-action";
import { CloseIcon } from "~/app/_components/ui/icons";
import { categoryLabel, categoryStone } from "~/lib/categories";
import { daysLeft, urgencyLabel, type FeedItem } from "~/lib/feed";
import { formatMoney } from "~/lib/gap";
import { rippleOf, soonerLabel, type Loan } from "~/lib/ripple";
import { timeAgo } from "~/lib/time";

type StoneSheetProps = {
  item: FeedItem | null;
  loan: Loan | null;
  currentUserId: string | null;
  onClose: () => void;
  onDone: (item: FeedItem) => void;
};

function Worth({ item, loan }: { item: FeedItem; loan: Loan | null }) {
  if (!item.cashValue) return null;
  const paid = formatMoney(item.cashValue);

  if (item.kind === "need") {
    return (
      <p>
        You would save {item.ownerName?.split(" ")[0] ?? "them"} about {paid} in
        cash.
      </p>
    );
  }
  if (!loan) {
    return (
      <p>
        About {paid} you don&rsquo;t spend. Add your school on the Loan page to
        see what that does to your loan.
      </p>
    );
  }
  const ripple = rippleOf(item.cashValue, loan);
  return (
    <p>
      About {paid} you don&rsquo;t spend. Borrow that much less and you skip{" "}
      {formatMoney(ripple.neverRepaid)} of repayments, which ends your loan{" "}
      <strong>{soonerLabel(ripple.days)} sooner</strong>.
    </p>
  );
}

export function StoneSheet({
  item,
  loan,
  currentUserId,
  onClose,
  onDone,
}: StoneSheetProps) {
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
      aria-labelledby="stone-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="sheet"
      style={{ background: categoryStone(item?.category ?? "other") }}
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
              className="bg-water text-foam hover:bg-water-lit flex size-11 shrink-0 items-center justify-center rounded-full transition-transform active:scale-90"
            >
              <CloseIcon />
            </button>
          </div>
          <h2
            id="stone-title"
            className="display mt-5 text-[clamp(2rem,8vw,2.75rem)] leading-none"
          >
            {item.title}
          </h2>
          <p className="mt-5 text-lg break-words whitespace-pre-line">
            {item.description}
          </p>
          <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5">
            <dt>{item.kind === "need" ? "You earn" : "It costs"}</dt>
            <dd className="font-semibold">
              {item.credits} {item.credits === 1 ? "credit" : "credits"}
            </dd>
            {due && (
              <>
                <dt>When</dt>
                <dd className="font-semibold">{due}</dd>
              </>
            )}
            <dt>Kind</dt>
            <dd className="font-semibold">{categoryLabel(item.category)}</dd>
            <dt>Posted</dt>
            <dd className="font-semibold">{timeAgo(item.createdAt)}</dd>
          </dl>
          <div className="mt-6 text-lg">
            <Worth item={item} loan={loan} />
          </div>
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
