// Pure math for Car Lease vs Buy. No DOM: unit-tested in Node.
import { clamp, pmt } from './fin.js';

export const MAX_YEARS = 10;

const pos = (x) => Math.max(0, Number(x) || 0);

/** Money factor, the lease's interest charge per month per dollar. APR / 2400, so 4.8% is 0.002. */
export function moneyFactor(aprPct) {
  return pos(aprPct) / 2400;
}

/** Monthly lease payment before tax: depreciation charge plus rent charge. */
export function leasePayment(cap, residual, termMonths, aprPct) {
  return (cap - residual) / termMonths + (cap + residual) * moneyFactor(aprPct);
}

/** Level monthly payment on a loan. Zero when there is nothing to borrow or no term. */
export function loanPayment(principal, aprPct, termMonths) {
  if (principal <= 0 || termMonths <= 0) return 0;
  return pmt(pos(aprPct) / 1200, termMonths, principal);
}

/** Resale value after y years, on a path that reaches `resaleAtN` at year N (geometric decline). */
export function resaleAt(price, resaleAtN, y, N) {
  if (price <= 0) return 0;
  return price * (pos(resaleAtN) / price) ** (y / N);
}

/**
 * Net cost of each option after y years, all in dollars.
 * Lease: payments with tax, plus per lease cycle: cap-cost reduction, fees and overage, all with tax.
 * Finance: down payment, loan payments made, balance still owed, less resale, plus growth lost on the down payment.
 * Cash: price with tax, less resale, plus growth lost on that money.
 * Lease returns the car, so it has no resale or growth-lost terms.
 */
export function totalsAt(inp, y) {
  const t = pos(inp.tax) / 100, rc = pos(inp.returnRate) / 100;
  const N = inp.years;
  const months = y * 12;

  const term = Math.max(1, Math.round(pos(inp.leaseTerm)));
  const residual = pos(inp.msrp) * pos(inp.residualPct) / 100;
  const leaseMonthly = leasePayment(pos(inp.cap), residual, term, inp.leaseApr) * (1 + t);
  const cycles = Math.ceil(months / term);
  const overKm = Math.max(0, pos(inp.leaseKm) - pos(inp.allowance)) * term / 12;
  const perCycle = pos(inp.leaseDown) + (pos(inp.fees) + overKm * pos(inp.overageRate)) * (1 + t);
  const lease = leaseMonthly * months + cycles * perCycle;

  const resale = resaleAt(pos(inp.price), inp.resale, y, N);
  const down = pos(inp.buyDown);
  const principal = Math.max(0, pos(inp.price) * (1 + t) - down);
  const loanTerm = Math.max(0, Math.round(pos(inp.loanTerm)));
  const pay = loanPayment(principal, inp.loanApr, loanTerm);
  let bal = principal, paid = 0;
  for (let m = 0; m < Math.min(months, loanTerm); m++) {
    const interest = bal * pos(inp.loanApr) / 1200;
    paid += pay;
    bal -= pay - interest;
  }
  const finance = down + paid + Math.max(0, bal) - resale + down * ((1 + rc) ** y - 1);

  const sticker = pos(inp.price) * (1 + t);
  const cash = sticker - resale + sticker * ((1 + rc) ** y - 1);

  return { lease, finance, cash, leaseMonthly, financeMonthly: pay, cycles };
}

/**
 * Compare lease, finance and cash over `years` (1 to 10). Returns totals at the end, the
 * year-by-year series for the chart, monthly payments and the cheapest option.
 */
export function compare(inp) {
  const years = clamp(Math.round(pos(inp.years)) || 1, 1, MAX_YEARS);
  const x = { ...inp, years };
  const series = { lease: [], finance: [], cash: [] };
  for (let y = 1; y <= years; y++) {
    const t = totalsAt(x, y);
    series.lease.push(t.lease);
    series.finance.push(t.finance);
    series.cash.push(t.cash);
  }
  const end = totalsAt(x, years);
  const totals = { lease: end.lease, finance: end.finance, cash: end.cash };
  const best = Object.keys(totals).reduce((a, b) => (totals[b] < totals[a] ? b : a));
  return {
    years,
    totals,
    series,
    best,
    leaseMonthly: end.leaseMonthly,
    financeMonthly: end.financeMonthly,
    resale: resaleAt(pos(x.price), x.resale, years, years),
    leaseCycles: end.cycles,
  };
}
