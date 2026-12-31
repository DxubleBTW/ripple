import { FeedAction } from "~/app/_components/feed/feed-action";
import { SpotlightCard } from "~/app/_components/ui/spotlight-card";
import { categoryLabel } from "~/lib/categories";
import { ClockIcon } from "~/app/_components/ui/icons";
import { cn } from "~/lib/cn";
import { daysLeft, isThisWeek, urgencyLabel, type FeedItem } from "~/lib/feed";
import { timeAgo } from "~/lib/time";

type FeedCardProps = { item: FeedItem; currentUserId: string | null };

export function FeedCard({ item, currentUserId }: FeedCardProps) {
  const isNeed = item.kind === "need";
  const owner = item.ownerName ?? "A student";
  const days = daysLeft(item.neededBy);
  const urgency = urgencyLabel(days);

  return (
    <SpotlightCard className="flex h-full flex-col p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold tracking-widest uppercase">
          <span
            className={cn(
              "rounded-full px-3 py-1",
              isNeed
                ? "border border-purple-400 text-purple-700"
                : "bg-purple-600 text-white",
            )}
          >
            {isNeed ? "Need" : "Offer"}
          </span>
          <span className="rounded-full bg-purple-50 px-3 py-1 text-purple-900/80">
            {categoryLabel(item.category)}
          </span>
        </div>
        <p className="font-display shrink-0 text-right leading-none">
          <span className="text-5xl font-extrabold tracking-tighter text-purple-600">
            {item.credits}
          </span>
          <span className="block text-[10px] font-bold tracking-widest text-purple-900/75 uppercase">
            {item.credits === 1 ? "credit" : "credits"}
          </span>
        </p>
      </div>

      {urgency && (
        <p
          className={cn(
            "mt-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold",
            isThisWeek(days)
              ? "bg-fuchsia-100 text-fuchsia-900"
              : "bg-purple-50 text-purple-900",
          )}
        >
          <ClockIcon /> {urgency}
        </p>
      )}

      <h3 className="font-display mt-4 text-2xl leading-tight font-bold tracking-tight">
        {item.title}
      </h3>
      <p className="mt-2 line-clamp-3 text-sm break-words whitespace-pre-line text-purple-950/80">
        {item.description}
      </p>

      <div className="mt-auto flex flex-wrap items-end justify-between gap-x-3 gap-y-4 pt-6">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden
            className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-fuchsia-500 text-sm font-bold text-white"
          >
            {owner.charAt(0).toUpperCase()}
          </span>
          <div className="text-xs leading-tight">
            <p className="font-semibold">{owner}</p>
            <p className="text-purple-900/75">{timeAgo(item.createdAt)}</p>
          </div>
        </div>
        <FeedAction item={item} currentUserId={currentUserId} />
      </div>
    </SpotlightCard>
  );
}
