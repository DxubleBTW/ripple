import { categoryIcon } from "~/lib/icon-paths";

const PATHS = {
  go: "M4 12h15M13 5l7 7-7 7",
  down: "M12 4v15M5 13l7 7 7-7",
  back: "M20 12H5M11 5l-7 7 7 7",
  check: "M4 13l5 5L20 6",
  close: "M5 5l14 14M19 5L5 19",
  plus: "M12 4v16M4 12h16",
  minus: "M4 12h16",
  moon: "M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z",
  list: "M4 6h16M4 12h16M4 18h16",
  pin: "M12 21s7-6.5 7-12A7 7 0 0 0 5 9c0 5.5 7 12 7 12zM12 11.5v-5",
  undo: "M4 9h10a6 6 0 0 1 0 12H8M8 4L4 9l4 5",
} as const;

export type IconName = keyof typeof PATHS;

type IconProps = {
  name?: IconName;
  /** A kind of help. Used when there is no name. */
  category?: string;
  className?: string;
};

export const Icon = ({ name, category, className }: IconProps) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.4}
    strokeLinecap="square"
    aria-hidden
    className={className ?? "size-[1.35rem] shrink-0"}
  >
    <path d={name ? PATHS[name] : categoryIcon(category ?? "other")} />
  </svg>
);
