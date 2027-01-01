import { CardAction } from "~/app/_components/feed/card-action";
import { categoryTone } from "~/lib/categories";
import { cn } from "~/lib/cn";
import { type FeedItem } from "~/lib/feed";
import { timeAgo } from "~/lib/time";

type CardBackProps = {
  item: FeedItem;
  currentUserId: string | null;
  contact?: string | null;
  inDeck?: boolean;
  onClaim: () => void;
};

function reachText(
  item: FeedItem,
  userId: string | null,
  contact?: string | null,
) {
  const first = item.ownerName?.split(" ")[0] ?? "They";
  if (item.ownerId === userId) {
    return contact
      ? `Your helper sees: ${contact}`
      : "You did not add contact details.";
  }
  if (item.claimedById === userId && userId) {
    return contact ?? `${first} did not leave contact details.`;
  }
  if (item.kind === "offer") {
    return `${first} is paid in credits as soon as you claim.`;
  }
  return `${first}'s contact details show up once you say "I got you".`;
}

export function CardBack({
  item,
  currentUserId,
  contact,
  inDeck,
  onClaim,
}: CardBackProps) {
  const tone = categoryTone(item.category);
  const owner = item.ownerName ?? "A student";

  return (
    <div
      className={cn(
        "shadow-elevated gap-cozy p-gutter flex h-full flex-col rounded-[1.75rem]",
        tone.tint,
        tone.ink,
      )}
    >
      <p className="font-display pr-section text-xl leading-tight font-bold break-words">
        {item.title}
      </p>
      <div className="space-y-cozy min-h-0 flex-1 overflow-y-auto text-base">
        <p className="break-words whitespace-pre-line">{item.description}</p>
        <div className="gap-snug flex items-center">
          <span
            aria-hidden
            className={cn(
              "font-display flex size-10 shrink-0 items-center justify-center rounded-full text-lg font-bold text-white",
              tone.solid,
            )}
          >
            {owner.charAt(0).toUpperCase()}
          </span>
          <p className="leading-snug">
            <span className="block font-semibold">{owner}</span>
            {item.kind === "need" ? "Asked" : "Offered"}{" "}
            {timeAgo(item.createdAt)}
          </p>
        </div>
        <p className="break-words">{reachText(item, currentUserId, contact)}</p>
      </div>
      <CardAction
        item={item}
        currentUserId={currentUserId}
        inDeck={inDeck}
        onClaim={onClaim}
      />
    </div>
  );
}
