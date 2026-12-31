const DAY_MS = 24 * 60 * 60 * 1000;

export const GAP_WINDOW_DAYS = 30;
export const CREDIT_VALUE_USD = 10;

export type GapInput = {
  disbursementDate: Date;
  billAmount: number;
  weeklyLiving: number;
  savings: number;
};

export type GapWeek = {
  index: number;
  startsOn: Date;
  endsOn: Date;
  balance: number;
  short: boolean;
};

export type GapResult = {
  amount: number;
  gapWeeks: number;
  totalWeeks: number;
  daysUntilAid: number;
  firstGapDate: Date | null;
  weeks: GapWeek[];
};

export const localCalendarDay = (date: Date) =>
  Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());

export const storedCalendarDay = (date: Date) =>
  Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());

export function computeGap(input: GapInput, today = new Date()): GapResult {
  const start = localCalendarDay(today);
  const end = storedCalendarDay(input.disbursementDate);
  const daysUntilAid = Math.max(0, Math.round((end - start) / DAY_MS));
  const totalWeeks = Math.ceil(daysUntilAid / 7);

  const weeks: GapWeek[] = Array.from({ length: totalWeeks }, (_, index) => {
    const startDay = start + index * 7 * DAY_MS;
    const endDay = Math.min(startDay + 7 * DAY_MS, end);
    const balance =
      input.savings - input.billAmount - input.weeklyLiving * (index + 1);
    return {
      index,
      startsOn: new Date(startDay),
      endsOn: new Date(endDay),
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
    daysUntilAid,
    firstGapDate: shortWeeks[0]?.endsOn ?? null,
    weeks,
  };
}

export function isGapSoon(gap: GapResult, today = new Date()) {
  if (!gap.firstGapDate || gap.amount <= 0) return false;
  const limit = localCalendarDay(today) + GAP_WINDOW_DAYS * DAY_MS;
  return gap.firstGapDate.getTime() <= limit;
}

export function projectGapAfterHelping(gap: GapResult, credits: number) {
  const offset = credits * CREDIT_VALUE_USD;
  return {
    offset,
    remaining: Math.max(0, gap.amount - offset),
    closed: offset >= gap.amount,
  };
}

export const dateFromToday = (days: number, today = new Date()) =>
  new Date(localCalendarDay(today) + days * DAY_MS);

export const formatMoney = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);

export const formatDate = (date: Date) =>
  date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
