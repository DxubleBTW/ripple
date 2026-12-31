import { FeedAction } from "~/app/_components/feed/feed-action";
import { SpotlightCard } from "~/app/_components/ui/spotlight-card";
import { categoryLabel, categoryTone } from "~/lib/categories";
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
  const tone = categoryTone(item.category);

  return (
    <SpotlightCard
      className={cn(
        "flex h-full flex-col bg-gradient-to-b to-white p-6 shadow-lg shadow-purple-700/10",
        tone.card,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold tracking-widest uppercase">
          <span
            className={cn(
              "rounded-full px-3 py-1",
              isNeed
                ? "border-2 border-current bg-white/70"
                : "bg-white text-purple-900 ring-1 ring-purple-300",
              tone.ink,
            )}
          >
            {isNeed ? "Need" : "Offer"}
          </span>
          <span
            className={cn(
              "flex items-center gap-1.5 rounded-full px-3 py-1",
              tone.chip,
            )}
          >
            <span aria-hidden className={cn("size-2 rounded-full", tone.dot)} />
            {categoryLabel(item.category)}
          </span>
        </div>
        <p className="font-display shrink-0 text-right leading-none">
          <span
            className={cn("text-5xl font-extrabold tracking-tighter", tone.ink)}
          >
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
              : "bg-white/80 text-purple-900",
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
            className={cn(
              "flex size-9 items-center justify-center rounded-full text-sm font-bold text-white",
              tone.bubble,
            )}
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
