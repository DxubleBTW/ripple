type IconProps = { className?: string };

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export const CloseIcon = ({ className }: IconProps) => (
  <svg {...base} className={className ?? "size-5"}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const UndoIcon = ({ className }: IconProps) => (
  <svg {...base} className={className ?? "size-5"}>
    <path d="M9 6L4 11l5 5M4 11h10a5 5 0 0 1 0 10h-3" />
  </svg>
);

export const FlipIcon = ({ className }: IconProps) => (
  <svg {...base} className={className ?? "size-5"}>
    <path d="M12 3v18M9 6H4v12h5M12 6l8-2v16l-8-2" />
  </svg>
);

export const PlayIcon = ({ className }: IconProps) => (
  <svg {...base} className={className ?? "size-5"}>
    <path d="M8 5l11 7-11 7z" />
  </svg>
);

export const PauseIcon = ({ className }: IconProps) => (
  <svg {...base} className={className ?? "size-5"}>
    <path d="M9 5v14M15 5v14" />
  </svg>
);

export const ArrowIcon = ({ className }: IconProps) => (
  <svg {...base} className={className ?? "size-4"}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const CheckIcon = ({ className }: IconProps) => (
  <svg {...base} className={className ?? "size-4"}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

export const PlusIcon = ({ className }: IconProps) => (
  <svg {...base} className={className ?? "size-5"}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const MinusIcon = ({ className }: IconProps) => (
  <svg {...base} className={className ?? "size-5"}>
    <path d="M5 12h14" />
  </svg>
);

export const ClockIcon = ({ className }: IconProps) => (
  <svg {...base} className={className ?? "size-3.5"}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

export const ExternalIcon = ({ className }: IconProps) => (
  <svg {...base} className={className ?? "size-3.5"}>
    <path d="M7 17L17 7M9 7h8v8" />
  </svg>
);
