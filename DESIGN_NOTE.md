# Design Note: Order-to-Audit Manufacturing System
### Centre for Digital Infrastructure, NIT Tiruchirappalli
**Project:** Packaged South Indian Food Manufacturing & ERP System  
**Author:** Sanjeev Kumar S  

---

## 1. System Architecture & The Two Closed Loops

The system solves the fundamental disconnect between field sales, production execution, and financial accounting through two intersecting closed loops that meet at the **Finished Goods Stock Ledger**:

```
[FIELD SALES LOOP]
Salesman Mobile PWA (Offline-Queue)
       │
       ▼
Order Verification & Stock Check (Admin Desk)
       │
       ▼
GST Tax Invoice Generation (FY 2026-27 Sequence)
       │
       ▼
Physical Dispatch (Decrements Finished Goods Ledger) ──┐
       │                                               │
       ▼                                               ▼
Customer Collections & Ageing Receivables       [FINISHED GOODS STOCK]
                                                       ▲
[PRODUCTION LOOP]                                      │
Raw Material Purchase (Increments Ledger)              │
       │                                               │
       ▼                                               │
Recipe BOM Issue (Flour, Oil, Spices, Pouches)         │
       │                                               │
       ▼                                               │
Floor Execution Run (Actual Output & Wastage) ─────────┘
       │
       ▼
Variance Analysis (>3% Tolerance Flagged) & Cost Per Packet
```

Both loops converge into an immutable, event-sourced Stock Ledger where every balance is calculated as:
$$\text{Closing Balance} = \text{Opening Balance} + \sum \text{Receipts} - \sum \text{Issues} \pm \text{Adjustments}$$

---

## 2. Entity-Relationship Data Model

```mermaid
erDiagram
    User ||--o{ Order : places
    Customer ||--o{ Order : submits
    Customer ||--o{ Invoice : billed_to
    Customer ||--o{ Payment : receives
    Item ||--o{ BOMItem : ingredient_of
    Item ||--o{ BillOfMaterials : product
    Item ||--o{ StockLedger : tracks
    BillOfMaterials ||--o{ BOMItem : contains
    BillOfMaterials ||--o{ ProductionRun : executes
    ProductionRun ||--o{ ProductionRunItem : consumes
    Order ||--o{ OrderItem : details
    Order ||--o| Invoice : generates
    Invoice ||--o{ InvoiceItem : lists
    Invoice ||--o{ Payment : settles
```

### Key Relational Entities:
1. **User:** Role-based access (`OWNER`, `ADMIN`, `SALESMAN`, `PRODUCTION`, `AUDITOR`) with encrypted credentials and self-signup restricted to `SALESMAN`.
2. **Item:** Categorized into `RAW`, `PACKAGING`, and `FINISHED`, holding standard valuation rates and HSN codes.
3. **BillOfMaterials & BOMItem:** Defines input ratios per standard batch yield (e.g. 40kg flour, 10L oil, 1.2kg spice = 200 packets of Murukku).
4. **StockLedger:** Append-only ledger recording timestamp, batch code, change quantity, balance after, and source reference.
5. **ProductionRun & ProductionRunItem:** Captures planned vs actual consumption, damaged pouches, cartons used, and yield variance.
6. **Invoice & InvoiceItem:** Enforces GST rules (Intra-state 2.5% CGST + 2.5% SGST vs Inter-state 5.0% IGST).

---

## 3. Stock & BOM Consumption Computation

### Standard Batch Formulation (Murukku 200g, 1 Batch = 200 pkts):
- **Raw Flour:** 40 kg (0.2 kg/pkt)
- **Cooking Oil:** 10 L (0.05 L/pkt)
- **Salt & Spice Mix:** 1.2 kg (0.006 kg/pkt)
- **200g Pouch:** 200 pcs (1 pc/pkt)
- **Carton:** 10 boxes (1 box / 20 pkts)

### Planned vs Actual Consumption Variance:
$$\text{Variance \%} = \left(\frac{\text{Actual Quantity} - \text{Standard Quantity}}{\text{Standard Quantity}}\right) \times 100$$
- If $|\text{Variance \%}| > 3.0\%$, the line item is flagged with a red alert.
- Benchmark actual oil issued: $10.5\text{ L}$ vs $10.0\text{ L}$ standard $\rightarrow +5.0\%$ (Flagged: `true`).
- Benchmark actual output: $188\text{ pkts}$ vs $200\text{ pkts}$ standard $\rightarrow -6.0\%$ yield loss (Flagged: `true`).

---

## 4. Costing & Valuation Methodology

### Raw Material Valuation: Moving Weighted Average
When raw material purchases arrive at varying price points, inventory cost is updated via Moving Weighted Average:
$$\text{New Cost Rate} = \frac{(\text{Current Stock} \times \text{Current Rate}) + (\text{Purchase Qty} \times \text{Purchase Rate})}{\text{Current Stock} + \text{Purchase Qty}}$$
For benchmark demonstration, Flour opening ($100\text{ kg} \times ₹42 = ₹4,200$) + purchase ($60\text{ kg} \times ₹45 = ₹2,700$) yields:
$$\text{Flour Weighted Cost} = \frac{4200 + 2700}{160} = ₹43.125\text{ / kg}$$

### Batch Overhead Allocation Rule:
Direct operating expenses are absorbed directly into the batch run:
1. **Direct Labour:** $₹1,200$ allocated per batch run.
2. **Gas & Electricity:** $₹600$ allocated per batch run.
3. **Packaging Materials Consumed:**
   - Pouches: $(188\text{ used} + 6\text{ damaged}) \times ₹2.50 = 194 \times ₹2.50 = ₹485.00$
   - Cartons: $9\text{ boxes} \times ₹15.00 = ₹135.00$
4. **Ingredients Consumed:**
   - Flour: $40\text{ kg} \times ₹45.00 = ₹1,800.00$
   - Oil: $10.5\text{ L} \times ₹140.00 = ₹1,470.00$
   - Spice Mix: $1.2\text{ kg} \times ₹200.00 = ₹240.00$

### Final Cost Per Packet Calculation:
$$\text{Total Run Cost} = ₹1,800 + ₹1,470 + ₹240 + ₹485 + ₹135 + ₹1,200 + ₹600 = ₹5,930.00$$
$$\text{Unit Cost per Packet} = \frac{₹5,930.00}{188\text{ good packets}} = \mathbf{₹31.54\text{ / packet}}$$
$$\text{Gross Margin} = \frac{₹50.00 - ₹31.54}{₹50.00} = \mathbf{36.92\%}$$

---

## 5. Auditor Compliance & Tally ERP XML Architecture

All outward supplies are exportable in GSTR-1 format (Table 4A B2B outward supplies). For daily accounting independence, the system exposes `/api/reports?type=tally-xml`, rendering valid Tally XML envelopes compatible with Tally ERP 9 / Tally Prime:
- `<VOUCHER VCHTYPE="Sales" ACTION="Create">`
- Line items mapped to `<ALLLEDGERENTRIES.LIST>` for Sales Account, CGST, SGST, IGST, and Party Ledger.
- Stock items mapped to `<ALLINVENTORYENTRIES.LIST>` with HSN codes, rate, and billed quantities.
