import { localCalendarDay } from "~/lib/gap";

export type AidFormValues = {
  disbursementDate: string;
  billAmount: string;
  weeklyLiving: string;
  savings: string;
  familyIncome: string;
  state: string;
  collegeId: string;
  collegeName: string;
  major: string;
};

export type AidInput = {
  disbursementDate: Date;
  billAmount: number;
  weeklyLiving: number;
  savings: number;
  familyIncome: number;
  state: string;
  collegeId: string;
  collegeName: string;
  major: string;
};

export const toDateInput = (date: Date) => date.toISOString().slice(0, 10);

export const todayInput = (now = new Date()) => {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
};

export const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

const toAmount = (raw: string) => {
  if (raw.trim() === "") return NaN;
  return Math.round(Number(raw));
};

export function parseAidForm(
  values: AidFormValues,
  today = new Date(),
): AidInput | string {
  if (!DATE_ONLY.test(values.disbursementDate)) {
    return "Pick the date your aid arrives.";
  }

  const disbursementDate = new Date(`${values.disbursementDate}T00:00:00Z`);
  if (Number.isNaN(disbursementDate.getTime())) {
    return "Pick the date your aid arrives.";
  }
  if (disbursementDate.getTime() < localCalendarDay(today)) {
    return "Your disbursement date should be today or later.";
  }

  const billAmount = toAmount(values.billAmount);
  const weeklyLiving = toAmount(values.weeklyLiving);
  const savings = toAmount(values.savings);
  const familyIncome = toAmount(values.familyIncome);

  const amounts = [billAmount, weeklyLiving, savings, familyIncome];
  if (amounts.some((n) => !Number.isFinite(n) || n < 0)) {
    return "Enter every amount as a number, zero or higher.";
  }

  if (!values.state || !values.collegeId || !values.major) {
    return "Choose your state, college and major.";
  }

  return {
    disbursementDate,
    billAmount,
    weeklyLiving,
    savings,
    familyIncome,
    state: values.state,
    collegeId: values.collegeId,
    collegeName: values.collegeName,
    major: values.major,
  };
}
