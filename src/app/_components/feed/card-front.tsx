import { CardMotif } from "~/app/_components/feed/card-motif";
import { Coins } from "~/app/_components/ui/coins";
import { ClockIcon, FlipIcon } from "~/app/_components/ui/icons";
import { categoryLabel, categoryTone } from "~/lib/categories";
import { cn } from "~/lib/cn";
import { creditCount, daysLeft, urgencyLabel, type FeedItem } from "~/lib/feed";

type CardFrontProps = {
  item: FeedItem;
  currentUserId?: string | null;
  landsBeforeGap?: boolean;
  preview?: boolean;
};

function claimNote(item: FeedItem, userId?: string | null) {
  if (item.ownerId === userId) {
    return item.claimedById
      ? `${item.claimedByName?.split(" ")[0] ?? "Someone"} is on it`
      : "Your post";
  }
  if (!item.claimedById) return null;
  return item.claimedById === userId ? "You are on it" : "Someone is on it";
}

export function CardFront({
  item,
  currentUserId,
  landsBeforeGap,
  preview,
}: CardFrontProps) {
  const urgency = urgencyLabel(daysLeft(item.neededBy));
  const note = claimNote(item, currentUserId);
  const Title = preview ? "h2" : "h3";

  return (
    <div
      className={cn(
        "shadow-elevated p-gutter relative flex h-full flex-col overflow-hidden rounded-[1.75rem] text-white",
        categoryTone(item.category).solid,
      )}
    >
      <CardMotif category={item.category} />
      <div className="gap-snug relative flex items-start justify-between">
        <p className="text-base font-semibold">
          {categoryLabel(item.category)} {item.kind}
        </p>
        {note && (
          <p className="text-ink px-snug py-hair rounded-full bg-white text-sm font-semibold">
            {note}
          </p>
        )}
      </div>

      <div className="space-y-snug relative mt-auto">
        {landsBeforeGap && (
          <p className="bg-coin text-ink px-snug py-tight inline-block -rotate-2 rounded-lg text-sm font-bold">
            Lands before your gap
          </p>
        )}
        <Title className="font-display tracking-display line-clamp-4 text-3xl leading-[1.02] font-extrabold break-words">
          {item.title}
        </Title>
        <div className="gap-snug flex items-center">
          <Coins count={item.credits} max={10} />
          <p className="font-display text-xl font-bold">
            {creditCount(item.credits)}
          </p>
        </div>
        <div className="gap-snug flex min-h-6 items-center justify-between text-base font-medium">
          <p className="gap-tight flex items-center">
            {urgency ? (
              <>
                <ClockIcon className="size-4" /> {urgency}
              </>
            ) : item.kind === "need" ? (
              "No deadline"
            ) : (
              "Open offer"
            )}
          </p>
          {!preview && (
            <span className="gap-tight flex items-center">
              Details <FlipIcon />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
