export function FeedSkeleton() {
  return (
    <ul className="space-y-3" aria-busy="true" aria-label="Loading feed">
      {[0, 1, 2].map((i) => (
        <li
          key={i}
          className="h-36 animate-pulse rounded-2xl border border-purple-100 bg-white"
        />
      ))}
    </ul>
  );
}

export function FeedEmpty() {
  return (
    <div className="rounded-2xl border border-dashed border-purple-200 bg-white px-6 py-12 text-center">
      <p className="text-lg font-semibold text-purple-800">Nothing here yet</p>
      <p className="mt-1 text-sm text-gray-500">
        Be the first to post a need or an offer.
      </p>
    </div>
  );
}

export function FeedError({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-200 bg-red-50 px-6 py-8 text-center"
    >
      <p className="font-semibold text-red-700">Could not load the feed</p>
      <button
        onClick={onRetry}
        className="mt-3 rounded-full bg-purple-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-purple-700"
      >
        Try again
      </button>
    </div>
  );
}
