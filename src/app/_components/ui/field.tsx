import { useId } from "react";

export const fieldClass = "field";

type FieldProps = {
  label: string;
  hint?: string;
  group?: boolean;
  children: React.ReactNode;
};

const Label = ({ label, hint }: { label: string; hint?: string }) => (
  <>
    <span className="font-semibold">{label}</span>
    {hint && <span className="text-dim text-sm">{hint}</span>}
  </>
);

const row = "mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3";

export function Field({ label, hint, group, children }: FieldProps) {
  const id = useId();

  if (group) {
    return (
      <div role="group" aria-labelledby={id}>
        <div id={id} className={row}>
          <Label label={label} hint={hint} />
        </div>
        {children}
      </div>
    );
  }

  return (
    <label className="block min-w-0">
      <span className={row}>
        <Label label={label} hint={hint} />
      </span>
      {children}
    </label>
  );
}
