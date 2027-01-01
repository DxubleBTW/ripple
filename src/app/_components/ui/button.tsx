import Link from "next/link";

import { ArrowIcon } from "~/app/_components/ui/icons";
import { cn } from "~/lib/cn";

export type ButtonVariant = "solid" | "light" | "outline" | "dark" | "coin";
type Variant = ButtonVariant;
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  solid: "bg-violet-ground text-white shadow-base before:bg-ink",
  light: "bg-white text-ink shadow-base before:bg-veil",
  outline: "border-2 border-ink/70 text-ink before:bg-white/70",
  dark: "bg-ink text-white shadow-base before:bg-violet-deep",
  coin: "bg-coin text-ink shadow-base before:bg-white",
};

const sizes: Record<Size, string> = {
  sm: "min-h-11 px-cozy py-tight",
  md: "min-h-11 px-roomy py-tight",
  lg: "min-h-14 px-roomy py-snug",
};

export const buttonClass = (
  variant: Variant = "solid",
  size: Size = "md",
  className?: string,
) =>
  cn(
    "group relative inline-flex items-center justify-center overflow-hidden rounded-full text-base leading-tight font-semibold",
    "ease-spring transition-transform duration-[120ms] active:scale-95 disabled:pointer-events-none disabled:opacity-60",
    "before:ease-soft before:absolute before:inset-0 before:translate-y-full before:rounded-[inherit] before:transition-transform before:duration-[250ms] hover:before:translate-y-0",
    variants[variant],
    sizes[size],
    className,
  );

function Label({ children }: { children: React.ReactNode }) {
  return (
    <span className="gap-tight relative z-10 inline-flex items-center">
      {children}
    </span>
  );
}

type ButtonLinkProps = {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
};

export function ButtonLink({
  href,
  variant,
  size,
  className,
  children,
}: ButtonLinkProps) {
  return (
    <Link href={href} className={buttonClass(variant, size, className)}>
      <Label>{children}</Label>
    </Link>
  );
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

export function Button({
  variant,
  size,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button className={buttonClass(variant, size, className)} {...props}>
      <Label>{children}</Label>
    </button>
  );
}

export function Arrow() {
  return (
    <span
      aria-hidden
      className="ease-soft inline-block transition-transform duration-[250ms] group-hover:translate-x-1"
    >
      <ArrowIcon />
    </span>
  );
}
