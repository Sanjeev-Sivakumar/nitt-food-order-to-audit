export type UserRole = 'SALESMAN' | 'ADMIN' | 'PRODUCTION' | 'AUDITOR' | 'OWNER';

export type ItemType = 'RAW' | 'PACKAGING' | 'FINISHED';

export type MovementType =
  | 'OPENING_BALANCE'
  | 'PURCHASE'
  | 'PRODUCTION_ISSUE'
  | 'PRODUCTION_OUTPUT'
  | 'DISPATCH'
  | 'DAMAGE'
  | 'ADJUSTMENT';

export type OrderStatus = 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'INVOICED' | 'DISPATCHED';

export type InvoiceStatus = 'ISSUED' | 'PAID' | 'PARTIALLY_PAID' | 'CANCELLED';

export interface BenchmarkExpectedResult {
  flourClosingBalance: number;       // 120 kg
  oilClosingBalance: number;         // 19.5 L
  pouchesClosingBalance: number;     // 306 pcs
  finishedMurukkuAfterRun: number;   // 238 pkts
  finishedMurukkuAfterDispatch: number; // 88 pkts
  yieldVariancePct: number;          // -6.0% (Flagged)
  oilVariancePct: number;            // +5.0% (Flagged)
  retailerAInvoiceTotal: number;     // ₹7,875.00
  retailerAOutstanding: number;      // ₹3,875.00
  distributorBShortage: number;      // 32 pkts
}
