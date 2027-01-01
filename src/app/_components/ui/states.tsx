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
      className={cn("gap-cozy grid", className)}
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
    <div className="border-ink/50 text-ink px-roomy py-section flex flex-col items-center rounded-[2rem] border-2 border-dashed text-center">
      <p className="font-display text-3xl font-extrabold">{title}</p>
      <p className="mt-tight max-w-sm text-base">{body}</p>
      {href && cta && (
        <ButtonLink href={href} className="mt-roomy">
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
      className="bg-debt-tint px-roomy py-section flex flex-col items-center rounded-[2rem] text-center"
    >
      <p className="font-display text-debt-deep text-xl font-bold">{message}</p>
      {onRetry && (
        <Button variant="dark" onClick={onRetry} className="mt-gutter">
          Try again
        </Button>
      )}
    </div>
  );
}
