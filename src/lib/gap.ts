const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_MS = 7 * DAY_MS;

export const GAP_WINDOW_DAYS = 30;

export type GapInput = {
  disbursementDate: Date;
  billAmount: number;
  weeklyLiving: number;
  savings: number;
};

export type GapWeek = {
  index: number;
  startsOn: Date;
  balance: number;
  short: boolean;
};

export type GapResult = {
  amount: number;
  gapWeeks: number;
  totalWeeks: number;
  firstGapDate: Date | null;
  weeks: GapWeek[];
};

export const startOfDay = (date: Date) => {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
};

export function computeGap(input: GapInput, today = new Date()): GapResult {
  const start = startOfDay(today);
  const end = startOfDay(input.disbursementDate);
  const totalWeeks = Math.max(
    0,
    Math.ceil((end.getTime() - start.getTime()) / WEEK_MS),
  );

  const weeks: GapWeek[] = Array.from({ length: totalWeeks }, (_, index) => {
    const balance =
      input.savings - input.billAmount - input.weeklyLiving * (index + 1);
    return {
      index,
      startsOn: new Date(start.getTime() + index * WEEK_MS),
      balance,
      short: balance < 0,
    };
  });

  const shortWeeks = weeks.filter((week) => week.short);
  const lowest = weeks.length ? Math.min(...weeks.map((w) => w.balance)) : 0;

  return {
    amount: Math.max(0, -lowest),
    gapWeeks: shortWeeks.length,
    totalWeeks,
    firstGapDate: shortWeeks[0]?.startsOn ?? null,
    weeks,
  };
}

export function isGapSoon(gap: GapResult, today = new Date()) {
  if (!gap.firstGapDate || gap.amount <= 0) return false;
  const limit = startOfDay(today).getTime() + GAP_WINDOW_DAYS * DAY_MS;
  return gap.firstGapDate.getTime() <= limit;
}

export const formatMoney = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);

export const formatDate = (date: Date) =>
  date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
