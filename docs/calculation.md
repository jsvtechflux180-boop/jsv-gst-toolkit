# Calculation policy

Amounts are stored internally as BigInt paise, with percentages and quantity represented to four fractional digits.

1. Extended entered gross = quantity × unit price, rounded half up to a paise.
2. Subtract fixed or percentage discount (percentage discount rounded half up).
3. For exclusive prices, the result is taxable value; GST is taxable × rate / 100, rounded half up.
4. For inclusive prices, taxable = entered net × 100 / (100 + rate), rounded half up; GST is calculated as the exact residual.
5. In intra-state or intra-UT mode, rounded total tax is split; the first component receives an odd paise. Inter-state mode allocates all tax to IGST.
6. Sum the calculated lines and group lines by rate. No additional invoice-level rounding is performed.

This is one explicit deterministic application rounding policy. It does not claim to satisfy every statutory rounding or accounting requirement. Discount is assumed to be already eligible for deduction from the entered price basis. The toolkit does not determine eligibility.

CBIC background reference on the distinction between intra-State and inter-State supplies:
https://cbic-gst.gov.in/pdf/new-faq-on-gst-second-edition.pdf

Refer to applicable current legislation and official rate notifications for actual transactions; the reference is background, not a complete or current rate guide.
