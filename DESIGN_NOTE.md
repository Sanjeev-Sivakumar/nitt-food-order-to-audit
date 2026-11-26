# Design Note: Order-to-Audit Food Manufacturing System
### Centre for Digital Infrastructure, NIT Tiruchirappalli
**Project:** Packaged South Indian Food Manufacturing & ERP System  
**Author:** Sanjeev Kumar S | **Stack:** Next.js 14, TypeScript, Prisma ORM, MySQL 8.0

---

## 1. System Architecture: The Two Intersecting Closed Loops

The fundamental challenge in a small food factory is unifying field sales, kitchen production, and financial accounting. Our system resolves this with two closed transaction loops intersecting at the **Finished Goods Stock Ledger**:

```mermaid
flowchart TD
    subgraph SALES_LOOP["1. Field Sales Loop (Demand & Outflow)"]
        S1["Salesman Mobile PWA (Auto GPS Check-in)"] --> S2["Order Capture (Retailer / Distributor)"]
        S2 --> S3["Admin Verification & Stock Coverage Check"]
        S3 --> S4["GST Tax Invoice Raised (INV/2026-27)"]
        S4 --> S5["NIC Government e-Invoice & e-Way Bill"]
        S5 --> S6["Physical Dispatch"]
        S6 --> S7["Customer Collections & Ageing Receivables"]
    end

    subgraph PRODUCTION_LOOP["2. Production Loop (Supply & Inflow)"]
        P1["Raw Material Purchase (Moving Weighted Avg)"] --> P2["Raw Stock Ledger Increment"]
        P2 --> P3["Recipe BOM Issue (Flour, Oil, Spices, Pouches)"]
        P3 --> P4["Production Run Execution (Actual Output & Wastage)"]
        P4 --> P5["Variance Analysis (>3% Alert) & Batch Costing"]
    end

    subgraph INVENTORY["Finished Goods Stock Ledger (Convergence Point)"]
        FG["Finished Goods Inventory Balance\nMurukku 200g, Madras Mixture, etc."]
    end

    subgraph AUDIT_REPORTS["Monthly Auditor & Statutory Reports"]
        R1["Sales Register (CSV/Excel)"]
        R2["GSTR-1 Outward Supplies Summary"]
        R3["Immutable Stock Ledger Audit Trail"]
        R4["Production Variance & Unit Cost Reports"]
        R5["Tally ERP Compatible XML Vouchers"]
    end

    S6 -- "Decrements Finished Stock (-)" --> FG
    P4 -- "Increments Finished Stock (+)" --> FG

    S7 --> AUDIT_REPORTS
    P5 --> AUDIT_REPORTS
    FG --> AUDIT_REPORTS
```

Every inventory balance in the system is derived or reconciled from an immutable ledger:
$$\text{Closing Balance} = \text{Opening Balance} + \sum \text{Receipts} - \sum \text{Issues} \pm \text{Adjustments}$$

---

## 2. Entity-Relationship Data Model (ER Diagram)

The schema enforces strict referential integrity, decimal precision for currency and quantities, and source-document audit traceability:

```mermaid
erDiagram
    USER ||--o{ ORDER : "places"
    USER ||--o{ VISIT_LOG : "records"
    CUSTOMER ||--o{ ORDER : "submits"
    CUSTOMER ||--o{ INVOICE : "billed_to"
    CUSTOMER ||--o{ PAYMENT : "settles"
    ITEM ||--o{ BOM_ITEM : "ingredient_of"
    ITEM ||--o{ BILL_OF_MATERIALS : "produces"
    ITEM ||--o{ STOCK_LEDGER : "audits"
    BILL_OF_MATERIALS ||--o{ BOM_ITEM : "specifies"
    BILL_OF_MATERIALS ||--o{ PRODUCTION_RUN : "executes"
    PRODUCTION_RUN ||--o{ PRODUCTION_RUN_ITEM : "consumes"
    ORDER ||--o{ ORDER_ITEM : "details"
    ORDER ||--o| INVOICE : "generates"
    INVOICE ||--o{ INVOICE_ITEM : "charges"
    INVOICE ||--o{ PAYMENT : "collects"

    USER {
        string id PK
        string email
        string role "OWNER | ADMIN | SALESMAN | PRODUCTION | AUDITOR"
        string name
    }
    CUSTOMER {
        string id PK
        string code "CUST-RET-A | CUST-DIST-B"
        string name
        string stateCode "33-TN | 29-KA"
        string gstin
        float outstandingBalance
    }
    ITEM {
        string id PK
        string code "RAW-FLOUR | FG-MURUKKU"
        string type "RAW | PACKAGING | FINISHED"
        float currentStock
        float unitCost
        float reorderLevel
    }
    BILL_OF_MATERIALS {
        string id PK
        string name "BOM-MURUKKU-200G"
        float batchOutputQty "200 pkts"
    }
    STOCK_LEDGER {
        string id PK
        string itemId FK
        string movementType "PURCHASE | ISSUE | OUTPUT | DISPATCH"
        float changeQty
        float balanceAfter
        string sourceDocRef "PO-001 | INV-001 | RUN-001"
    }
    INVOICE {
        string id PK
        string invoiceNumber "INV/2026-27/0001"
        float taxableValue
        float cgstAmount
        float sgstAmount
        float igstAmount
        float totalAmount
        string irnNumber "64-char NIC Hash"
        string ewayBillNo "12-digit number"
    }
```

