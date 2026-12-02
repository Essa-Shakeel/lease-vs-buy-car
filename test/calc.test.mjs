import { test } from 'node:test';
import assert from 'node:assert/strict';
import { moneyFactor, leasePayment, loanPayment, compare } from '../js/calc.js';

const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);

// Lease terms used in most tests: cap cost $30,000, residual $18,000 (60% of a $30,000 MSRP), 36 months, 4.8% APR.
// Money factor 4.8 / 2400 = 0.002. Depreciation charge (30,000 - 18,000) / 36 = 333.33.
// Rent charge (30,000 + 18,000) x 0.002 = 96. Payment 333.33 + 96 = 429.33 before tax.
const lease = { msrp: 30000, residualPct: 60, cap: 30000, leaseApr: 4.8, leaseTerm: 36, leaseDown: 0, fees: 0, leaseKm: 0, allowance: 0, overageRate: 0.15, tax: 0 };
const none = { price: 0, buyDown: 0, loanApr: 0, loanTerm: 60, resale: 0, returnRate: 0 };

test('money factor is APR / 2400 and the spec lease payment is $429.33', () => {
  near(moneyFactor(4.8), 0.002, 0.0000001);
  near(leasePayment(30000, 18000, 36, 4.8), 429.33, 0.01);
});

test('loan of $12,000 at 12% over 12 months is $1,066.19 a month', () => {
  // Annuity factor 11.25508 at 1% a month: 12,000 / 11.25508 = 1,066.19.
  near(loanPayment(12000, 12, 12), 1066.19);
});

test('3-year lease with no tax or fees: 429.33 x 36 months = $15,456', () => {
  // 1,288 / 3 x 36 = 15,456 exactly.
  const r = compare({ ...lease, ...none, years: 3 });
  near(r.totals.lease, 15456);
  near(r.leaseMonthly, 429.33);
});

test('6-year lease with 13% tax and $695 fees: 72 payments plus 2 lease fees', () => {
  // Payment 429.333 x 1.13 = 485.147; x 72 = 34,930.56.
  // Fee 695 x 1.13 = 785.35, charged once per 36-month lease, so 2 x 785.35 = 1,570.70.
  // Total 34,930.56 + 1,570.70 = 36,501.26.
  const r = compare({ ...lease, ...none, tax: 13, fees: 695, years: 6 });
  near(r.totals.lease, 36501.26);
  assert.equal(r.leaseCycles, 2);
});

test('cash $20,000 kept 2 years, sold for $12,000, 5% return: 8,000 + 2,050 = $10,050', () => {
  // Growth lost: 20,000 x (1.05^2 - 1) = 20,000 x 0.1025 = 2,050.
  const r = compare({ ...lease, ...none, price: 20000, resale: 12000, returnRate: 5, years: 2 });
  near(r.totals.cash, 10050);
});

test('finance $20,000 with $4,000 down at 0%: payments and balance net to the same $8,000 as cash', () => {
  // Loan 16,000 over 60 months = 266.67 a month. After 24 months: paid 6,400, owed 9,600.
  // Down 4,000 + paid 6,400 + owed 9,600 - resale 12,000 = 8,000.
  const r = compare({ ...lease, ...none, price: 20000, buyDown: 4000, resale: 12000, years: 2 });
  near(r.totals.finance, 8000);
  near(r.financeMonthly, 266.67);
});

test('zero inputs and zero years give finite numbers, never NaN', () => {
  const r = compare({ years: 0, msrp: 0, residualPct: 0, cap: 0, leaseApr: 0, leaseTerm: 0, leaseDown: 0, fees: 0, leaseKm: 0, allowance: 0, overageRate: 0, tax: 0, price: 0, buyDown: 0, loanApr: 0, loanTerm: 0, resale: 0, returnRate: 0 });
  for (const v of [r.totals.lease, r.totals.finance, r.totals.cash, r.leaseMonthly, r.financeMonthly, r.resale]) {
    assert.ok(Number.isFinite(v));
  }
  assert.equal(r.years, 1);
  assert.equal(r.totals.cash, 0);
});
