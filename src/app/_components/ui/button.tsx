import Link from "next/link";

import { Icon, type IconName } from "~/app/_components/ui/icons";
import { cn } from "~/lib/cn";

export type ButtonVariant = "main" | "ink" | "quiet";

const VARIANTS: Record<ButtonVariant, string> = {
  main: "",
  ink: "slab-ink",
  quiet: "slab-quiet",
};

type Face = {
  variant?: ButtonVariant;
  icon?: IconName;
  /** A second, smaller line. */
  sub?: string;
};

const Label = ({
  children,
  sub,
  icon = "go",
}: Face & { children: React.ReactNode }) => (
  <>
    <span>
      <b>{children}</b>
      {sub && <small>{sub}</small>}
    </span>
    <i>
      <Icon name={icon} />
    </i>
  </>
);

type ButtonLinkProps = Face & {
  href: string;
  className?: string;
  children: React.ReactNode;
};

export function ButtonLink({
  href,
  variant = "main",
  className,
  ...face
}: ButtonLinkProps) {
  return (
    <Link href={href} className={cn("slab", VARIANTS[variant], className)}>
      <Label {...face} />
    </Link>
  );
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & Face;

export function Button({
  variant = "main",
  className,
  type = "button",
  icon,
  sub,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn("slab", VARIANTS[variant], className)}
      {...props}
    >
      <Label icon={icon} sub={sub}>
        {children}
      </Label>
    </button>
  );
}
