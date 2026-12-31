import Link from "next/link";

import { ArrowIcon } from "~/app/_components/ui/icons";
import { cn } from "~/lib/cn";

export type ButtonVariant = "solid" | "light" | "outline" | "dark";
type Variant = ButtonVariant;

const variants: Record<Variant, string> = {
  solid:
    "bg-purple-600 text-white before:bg-ink shadow-lg shadow-purple-600/30",
  light: "bg-white text-purple-800 before:bg-purple-200",
  outline:
    "border border-purple-300 bg-white/60 text-purple-800 before:bg-purple-100",
  dark: "bg-ink text-white before:bg-purple-600",
};

export const buttonClass = (variant: Variant = "solid", className?: string) =>
  cn(
    "group relative inline-flex items-center justify-center overflow-hidden rounded-full px-6 py-3 text-sm font-semibold",
    "transition-transform duration-300 active:scale-95 disabled:pointer-events-none disabled:opacity-60",
    "before:absolute before:inset-0 before:translate-y-full before:rounded-[inherit] before:transition-transform before:duration-500 before:ease-[cubic-bezier(0.22,1,0.36,1)] hover:before:translate-y-0",
    variants[variant],
    className,
  );

function Label({ children }: { children: React.ReactNode }) {
  return (
    <span className="relative z-10 inline-flex items-center gap-2">
      {children}
    </span>
  );
}

type ButtonLinkProps = {
  href: string;
  variant?: Variant;
  className?: string;
  children: React.ReactNode;
};

export function ButtonLink({
  href,
  variant,
  className,
  children,
}: ButtonLinkProps) {
  return (
    <Link href={href} className={buttonClass(variant, className)}>
      <Label>{children}</Label>
    </Link>
  );
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
};

export function Button({
  variant,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button className={buttonClass(variant, className)} {...props}>
      <Label>{children}</Label>
    </button>
  );
}

export function Arrow() {
  return (
    <span
      aria-hidden
      className="inline-block transition-transform duration-300 group-hover:translate-x-1"
    >
      <ArrowIcon />
    </span>
  );
}
