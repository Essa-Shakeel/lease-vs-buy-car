# Car Lease vs Buy

Lease, finance or pay cash: compare true cost over the same number of years.

**Live demo: [essa-shakeel.github.io/lease-vs-buy-car/](https://essa-shakeel.github.io/lease-vs-buy-car/)**

[![Car Lease vs Buy screenshot](assets/preview.png)](https://essa-shakeel.github.io/lease-vs-buy-car/)

[![tests](https://github.com/Essa-Shakeel/lease-vs-buy-car/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/lease-vs-buy-car/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #93 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Everyday Money.

## Features

- Compares a lease, a bank loan and a cash purchase over the same number of years
- Lease payments use the depreciation charge plus the money factor (APR / 2400), with tax
- Counts lease fees, cap-cost down payments and km overage for each lease cycle
- Subtracts resale value and adds the return you give up on cash
- Year-by-year chart and table that show which option is cheapest at each point

## How it works

Lease payment is `(cap cost - residual) / term + (cap cost + residual) x (APR / 2400)`, plus tax. Buying is `cash out - resale + growth lost`, where cash out is the down payment, loan payments made and the balance still owed. Loan payments use the standard annuity formula `P x r / (1 - (1 + r)^-n)` with `r = APR / 12`.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/lease-vs-buy-car.git
cd lease-vs-buy-car
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
