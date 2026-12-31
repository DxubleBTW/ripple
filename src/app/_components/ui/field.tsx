export const fieldClass =
  "w-full rounded-2xl border border-purple-200 bg-purple-50/40 px-4 py-3.5 text-base outline-none transition duration-300 placeholder:text-purple-900/30 hover:border-purple-300 focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-200/60 disabled:opacity-50";

type FieldProps = {
  label: string;
  hint?: string;
  children: React.ReactNode;
};

export function Field({ label, hint, children }: FieldProps) {
  return (
    <div className="block space-y-2">
      <span className="flex items-baseline justify-between text-xs font-bold tracking-widest text-purple-900/60 uppercase">
        {label}
        {hint && (
          <span className="font-medium tracking-normal text-purple-900/40 normal-case">
            {hint}
          </span>
        )}
      </span>
      {children}
    </div>
  );
}
