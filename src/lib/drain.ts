import { CREDIT_VALUE_USD, type GapInput, type GapResult } from "~/lib/gap";

const UNITS = [
  1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2500, 5000, 10_000, 25_000,
];

export const MAX_COINS = 64;

export type Pile = {
  saved: number;
  debt: number;
  earned: number;
};

export type Slot = { x: number; y: number };

export function balanceAtDay(plan: GapInput, gap: GapResult, day: number) {
  if (day <= 0 || gap.totalWeeks === 0) return plan.savings;
  const reached = Math.min(day, gap.daysUntilAid);
  const week = Math.ceil(reached / 7);
  const weekStart = (week - 1) * 7;
  const weekLength = Math.min(7, gap.daysUntilAid - weekStart);
  const elapsed = week - 1 + (reached - weekStart) / weekLength;
  const bill = reached >= Math.min(7, gap.daysUntilAid) ? plan.billAmount : 0;
  return Math.round(plan.savings - bill - plan.weeklyLiving * elapsed);
}

export function firstShortDay(plan: GapInput, gap: GapResult) {
  for (let day = 0; day <= gap.daysUntilAid; day += 1) {
    if (balanceAtDay(plan, gap, day) < 0) return day;
  }
  return null;
}

export function coinUnit(plan: GapInput, gap: GapResult) {
  const peak = Math.max(plan.savings, gap.amount, 1);
  return (
    UNITS.find((unit) => peak / unit <= MAX_COINS) ??
    Math.ceil(peak / MAX_COINS)
  );
}

const coinsFor = (amount: number, unit: number) =>
  amount <= 0 ? 0 : Math.min(MAX_COINS, Math.max(1, Math.round(amount / unit)));

export function buildPile(
  balance: number,
  credits: number,
  unit: number,
): Pile {
  return {
    saved: coinsFor(balance, unit),
    debt: coinsFor(-balance, unit),
    earned: coinsFor(credits * CREDIT_VALUE_USD, unit),
  };
}

export function moundSlots(count: number, columns = 21): Slot[] {
  const half = (columns - 1) / 2;
  const slots: Slot[] = [];
  for (let row = 0; row < columns; row += 1) {
    const shift = row % 2 === 0 ? 0 : 0.5;
    for (let column = -half; column <= half; column += 1) {
      const x = column + shift;
      if (Math.abs(x) <= half - row * 0.5) slots.push({ x, y: row });
    }
  }
  return slots
    .sort(
      (a, b) =>
        a.y * 2.1 + Math.abs(a.x) - (b.y * 2.1 + Math.abs(b.x)) || a.x - b.x,
    )
    .slice(0, count);
}
