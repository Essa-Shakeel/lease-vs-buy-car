// UI wiring for Car Lease vs Buy.
import { $, readForm, money, kpis, table, onInput, ready } from './ui.js';
import { lineChart } from './chart.js';
import { compare } from './calc.js';

const NAMES = { lease: 'Lease', finance: 'Finance', cash: 'Cash' };
const COLORS = { lease: '#64748b', finance: '#2563eb', cash: '#10b981' };

function render() {
  const f = readForm($('#inputs'));
  const r = compare({
    years: f.years, tax: f.tax, returnRate: f.returnRate,
    msrp: f.msrp, cap: f.cap, residualPct: f.residualPct, leaseApr: f.leaseApr, leaseTerm: f.leaseTerm,
    leaseDown: f.leaseDown, fees: f.fees, allowance: f.allowance, leaseKm: f.leaseKm, overageRate: f.overageRate,
    price: f.price, buyDown: f.buyDown, loanApr: f.loanApr, loanTerm: f.loanTerm, resale: f.resale,
  });
  const T = r.totals;
  const keys = ['lease', 'finance', 'cash'];

  kpis($('#kpis'), [
    { label: `Lease, ${r.years} yr net cost`, value: money(T.lease, 0), tone: r.best === 'lease' ? 'good' : '' },
    { label: `Finance, ${r.years} yr net cost`, value: money(T.finance, 0), tone: r.best === 'finance' ? 'good' : '' },
    { label: `Cash, ${r.years} yr net cost`, value: money(T.cash, 0), tone: r.best === 'cash' ? 'good' : '' },
    { label: 'Lease payment a month', value: money(r.leaseMonthly, 2) },
    { label: 'Loan payment a month', value: r.financeMonthly > 0 ? money(r.financeMonthly, 2) : 'None' },
    { label: 'Cheapest over the period', value: NAMES[r.best], tone: 'main' },
  ]);

  $('#verdict').textContent = `Over ${r.years} years the lowest net cost is ${NAMES[r.best].toLowerCase()} at ${money(T[r.best], 0)}. ` +
    `Net cost counts payments, fees and interest, less the resale value and the return you give up on cash. Leases return the car, so they have no resale.`;

  table($('#table'), ['Year', 'Lease', 'Finance', 'Cash', 'Cheapest'],
    Array.from({ length: r.years }, (_, i) => {
      const at = keys.map((k) => r.series[k][i]);
      const best = keys[at.indexOf(Math.min(...at))];
      return [String(i + 1), money(at[0], 0), money(at[1], 0), money(at[2], 0), NAMES[best]];
    }),
    { num: [1, 2, 3] });

  lineChart($('#chart'), {
    labels: Array.from({ length: r.years }, (_, i) => String(i + 1)),
    series: keys.map((k) => ({ name: NAMES[k], data: r.series[k], color: COLORS[k] })),
    y: (v) => money(v, 0),
  });
}

onInput($('#inputs'), render);
render();
ready();
