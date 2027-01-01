import Link from "next/link";

import { cn } from "~/lib/cn";

export type ButtonVariant = "sun" | "water" | "line";

const VARIANTS: Record<ButtonVariant, string> = {
  sun: "btn-sun",
  water: "btn-water",
  line: "btn-line",
};

type ButtonLinkProps = {
  href: string;
  variant?: ButtonVariant;
  className?: string;
  children: React.ReactNode;
};

export function ButtonLink({
  href,
  variant = "water",
  className,
  children,
}: ButtonLinkProps) {
  return (
    <Link href={href} className={cn("btn", VARIANTS[variant], className)}>
      {children}
    </Link>
  );
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

export function Button({
  variant = "water",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn("btn", VARIANTS[variant], className)}
      {...props}
    />
  );
}
