import { useId } from "react";

export const fieldClass =
  "w-full min-h-12 rounded-2xl border-2 border-ink/50 bg-white px-cozy py-snug text-base text-ink outline-none placeholder:text-ink/65 hover:border-ink hover:bg-mist focus:border-violet-ground focus:bg-white focus:ring-4 focus:ring-halo active:border-violet-ground disabled:opacity-60";

type FieldProps = {
  label: string;
  hint?: string;
  group?: boolean;
  children: React.ReactNode;
};

const labelClass =
  "flex items-baseline justify-between gap-snug text-base font-semibold text-ink";

const Hint = ({ hint }: { hint?: string }) =>
  hint ? <span className="text-ink/80 text-sm font-normal">{hint}</span> : null;

export function Field({ label, hint, group, children }: FieldProps) {
  const id = useId();

  if (group) {
    return (
      <div role="group" aria-labelledby={id} className="space-y-tight">
        <span id={id} className={labelClass}>
          {label}
          <Hint hint={hint} />
        </span>
        {children}
      </div>
    );
  }

  return (
    <label className="space-y-tight block">
      <span className={labelClass}>
        {label}
        <Hint hint={hint} />
      </span>
      {children}
    </label>
  );
}
