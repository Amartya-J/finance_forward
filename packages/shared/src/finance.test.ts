import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateDebtPayoff } from "./index.ts";

test("zero interest loan pays exactly its principal", () => {
  const result = calculateDebtPayoff(
    [{ name: "Loan", balance: 1000, interestRate: 0, minPayment: 100 }],
    0,
    "snowball",
  );
  assert.equal(result.months, 10);
  assert.equal(result.totalInterest, 0);
  assert.equal(result.paidOff, true);
  assert.equal(
    result.schedule.reduce((s, r) => s + r.payment, 0),
    1000,
  );
});
test("freed minimums roll forward without increasing the monthly budget", () => {
  const result = calculateDebtPayoff(
    [
      { name: "Small", balance: 50, interestRate: 0, minPayment: 100 },
      { name: "Large", balance: 950, interestRate: 0, minPayment: 100 },
    ],
    0,
    "snowball",
  );
  assert.equal(result.months, 5);
  assert.ok(result.schedule.every((r) => r.payment === 200));
});
test("negative amortization is reported as not paid off", () => {
  const result = calculateDebtPayoff(
    [{ name: "Card", balance: 1000, interestRate: 24, minPayment: 1 }],
    0,
    "avalanche",
    12,
  );
  assert.equal(result.paidOff, false);
  assert.ok(result.remainingBalance > 1000);
});
test("invalid input is rejected and empty debts are complete", () => {
  assert.throws(() =>
    calculateDebtPayoff(
      [{ name: "Invalid", balance: NaN, interestRate: 1, minPayment: 1 }],
      0,
      "snowball",
    ),
  );
  assert.throws(() => calculateDebtPayoff([], -1, "snowball"));
  assert.equal(calculateDebtPayoff([], 0, "avalanche").months, 0);
});
test("avalanche pays less interest for the same fixed budget in a mixed-rate example", () => {
  const debts = [
    { name: "Low", balance: 500, interestRate: 5, minPayment: 25 },
    { name: "High", balance: 2000, interestRate: 25, minPayment: 50 },
  ];
  const snowball = calculateDebtPayoff(debts, 100, "snowball");
  const avalanche = calculateDebtPayoff(debts, 100, "avalanche");
  assert.ok(avalanche.totalInterest < snowball.totalInterest);
  assert.ok(
    avalanche.schedule.every((r) => r.payment <= 175 && r.balance >= 0),
  );
});
