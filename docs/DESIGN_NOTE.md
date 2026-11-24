# System Design Note: Order-to-Audit Food Manufacturing System
**Centre for Digital Infrastructure (CDI), NIT Tiruchirappalli**  
*Author:* SANJEEV KUMAR S (Internship Shortlisting Submission)

---

## 1. Architectural Overview & Data Model

The system connects two fundamental industrial cycles around an immutable **Stock Movement Ledger**:
1. **The Production Loop**: Purchasing raw ingredients, staging standard Bill of Materials (BOM) recipes, measuring actual consumption vs standard yield, and recording packaging losses.
2. **The Sales Loop**: Offline-ready mobile order capture for field salesmen, stock reservation and shortage verification, statutory GST tax invoicing, physical dispatch decrement, and receivables management.

```mermaid
erDiagram
    Item ||--o{ BOMItem : "ingredient in"
    Item ||--o{ BillOfMaterials : "produced as"
    Item ||--o{ StockLedger : "tracked by"
    Item ||--o{ OrderItem : "ordered in"
    Item ||--o{ InvoiceItem : "billed in"
    
    BillOfMaterials ||--|{ BOMItem : "specifies"
    BillOfMaterials ||--o{ ProductionRun : "executed via"
    
    ProductionRun ||--|{ ProductionRunActual : "logs actuals"
    
    Customer ||--o{ Order : "places"
    Customer ||--o{ Invoice : "billed to"
    Customer ||--o{ Payment : "makes"
    
    Order ||--|{ OrderItem : "contains"
    Order ||--o| Invoice : "converted to"
    
    Invoice ||--|{ InvoiceItem : "contains"
    Invoice ||--o{ Payment : "settled by"
```

---

## 2. Inventory & Stock Ledger Design (Event-Sourced Traceability)

### 2.1 The Principle of Immutability
In conventional CRUD apps, item balances are updated with `UPDATE items SET stock = stock - qty`. In this system, **direct stock overwriting is prohibited**. 

Instead, every inventory event creates an append-only row in `StockLedger`:
$$\text{Closing Balance}_t = \text{Opening Balance}_0 + \sum_{i=1}^{t} \Delta Q_i$$

Each ledger entry contains:
* `timestamp`: Exact UTC time of the movement.
* `itemId`: Foreign key linking to the item.
* `movementType`: `OPENING_BALANCE`, `PURCHASE`, `PRODUCTION_ISSUE`, `PRODUCTION_OUTPUT`, `DISPATCH`, `DAMAGE`.
* `quantity`: Positive for inward stock, negative for outward stock.
* `balanceAfter`: The exact snapshot of stock immediately following the transaction.
* `referenceType` & `referenceId`: The exact source document (`PO-2026-001`, `RUN-0001`, `INV/2026-27/0001`).
* `batchNumber` & `expiryDate`: Supports **FEFO (First-Expiry-First-Out)** batch dispatch.

### 2.2 Reconciled Integrity
A dedicated `reconcileStock(itemId)` engine audits the item's cached stock against the sum of all historical ledger movements. This ensures 100% auditability for statutory auditors.

---

## 3. Bill of Materials (BOM) & Variance Engine

### 3.1 Standard Recipe vs Actual Execution
Each finished product links to a normalized `BillOfMaterials` record with a defined standard batch yield $Y_{\text{std}}$ (e.g. 200 packets for Murukku 200g) and ingredient quantities $Q_{\text{std}, j}$.

When a production run is executed:
* **Consumption Variance**:
  $$\text{Variance}_{\text{consumption}, j} = \left(\frac{Q_{\text{actual}, j} - Q_{\text{std}, j}}{Q_{\text{std}, j}}\right) \times 100\%$$
* **Yield Variance**:
  $$\text{Variance}_{\text{yield}} = \left(\frac{Y_{\text{actual}} - Y_{\text{std}}}{Y_{\text{std}}}\right) \times 100\%$$

### 3.2 The 3% Tolerance Threshold
The system enforces a configurable 3.0% tolerance band:
$$\text{Flagged} = |\text{Variance}| > 3.0\%$$
* If cooking oil consumption rises by $+5.0\%$ (10.5 L vs 10.0 L standard), it triggers an immediate amber/red alert.
* If actual output drops by $-6.0\%$ (188 packets vs 200 packets standard), it triggers a yield loss alert.

---

## 4. Valuation, Costing & Overhead Allocation

### 4.1 Raw Material Valuation
The system implements **FIFO (First-In, First-Out)** inventory valuation supported by weighted-average fallback:
1. Opening stock of 100 kg Flour was acquired at ₹42.00/kg.
2. A new purchase of 60 kg Flour was recorded at ₹45.00/kg.
3. Production issued 40 kg from opening inventory, costed at ₹42.00/kg (or ₹45.00 if latest purchase applies).

### 4.2 Unit Costing per Saleable Packet
Cost per packet is calculated at batch completion over the **actual saleable output** (188 packets), absorbing normal operational losses:
$$\text{Cost per Packet} = \frac{\text{Direct Material Cost} + \text{Packaging Cost} + \text{Direct Labour} + \text{Power \& Gas}}{Y_{\text{actual}}}$$

* In the benchmark scenario:
  * Raw Materials (Flour ₹1,800 + Oil ₹1,470 + Spice ₹240): ₹3,510.00
  * Packaging (194 pouches @ ₹2.50 + 9 cartons @ ₹15): ₹620.00
  * Direct Overheads (Labour ₹1,200 + Power/Gas ₹600): ₹1,800.00
  * Total Batch Cost: ₹5,930.00
  * **Cost per Packet**: $\frac{₹5,930.00}{188 \text{ packets}} = \mathbf{₹31.54}$ per packet.
  * **Gross Margin**: ₹50.00 (Selling Price) − ₹31.54 = **₹18.46 per packet (36.9% margin)**.

---

## 5. GST Architecture & Place of Supply Rules

The factory is based in **Tamil Nadu (State Code: 33)**:
* **Intra-state Supply (Customer in TN, State 33)**:
  $$\text{CGST} = \text{Taxable Value} \times 2.5\% \quad;\quad \text{SGST} = \text{Taxable Value} \times 2.5\%$$
* **Inter-state Supply (Customer in KA, State 29)**:
  $$\text{IGST} = \text{Taxable Value} \times 5.0\%$$

All currency calculations use `Decimal.js` fixed-point decimal arithmetic, preventing floating-point rounding errors on tax invoices and month-end GSTR-1 summaries.
