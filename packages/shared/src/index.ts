export const CITIES = [
  "Austin",
  "Leander",
  "Dallas",
  "Fort Worth",
  "Houston",
  "San Antonio",
] as const;
export type City = (typeof CITIES)[number];
export type Role = "mom" | "ambassador" | "admin";
export type Topic = "budgeting" | "saving" | "debt" | "credit";
export interface DebtInput {
  name: string;
  balance: number;
  interestRate: number;
  minPayment: number;
}
export interface PayoffResult {
  paidOff: boolean;
  months: number;
  totalInterest: number;
  remainingBalance: number;
  schedule: {
    month: number;
    balance: number;
    interest: number;
    payment: number;
  }[];
}

/** Fixed monthly budget, monthly compounding, minimums first, surplus in priority order.
 * Uses integer cents to prevent negative balances and cumulative float errors.
 * The estimate excludes fees and assumes fixed rates and unchanged payments.
 */
export function calculateDebtPayoff(
  debts: DebtInput[],
  extraPayment: number,
  method: "snowball" | "avalanche",
  maxMonths = 600,
): PayoffResult {
  if (!Number.isFinite(extraPayment) || extraPayment < 0)
    throw new Error("Extra payment must be nonnegative.");
  if (!Number.isInteger(maxMonths) || maxMonths < 1)
    throw new Error("Invalid month limit.");
  for (const d of debts) {
    if (
      ![d.balance, d.interestRate, d.minPayment].every(
        (v) => Number.isFinite(v) && v >= 0,
      )
    )
      throw new Error("Debt values must be finite and nonnegative.");
  }
  const working = debts
    .filter((d) => d.balance > 0)
    .map((d) => ({
      ...d,
      balance: Math.round(d.balance * 100),
      minPayment: Math.round(d.minPayment * 100),
    }));
  const monthlyBudget = working.reduce(
    (sum, d) => sum + d.minPayment,
    Math.round(extraPayment * 100),
  );
  let interestTotal = 0;
  const schedule: PayoffResult["schedule"] = [];
  while (working.some((d) => d.balance > 0) && schedule.length < maxMonths) {
    let available = monthlyBudget;
    let interest = 0;
    for (const d of working) {
      const accrued = Math.round((d.balance * d.interestRate) / 1200);
      d.balance += accrued;
      interest += accrued;
      const payment = Math.min(available, d.balance, d.minPayment);
      d.balance -= payment;
      available -= payment;
    }
    const priority = [...working]
      .filter((d) => d.balance > 0)
      .sort((a, b) =>
        method === "snowball"
          ? a.balance - b.balance
          : b.interestRate - a.interestRate,
      );
    for (const d of priority) {
      const payment = Math.min(available, d.balance);
      d.balance -= payment;
      available -= payment;
    }
    interestTotal += interest;
    schedule.push({
      month: schedule.length + 1,
      balance: working.reduce((sum, d) => sum + d.balance, 0) / 100,
      interest: interest / 100,
      payment: (monthlyBudget - available) / 100,
    });
  }
  const remainingBalance = working.reduce((sum, d) => sum + d.balance, 0) / 100;
  return {
    paidOff: remainingBalance === 0,
    months: schedule.length,
    totalInterest: interestTotal / 100,
    remainingBalance,
    schedule,
  };
}

export const formatCurrency = (value: number, locale = "en-US") =>
  new Intl.NumberFormat(locale, { style: "currency", currency: "USD" }).format(
    value,
  );
export function getMonthKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}
export function calculateSavingsProgress(current: number, target: number) {
  return target > 0 ? Math.min(100, Math.max(0, (current / target) * 100)) : 0;
}