---

## 3. Stock Movement & BOM Consumption Computation

```mermaid
flowchart LR
    A["Raw Stock (Flour: 160kg, Oil: 30L)"] -->|"Issued: 40kg Flour, 10.5L Oil"| B("Production Floor Run")
    B -->|"Actual: 188 pkts, 6 damaged, 9 cartons"| C["Finished Stock (+188 pkts)"]
    B -->|"Variance: Oil +5%, Yield -6%"| D["Variance Flag (>3% Alert)"]
    C -->|"Dispatch: Retailer A (-150 pkts)"| E["Closing Stock (88 pkts)"]
```

### Standard Batch Formulation (Murukku 200g, 1 Batch = 200 Packets):
- **Raw Rice Flour:** 40 kg ($0.20\text{ kg/pkt}$)
- **Cooking Oil:** 10 L ($0.05\text{ L/pkt}$)
- **Salt & Spice Mix:** 1.2 kg ($0.006\text{ kg/pkt}$)
- **200g Printed Pouch:** 200 pcs ($1\text{ pc/pkt}$)
- **Corrugated Carton:** 10 boxes ($1\text{ box / 20 pkts}$)

### Planned vs Actual Consumption & Yield Variance Formula:
$$\text{Variance \%} = \left(\frac{\text{Actual Quantity} - \text{Standard Quantity}}{\text{Standard Quantity}}\right) \times 100$$
- If $|\text{Variance \%}| > 3.0\%$, the line item is flagged with an immediate warning.
- **Oil Consumption Variance:** $\frac{10.5 - 10.0}{10.0} \times 100 = \mathbf{+5.0\%}$ (Flagged: `true`, exceeded 3% limit).
- **Batch Yield Variance:** $\frac{188 - 200}{200} \times 100 = \mathbf{-6.0\%}$ (Flagged: `true`, production loss).

---

## 4. Costing & Valuation Methodology

### Raw Material Valuation: Moving Weighted Average (MWA)
When raw materials are purchased at fluctuating prices, unit inventory rate updates dynamically:
$$\text{New Cost Rate} = \frac{(\text{Opening Stock} \times \text{Opening Rate}) + (\text{Purchase Qty} \times \text{Purchase Rate})}{\text{Opening Stock} + \text{Purchase Qty}}$$
For Benchmark Step 1: Opening Flour ($100\text{ kg} \times ₹42.00 = ₹4,200$) + Purchase ($60\text{ kg} \times ₹45.00 = ₹2,700$):
$$\text{Flour Weighted Cost Rate} = \frac{₹4,200 + ₹2,700}{160\text{ kg}} = \mathbf{₹43.125\text{ / kg}}$$

### Direct Overheads Allocation & Unit Cost Per Packet:
Operating overheads are absorbed directly into the finished batch:
1. **Raw Ingredients Consumed:** Flour ($40\text{ kg} \times ₹45 = ₹1,800$) + Oil ($10.5\text{ L} \times ₹140 = ₹1,470$) + Spices ($1.2\text{ kg} \times ₹200 = ₹240$) = $₹3,510.00$
2. **Packaging Consumed:** Pouches ($(188 + 6) \times ₹2.50 = ₹485.00$) + Cartons ($9 \times ₹15.00 = ₹135.00$) = $₹620.00$
3. **Direct Overheads Allocated:** Direct Labour = $₹1,200.00$ | Gas & Electricity = $₹600.00$
$$\text{Total Production Run Cost} = ₹3,510 + ₹620 + ₹1,200 + ₹600 = \mathbf{₹5,930.00}$$
$$\text{Cost Per Packet} = \frac{₹5,930.00}{188\text{ good packets}} = \mathbf{₹31.54\text{ / packet}}$$
$$\text{Gross Margin} = \frac{₹50.00 - ₹31.54}{₹50.00} = \mathbf{36.92\%}\quad (\text{₹18.46 per packet profit})$$

---

## 5. Statutory Tax & Accounting Integration

1. **GST Classification:** Intra-state sales (Tamil Nadu) split evenly into 2.5% CGST + 2.5% SGST. Inter-state sales (Karnataka) incur 5.0% IGST.
2. **Government e-Invoice (NIC Mock):** Computes 64-character SHA-256 IRN hash, 12-digit e-Way Bill, and transporter vehicle assignment for consignments exceeding statutory thresholds.
3. **Tally ERP XML Architecture:** Generates standard `<ENVELOPE>` XML vouchers mapped to `<ALLLEDGERENTRIES.LIST>` and `<ALLINVENTORYENTRIES.LIST>` for zero-dependency monthly import into Tally Prime / ERP 9.
