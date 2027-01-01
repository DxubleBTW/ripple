type HistoryRowProps = {
  title: string;
  meta: string;
  amount: string;
  note?: string;
  action?: React.ReactNode;
};

export function HistoryRow({
  title,
  meta,
  amount,
  note,
  action,
}: HistoryRowProps) {
  return (
    <li className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-4 py-5 md:grid-cols-[5rem_minmax(0,1fr)_auto] md:gap-x-8">
      <span className="display text-crimson text-3xl tabular-nums md:text-4xl">
        {amount}
      </span>
      <div className="min-w-0">
        <p className="text-lg leading-snug font-semibold break-words">
          {title}
        </p>
        <p className="text-dim">{meta}</p>
        {note && <p className="break-words">{note}</p>}
      </div>
      {action && <div className="col-start-2 md:col-start-3">{action}</div>}
    </li>
  );
}
