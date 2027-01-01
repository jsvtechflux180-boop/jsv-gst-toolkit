# JSV GST Toolkit

A dependency-free JavaScript toolkit for computing INR invoice amounts from caller-supplied GST rates. Intended for POS, inventory, ERP, and billing developers who need predictable decimal arithmetic.

**Status:** initial release (0.1.0). This is a calculation component, not a tax filing product or a legal compliance service.

## Quick start

Requires Node.js 22 or later. Clone or extract this source, then run:

```sh
npm ci
npm test
npm run demo
```

Install into a local Node.js project from the checked-out folder:

```sh
npm install /path/to/jsv-gst-toolkit
```

The package is not yet published to npm. Use the local source installation until a public release is available.

```js
import { calculateInvoice } from 'jsv-gst-toolkit';

const invoice = calculateInvoice({
  mode: 'intra-state',
  lines: [
    { id: 'A1', quantity: '2', unitPrice: '100.00', rate: '18' },
    { id: 'B1', quantity: '1', unitPrice: '105.00', rate: '5', priceIncludesTax: true }
  ]
});
console.log(invoice.totals.total); // '341.00'
```

## Features

- Explicit intra-state (CGST/SGST), intra-UT (CGST/UTGST), and inter-state (IGST) modes.
- Tax-inclusive or exclusive pricing per line.
- Fixed or percentage line discounts and fractional quantities.
- Invoice totals and numerically sorted tax-rate breakdown.
- Integer arithmetic with string money outputs; no floating-point currency accumulation.
- Input validation, CLI, TypeScript declarations, no runtime dependencies.
- Automated tests and cross-platform GitHub Actions configuration.

## API

`calculateLine(line, mode)` returns one calculated amount object.
`calculateInvoice({mode, lines})` returns line results, rate groups and totals.

| Line field | Meaning |
| --- | --- |
| quantity | Positive decimal, up to 4 fractional digits |
| unitPrice | Non-negative INR amount, up to 2 fractional digits |
| rate | GST percentage, 0–100, up to 4 fractional digits |
| priceIncludesTax | Optional boolean; default false |
| discount | Fixed amount in the entered price basis |
| discountPercent | Alternative discount percentage, 0–100 |
| id | Optional string identifying the line |

Use decimal strings for precise inputs. A number is accepted only if its decimal representation satisfies the same constraints. All amounts returned are INR strings with two decimals. Rate strings use four decimals. Input modes and rates must be selected by the caller.

## CLI

```sh
node bin/jsv-gst.js examples/invoice.json
node bin/jsv-gst.js --help
```

The CLI prints JSON to stdout and returns exit status 1 for invalid data. Use `-` to read JSON from stdin.

## Calculation policy and limitations

See [calculation policy](docs/calculation.md). No tax-rate lookup, place-of-supply determination, cess, reverse charge, exemptions, credit notes, filing, e-invoicing, or legal invoice validation are implemented. Numeric examples use illustrative rates, not a current rate schedule. Confirm applicable treatment and rounding policy with the appropriate tax professional before production use.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md). Please use synthetic data for examples and reports.

## License

MIT.
