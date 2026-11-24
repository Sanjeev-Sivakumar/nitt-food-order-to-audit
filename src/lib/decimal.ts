import Decimal from 'decimal.js';

// Configure Decimal for financial precision
Decimal.set({ precision: 20, rounding: Decimal.ROUND_HALF_UP });

export function toDecimal(val: number | string | Decimal): Decimal {
  return new Decimal(val);
}

export function roundMoney(val: number | string | Decimal): number {
  return new Decimal(val).toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toNumber();
}

export function roundQty(val: number | string | Decimal, decimals = 3): number {
  return new Decimal(val).toDecimalPlaces(decimals, Decimal.ROUND_HALF_UP).toNumber();
}

/**
 * Calculates variance percentage between actual and standard
 * Formula: ((actual - standard) / standard) * 100
 */
export function calculateVariancePct(actual: number, standard: number): {
  variancePct: number;
  isFlagged: boolean;
} {
  if (standard === 0) return { variancePct: 0, isFlagged: false };
  
  const act = new Decimal(actual);
  const std = new Decimal(standard);
  const diff = act.minus(std);
  const pct = diff.dividedBy(std).times(100).toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toNumber();
  
  // Flagged if absolute variance exceeds 3.0%
  const isFlagged = Math.abs(pct) > 3.0;
  
  return {
    variancePct: pct,
    isFlagged
  };
}

/**
 * Calculates GST based on place of supply
 * Factory State: 33 (Tamil Nadu)
 */
export function calculateGST(
  taxableValue: number,
  customerStateCode: string,
  ratePct = 5.0
): {
  taxableValue: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalAmount: number;
  isInterState: boolean;
} {
  const taxable = new Decimal(taxableValue);
  const rate = new Decimal(ratePct).dividedBy(100);
  const FACTORY_STATE_CODE = '33'; // Tamil Nadu

  const isInterState = customerStateCode.trim() !== FACTORY_STATE_CODE;

  let cgst = new Decimal(0);
  let sgst = new Decimal(0);
  let igst = new Decimal(0);

  if (isInterState) {
    // IGST applies in full
    igst = taxable.times(rate).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
  } else {
    // CGST and SGST split 50-50
    const halfRate = rate.dividedBy(2);
    cgst = taxable.times(halfRate).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
    sgst = taxable.times(halfRate).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
  }

  const total = taxable.plus(cgst).plus(sgst).plus(igst);

  return {
    taxableValue: taxable.toNumber(),
    cgstAmount: cgst.toNumber(),
    sgstAmount: sgst.toNumber(),
    igstAmount: igst.toNumber(),
    totalAmount: total.toNumber(),
    isInterState
  };
}
