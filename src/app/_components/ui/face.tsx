import { cn } from "~/lib/cn";
import { type Look, TONE } from "~/lib/looks";

/** A flat portrait of the same person the 3D scenes draw. */
export function Face({ look, className }: { look: Look; className?: string }) {
  const { skin, hair, hairColor, cloth, top, body } = look;
  const covered = hair === "short" || hair === "bun" || hair === "long";
  const ground =
    top === TONE.amber || top === TONE.white ? "#8f1f31" : TONE.amber;
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden
      className={cn("size-14 shrink-0 rounded-[4px]", className)}
      style={{ background: ground }}
    >
      {hair === "long" && (
        <rect x="16" y="20" width="32" height="32" rx="9" fill={hairColor} />
      )}
      {hair === "afro" && <circle cx="32" cy="23" r="19" fill={hairColor} />}
      {hair === "bun" && <circle cx="32" cy="10" r="7" fill={hairColor} />}
      {hair === "scarf" && (
        <ellipse cx="32" cy="31" rx="18.5" ry="20" fill={cloth} />
      )}
      <rect x="12" y="47" width="40" height="24" rx="9" fill={top} />
      {body === "stripe" && (
        <rect
          x="12"
          y="54"
          width="40"
          height="5"
          fill={top === TONE.crimson ? TONE.white : TONE.crimson}
        />
      )}
      <circle cx="32" cy="31" r="15" fill={skin} />
      {covered && (
        <path
          d="M17 31a15 15 0 0 1 30 0c-4-8-9-10-15-10s-11 2-15 10Z"
          fill={hairColor}
        />
      )}
      {(hair === "cap" || hair === "beanie") && (
        <>
          <path d="M16 27a16 15 0 0 1 32 0Z" fill={cloth} />
          <rect
            x={hair === "cap" ? 30 : 15}
            y="24"
            width={hair === "cap" ? 24 : 34}
            height="5"
            rx="2.5"
            fill={cloth}
          />
        </>
      )}
      {hair === "beanie" && (
        <circle cx="32" cy="10" r="4" fill={TONE.crimson} />
      )}
      {hair === "curls" &&
        [19, 25, 32, 39, 45].map((x, n) => (
          <circle
            key={x}
            cx={x}
            cy={n % 2 ? 17 : 20}
            r="6.5"
            fill={hairColor}
          />
        ))}
      <circle cx="26.5" cy="33" r="1.9" fill={TONE.ink} />
      <circle cx="37.5" cy="33" r="1.9" fill={TONE.ink} />
      <path
        d="M27.5 39q4.5 3.6 9 0"
        fill="none"
        stroke={TONE.ink}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
