import { useId } from "react";

export const fieldClass =
  "w-full rounded-2xl border border-purple-300 bg-purple-50/50 px-4 py-3.5 text-base outline-none transition duration-300 placeholder:text-purple-900/75 hover:border-purple-400 focus:border-purple-600 focus:bg-white focus:ring-4 focus:ring-purple-300/60 disabled:opacity-60";

type FieldProps = {
  label: string;
  hint?: string;
  group?: boolean;
  children: React.ReactNode;
};

const labelClass =
  "flex items-baseline justify-between gap-3 text-xs font-bold tracking-widest text-purple-900/75 uppercase";

const Hint = ({ hint }: { hint?: string }) =>
  hint ? (
    <span className="font-medium tracking-normal text-purple-900/80 normal-case">
      {hint}
    </span>
  ) : null;

export function Field({ label, hint, group, children }: FieldProps) {
  const id = useId();

  if (group) {
    return (
      <div role="group" aria-labelledby={id} className="space-y-2">
        <span id={id} className={labelClass}>
          {label}
          <Hint hint={hint} />
        </span>
        {children}
      </div>
    );
  }

  return (
    <label className="block space-y-2">
      <span className={labelClass}>
        {label}
        <Hint hint={hint} />
      </span>
      {children}
    </label>
  );
}
