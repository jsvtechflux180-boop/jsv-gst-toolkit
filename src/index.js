/**
 * All computations use integer paise, or scaled integer decimal values.
 * Tax is rounded once per line, then split with the remainder assigned
 * to the second component to preserve exact invoice reconciliation.
 */
const SCALE = 10000n;
const MAX_INPUT = 1000000000000000000n;
const MODES = new Set(['intra-state', 'intra-ut', 'inter-state']);

function parse(value, decimals, name) {
  if (typeof value !== 'string' && typeof value !== 'number')
    throw new TypeError(name + ' must be a decimal string or number');
  if (typeof value === 'number' && (!Number.isFinite(value) || Math.abs(value) > Number.MAX_SAFE_INTEGER))
    throw new RangeError(name + ' is not a safe number; use a decimal string');
  const s = String(value);
  if (!/^\d+(\.\d+)?$/.test(s) || s.length > 30)
    throw new TypeError(name + ' must be a non-negative plain decimal');
  const [whole, fraction = ''] = s.split('.');
  if (fraction.length > decimals) throw new RangeError(name + ' allows at most ' + decimals + ' decimal places');
  const out = BigInt(whole) * (10n ** BigInt(decimals)) + BigInt(fraction.padEnd(decimals,'0') || '0');
  if (out > MAX_INPUT) throw new RangeError(name + ' exceeds supported limit');
  return out;
}
const rupees = (paise) => (paise / 100n).toString() + '.' + (paise % 100n).toString().padStart(2,'0');
const round = (n,d) => (n + d / 2n) / d;
const sumKeys = ['gross','discount','netEntered','taxable','cgst','sgst','utgst','igst','tax','total'];
const zero = () => Object.fromEntries(sumKeys.map(k=>[k,0n]));
const format = (v) => Object.fromEntries(sumKeys.map(k=>[k,rupees(v[k])]));
function add(a,b) { for(const k of sumKeys) a[k]+=b[k]; }
function requireMode(mode) {
  if (!MODES.has(mode)) throw new RangeError('mode must be intra-state, intra-ut, or inter-state');
}
function calculateRaw(line, mode) {
  if (!line || typeof line !== 'object' || Array.isArray(line)) throw new TypeError('line must be an object');
  const qty = parse(line.quantity,4,'quantity');
  if (qty === 0n) throw new RangeError('quantity must be positive');
  const price = parse(line.unitPrice,2,'unitPrice');
  const rate = parse(line.rate,4,'rate');
  if (rate > 100n*SCALE) throw new RangeError('rate must be between 0 and 100');
  const gross = round(qty * price,SCALE);
  if (line.priceIncludesTax !== undefined && typeof line.priceIncludesTax !== 'boolean')
    throw new TypeError('priceIncludesTax must be boolean');
  if (line.discount !== undefined && line.discountPercent !== undefined)
    throw new RangeError('choose fixed discount or percentage, not both');
  const pct = line.discountPercent === undefined ? 0n : parse(line.discountPercent,4,'discountPercent');
  if (pct > 100n*SCALE) throw new RangeError('discountPercent exceeds 100');
  const discount = line.discount === undefined ? round(gross*pct,100n*SCALE) : parse(line.discount,2,'discount');
  if (discount > gross) throw new RangeError('discount exceeds gross');
  const netEntered = gross-discount;
  const base = 100n*SCALE;
  const taxable = line.priceIncludesTax ? round(netEntered*base,base+rate) : netEntered;
  const tax = line.priceIncludesTax ? netEntered-taxable : round(taxable*rate,base);
  const cgst = mode === 'inter-state' ? 0n : round(tax,2n);
  const sgst = mode === 'intra-state' ? tax-cgst : 0n;
  const utgst = mode === 'intra-ut' ? tax-cgst : 0n;
  const igst = mode === 'inter-state' ? tax : 0n;
  return { gross,discount,netEntered,taxable,cgst,sgst,utgst,igst,tax,total:taxable+tax };
}
export function calculateLine(line, mode) {
  requireMode(mode);
  return format(calculateRaw(line,mode));
}
export function calculateInvoice(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError('invoice must be an object');
  const {mode,lines} = input;
  requireMode(mode);
  if (!Array.isArray(lines) || lines.length === 0 || lines.length > 100000)
    throw new RangeError('lines must contain 1 to 100000 items');
  const total = zero(), groups = new Map(), output = [];
  for (const [i,line] of lines.entries()) {
    try {
      const values = calculateRaw(line,mode);
      const key = parse(line.rate,4,'rate');
      const rate = (key/SCALE).toString()+'.'+(key%SCALE).toString().padStart(4,'0');
      if (line.id !== undefined && typeof line.id !== 'string') throw new TypeError('id must be a string');
      output.push({ id: line.id ?? String(i+1), rate, priceIncludesTax: line.priceIncludesTax ?? false, ...format(values) });
      add(total,values);
      if (!groups.has(rate)) groups.set(rate,zero());
      add(groups.get(rate),values);
    } catch (e) { throw new TypeError('line '+(i+1)+': '+e.message,{cause:e}); }
  }
  return { currency:'INR',mode,lines:output,byRate:[...groups].sort(([a],[b])=>Number(a)-Number(b)).map(([rate,values])=>({rate,...format(values)})),totals:format(total) };
}
