import { categoryLabel } from "~/lib/categories";

export type FeedItem = {
  id: string;
  kind: "need" | "offer";
  title: string;
  description: string;
  category: string;
  credits: number;
  createdAt: Date;
  authorName: string | null;
};

export function FeedCard({ item }: { item: FeedItem }) {
  const isNeed = item.kind === "need";
  const author = item.authorName ?? "A student";

  return (
    <li className="rounded-2xl border border-purple-100 bg-white p-4 shadow-sm transition hover:shadow-md sm:p-5">
      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
        <span
          className={
            isNeed
              ? "rounded-full border border-purple-300 px-2.5 py-0.5 text-purple-700"
              : "rounded-full bg-purple-600 px-2.5 py-0.5 text-white"
          }
        >
          {isNeed ? "Need" : "Offer"}
        </span>
        <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-gray-600">
          {categoryLabel(item.category)}
        </span>
        <span className="ml-auto rounded-full bg-purple-50 px-2.5 py-0.5 text-purple-800">
          {item.credits} {item.credits === 1 ? "credit" : "credits"}
        </span>
      </div>
      <h3 className="mt-3 text-lg leading-snug font-bold">{item.title}</h3>
      <p className="mt-1 text-sm break-words whitespace-pre-line text-gray-600">
        {item.description}
      </p>
      <p className="mt-3 text-xs text-gray-400">
        {author} · {item.createdAt.toLocaleDateString()}
      </p>
    </li>
  );
}
