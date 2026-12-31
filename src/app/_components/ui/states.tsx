import { Button, ButtonLink } from "~/app/_components/ui/button";
import { cn } from "~/lib/cn";

export function SkeletonList({
  count = 3,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <ul
      aria-busy="true"
      aria-label="Loading"
      className={cn("grid gap-4", className)}
    >
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="skeleton h-44 rounded-3xl" />
      ))}
    </ul>
  );
}

type EmptyStateProps = {
  title: string;
  body: string;
  href?: string;
  cta?: string;
};

export function EmptyState({ title, body, href, cta }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-purple-300 bg-white/60 px-6 py-14 text-center">
      <div aria-hidden className="relative mb-5 size-14">
        <span className="animate-ring absolute inset-0 rounded-full border-2 border-purple-400" />
        <span className="absolute inset-3 rounded-full bg-purple-600" />
      </div>
      <p className="font-display text-2xl font-bold">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-purple-950/60">{body}</p>
      {href && cta && (
        <ButtonLink href={href} className="mt-6">
          {cta}
        </ButtonLink>
      )}
    </div>
  );
}

type ErrorStateProps = { message?: string; onRetry?: () => void };

export function ErrorState({
  message = "Something went wrong.",
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center rounded-3xl border border-fuchsia-200 bg-fuchsia-50 px-6 py-12 text-center"
    >
      <p className="font-display text-xl font-bold text-fuchsia-900">
        {message}
      </p>
      {onRetry && (
        <Button variant="dark" onClick={onRetry} className="mt-5">
          Try again
        </Button>
      )}
    </div>
  );
}
