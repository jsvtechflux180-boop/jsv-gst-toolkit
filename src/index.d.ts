export type Decimal = string | number;
export type TaxMode = 'intra-state' | 'intra-ut' | 'inter-state';
export interface InvoiceLine {
  id?: string; quantity: Decimal; unitPrice: Decimal; rate: Decimal;
  priceIncludesTax?: boolean; discount?: Decimal; discountPercent?: Decimal;
}
export interface Amounts {
  gross: string; discount: string; netEntered: string; taxable: string;
  cgst: string; sgst: string; utgst: string; igst: string; tax: string; total: string;
}
export interface InvoiceResult {
  currency: 'INR'; mode: TaxMode;
  lines: (Amounts & { id: string; rate: string; priceIncludesTax: boolean })[];
  byRate: (Amounts & { rate: string })[];
  totals: Amounts;
}
export function calculateLine(line: InvoiceLine, mode: TaxMode): Amounts;
export function calculateInvoice(input: {mode: TaxMode; lines: InvoiceLine[]}): InvoiceResult;
