import { Button, ButtonLink } from "~/app/_components/ui/button";

export function Loading({ label }: { label: string }) {
  return (
    <p role="status" className="display head-md py-16 text-center">
      {label}
    </p>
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
    <div className="py-10">
      <p className="display head-md">{title}</p>
      <p className="text-dim mt-2 max-w-md">{body}</p>
      {href && cta && (
        <ButtonLink href={href} className="mt-6">
          {cta}
        </ButtonLink>
      )}
    </div>
  );
}

type ErrorStateProps = { message: string; onRetry: () => void };

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div role="alert" className="py-10">
      <p className="display head-md">{message}</p>
      <p className="mt-2">Check your connection, then try again.</p>
      <Button onClick={onRetry} className="mt-5">
        Try again
      </Button>
    </div>
  );
}

export function FormError({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <p
      role="alert"
      className="border-crimson text-deep rounded-2xl border-2 bg-white px-4 py-3 font-semibold"
    >
      {children}
    </p>
  );
}
