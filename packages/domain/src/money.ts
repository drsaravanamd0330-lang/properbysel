/** Money is stored as integer paise. */
export function rupeesToPaise(rupees: number): bigint {
  if (!Number.isFinite(rupees) || rupees < 0) throw new RangeError("Invalid rupee amount");
  return BigInt(Math.round(rupees * 100));
}

export function paiseToRupees(paise: bigint | number | string): number {
  return Number(BigInt(paise)) / 100;
}

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

/** ₹1,25,00,000 style grouping. */
export function formatINR(paise: bigint | number | string): string {
  return inr.format(paiseToRupees(paise));
}

/** Short form: ₹1.25 Cr, ₹45 L, ₹25,000. */
export function formatINRShort(paise: bigint | number | string): string {
  const r = paiseToRupees(paise);
  const trim = (n: number) => (Math.round(n * 100) / 100).toString();
  if (r >= 1_00_00_000) return `₹${trim(r / 1_00_00_000)} Cr`;
  if (r >= 1_00_000) return `₹${trim(r / 1_00_000)} L`;
  return inr.format(r);
}

/** Reducing-balance loan EMI: P·r·(1+r)^n / ((1+r)^n − 1), r = monthly rate. Amounts in rupees; an estimate only. */
export function emiBreakdown(principal: number, annualRatePct: number, years: number): { emi: number; total: number; interest: number } {
  const n = Math.round(years * 12), r = annualRatePct / 12 / 100;
  if (!(principal > 0) || !(n > 0) || annualRatePct < 0) return { emi: 0, total: 0, interest: 0 };
  const emi = r === 0 ? principal / n : (principal * r * (1 + r) ** n) / ((1 + r) ** n - 1);
  return { emi, total: emi * n, interest: emi * n - principal };
}
