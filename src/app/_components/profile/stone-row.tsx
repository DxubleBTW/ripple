import { stoneStyle } from "~/app/_components/ui/stone";

type StoneRowProps = {
  seed: string;
  category: string;
  title: string;
  meta: string;
  amount: string;
  note?: string;
  action?: React.ReactNode;
};

export function StoneRow({
  seed,
  category,
  title,
  meta,
  amount,
  note,
  action,
}: StoneRowProps) {
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-5 gap-y-4 py-5 md:grid-cols-[auto_minmax(0,1fr)_auto] md:gap-x-8">
      <span
        style={stoneStyle(seed, category)}
        className="stone display flex h-16 w-18 items-center justify-center text-2xl tabular-nums md:h-20 md:w-24 md:text-3xl"
      >
        {amount}
      </span>
      <div className="min-w-0">
        <p className="text-lg leading-snug font-semibold break-words md:text-xl">
          {title}
        </p>
        <p>{meta}</p>
        {note && <p className="break-words">{note}</p>}
      </div>
      {action && <div className="col-start-2 md:col-start-3">{action}</div>}
    </li>
  );
}
