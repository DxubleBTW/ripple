import Link from "next/link";

import { cn } from "~/lib/cn";

export type ButtonVariant = "main" | "quiet";

const VARIANTS: Record<ButtonVariant, string> = {
  main: "btn-main",
  quiet: "btn-quiet",
};

type ButtonLinkProps = {
  href: string;
  variant?: ButtonVariant;
  className?: string;
  children: React.ReactNode;
};

export function ButtonLink({
  href,
  variant = "main",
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
  variant = "main",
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
