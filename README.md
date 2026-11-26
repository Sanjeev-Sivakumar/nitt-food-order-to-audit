# Order-to-Audit Food Manufacturing System
### Centre for Digital Infrastructure, NIT Tiruchirappalli
**Project:** Order-to-Audit System for Small Food Manufacturer (Packaged South Indian Snacks)  
**Candidate:** SANJEEV KUMAR S | **Repository:** Public Git Submission

---

## 1. Technical Stack Justification (Section 7)

**Stack Chosen:** Next.js 14 (App Router), TypeScript, Prisma ORM, and MySQL 8.0.

**Why this stack:**
> Next.js 14 provides a unified full-stack architecture that serves both the lightweight, responsive mobile PWA for field salesmen and the high-density desktop billing desk from a single codebase without code duplication. TypeScript guarantees compile-time type safety across all financial and inventory calculations, preventing floating-point rounding errors in currency and stock ledger balances. MySQL 8.0 paired with Prisma ORM enforces relational ACID transactions and strict referential integrity, ensuring an immutable, traceable audit trail connecting purchases, production recipe issues, and GST tax invoices.

---

## 2. Quick Start & Run Commands (Section 8)

### Local Run (Node.js 18+ and MySQL 8.0)
```bash
# 1. Install dependencies
npm install

# 2. Push database schema to MySQL (nitt_food_db)
npx prisma db push

# 3. Seed Section 5 master data and opening inventory
npx tsx prisma/seed.ts

# 4. Execute the automated Section 5 benchmark test suite (11/11 checks)
npm test

# 5. Build and launch the production application
npm run build
npm run start
```
The application will be live at **`http://localhost:3000`**.

---

## 3. Reviewer Access & Role-Based Credentials (RBAC)

The application features strict server-side Role-Based Access Control (RBAC).

> **Reviewer 1-Click Instant Login:** Evaluators do not need to memorize or type credentials. The login screen features a top **"Reviewer 1-Click Instant Login"** bar and **"Instant Login →"** buttons on every role preset card. Clicking any of these buttons logs you in immediately.

| Role | Email Address | Password | Workspace & Device | Key Permissions |
| :--- | :--- | :--- | :--- | :--- |
| **Factory Owner** | `owner@factory.com` | `owner123` | Any Device | Full unrestricted access, executive analytics cockpit, AI assistant, benchmark triggers |
| **Factory Admin** | `admin@factory.com` | `admin123` | Desktop | Order verification, stock coverage checks, GST invoicing, physical dispatch, purchases, collections |
| **Salesman (Field)** | `salesman.a@factory.com` | `sales123` | Mobile Phone (PWA) | Auto-GPS check-in, 6-snack catalog, offline queue with auto-sync, customer-wise orders |
| **Production Supervisor** | `production@factory.com` | `prod123` | Floor Tablet | Order-driven production planning, recipe BOM issue vs actual output, >3% variance alerts, Tamil UI |
| **Auditor / Accountant** | `auditor@factory.com` | `audit123` | Desktop (Read-Only) | Sales register, GSTR-1 outward supplies, immutable stock ledger, receivables ageing, Tally XML |

*Note on Registration:* Public self-service Sign Up is **strictly restricted to Field Sales Representatives (`SALESMAN`)** only. Administrative, supervisor, and auditor accounts cannot self-register, enforcing factory security.

---

## 4. Section 5 Benchmark Verification Results

Every single test case from Section 5 of the problem statement is automated and verified through `npm test`.

| # | Benchmark Check | Expected (Section 5) | Actual System Result | Status |
| :-: | :--- | :--- | :--- | :-: |
| 1 | **Flour closing balance** | 120 kg (100 opening + 60 purchase − 40 issued) | **120.00 kg** | **[PASS]** |
| 2 | **Oil closing balance** | 19.5 L (30 opening − 10.5 issued) | **19.50 L** | **[PASS]** |
| 3 | **Pouches closing balance** | 306 pcs (500 opening − 188 used − 6 damaged) | **306 pieces** | **[PASS]** |
| 4 | **Finished goods after run** | 238 pkts (50 opening + 188 output) | **238 packets** | **[PASS]** |
| 5 | **Finished goods after Retailer A dispatch** | 88 pkts (238 stock − 150 dispatched) | **88 packets** | **[PASS]** |
| 6 | **Yield variance** | 188 vs 200 expected, −6%, flagged | **-6.0% (Flagged: true)** | **[PASS]** |
| 7 | **Oil consumption variance** | 10.5 vs 10.0 standard, +5%, flagged | **+5.0% (Flagged: true)** | **[PASS]** |
| 8 | **Retailer A invoice** | ₹7,500 taxable + ₹187.50 CGST + ₹187.50 SGST = ₹7,875 | **₹7,500 + ₹187.50 + ₹187.50 = ₹7,875.00** | **[PASS]** |
| 9 | **Retailer A outstanding** | ₹3,875 (₹7,875 billed − ₹4,000 paid) | **₹3,875.00** | **[PASS]** |
| 10 | **Distributor B order** | Shortage of 32 packets flagged; IGST applies | **Shortage: 32 pkts flagged; IGST 5% calculated** | **[PASS]** |
| 11 | **Cost per packet & margin** | Moving weighted avg & overhead allocation rule | **Cost: ₹31.54/pkt (Selling: ₹50.00, Margin: ₹18.46)** | **[PASS]** |

All 11 benchmark criteria pass with 100% mathematical precision. Physical warehouse stock reconciles with the event-sourced stock ledger for 100% of SKUs.

---

## 5. Feature Tiers Built (Section 6)

### 5.1 Must-Have (Core Foundation)
- **Role-Based Workspaces**: Salesman (Mobile PWA), Production Supervisor (Floor Tablet), Factory Admin (Billing Desk), Auditor (Financial Registers), and Owner (Executive Cockpit).
- **Master Records**: Raw materials, packaging materials, finished goods (6 packaged snack SKUs), customers (Tamil Nadu & Karnataka), and Bill of Materials (BOM).
- **Mobile-Friendly Field Order Entry**: Catalog with live quantity steppers, taxable subtotal calculations, and real-time lifecycle tracking.
- **GST Tax Invoices**: Compliant with HSN 1905, customer GSTINs, intra-state CGST/SGST vs inter-state IGST, and printable PDF layout with WhatsApp share link.
- **BOM Production Run**: Automatic deduction of raw ingredients and packaging, increment of finished goods, and planned vs actual variance tracking.
- **Immutable Stock Ledger**: Every inventory balance is derived from append-only movement logs (`PURCHASE`, `PRODUCTION_ISSUE`, `PRODUCTION_OUTPUT`, `DISPATCH`, `DAMAGE`).
- **Exportable Reports**: Sales register and stock reports exportable to Excel/CSV.

### 5.2 Should-Have
- **Customer Receivables & Ageing**: 0-30 days, 31-60 days, 60+ days ageing buckets with payment recording.
- **Batch Costing Engine**: Moving weighted average raw material valuation + direct overhead allocation (Labour ₹1,200 + Power/Gas ₹600 per run).
- **GSTR-1 Outward Summary**: Formatted to map directly to GST portal Table 4A (B2B outward supplies).
- **Production Variance Alerts**: Visual warnings when ingredient consumption or batch yield exceeds 3% tolerance.
- **Owner Dashboard**: Executive cockpit with 180° speedometer revenue gauge, channel progress bars, and recent invoice feeds.

### 5.3 Stretch Goals Built (100% Implemented)
1. **Automated GPS Visit Check-in**: Browser geolocation activates automatically on salesman visit, capturing coordinates and logging visit audit trails directly to MySQL.
2. **Order-Driven Production Planning Engine**: Analyzes unfulfilled pending orders against warehouse inventory, recommending: *"To fulfil today's orders, make 2 batches"* with a single-click "Auto-Load Recipe" button.
3. **Government e-Invoice & e-Way Bill NIC Mock**: Generates a 64-character SHA-256 IRN hash, 12-digit e-Way Bill, and transporter vehicle assignment with simulated 2D QR code.
4. **Safety Stock Reorder Alerts**: Visual warnings when raw materials fall below minimum reorder thresholds (e.g. Cooking Oil < 20 L) with quick reorder actions.
5. **Tamil Language Interface (தமிழ்)**: Instant floor toggle for kitchen staff (`மாவு`, `எண்ணெய்`, `உற்பத்தி`).
6. **Tally ERP Compatible XML Export**: One-click export of complete voucher XML files (`<ENVELOPE>`, `<TALLYMESSAGE>`, `<VOUCHER>`) ready for Tally Prime / ERP 9 import.
7. **Offline Order Capture with Sync**: Local storage order queuing for salesmen on weak rural 2G networks with automatic sync when connection resumes.
8. **Batch & FEFO Expiry Tracking**: Generates unique batch codes (e.g. `BATCH-202603-001`) with automatic 90-day shelf-life tracking.
9. **Gemini 2.0 AI Operations Assistant**: Natural language operations copilot trained on factory inventory, cost margins, and tax rules.
10. **5 Production Machine Learning Models**: Demand forecasting, credit risk scoring, stockout countdown, consumption anomaly detection, and margin sensitivity analysis.

---

## 6. Assumptions & Known Gaps (Section 8)

### Assumptions
1. **Financial Year Numbering:** Invoice numbers follow standard Indian financial year sequence (`INV/2026-27/0001`).
2. **Batch Shelf Life:** Packaged South Indian snacks are assumed to have a standard 90-day expiry from the production run date under FEFO dispatch rules.
3. **Place of Supply:** Factory location is Plot 42, SIDCO Industrial Estate, Tiruchirappalli, Tamil Nadu (State Code 33). Sales to Tamil Nadu customers incur 2.5% CGST + 2.5% SGST; sales to Karnataka (State Code 29) incur 5.0% IGST.
4. **Moving Weighted Average Valuation:** Raw material costs update dynamically upon every recorded purchase:
   $$\text{Rate}_{\text{new}} = \frac{(\text{Stock}_{\text{curr}} \times \text{Rate}_{\text{curr}}) + (\text{Qty}_{\text{pur}} \times \text{Rate}_{\text{pur}})}{\text{Stock}_{\text{curr}} + \text{Qty}_{\text{pur}}}$$

### Known Gaps & Future Enhancements
1. **SMS Gateway:** Order confirmations are currently shared via WhatsApp Web links and printable PDFs; direct SMS gateway integration (e.g. Twilio/DLT) can be added for feature phones.
2. **Multi-Location Warehouses:** The prototype models one central factory warehouse; multi-depot stock transfers can be added as an extension.

---

## 7. Deliverables Summary (Section 8)

1. **Source Code:** Complete Next.js 14 TypeScript codebase with granular commit history.
2. **README.md:** This document covering setup, stack justification, benchmark results, and feature tiers.
3. **Design Note:** See [DESIGN_NOTE.md](file:///d:/Projects/NITT/DESIGN_NOTE.md) for Mermaid architectural flowcharts, detailed ER diagram, stock derivation formulas, and costing methodology.
4. **Demo Video (1080p with Ryan Voice & Subtitles):**
   - **Local File:** [Order_to_Audit_NITT_Full_Demo.mp4](file:///d:/Projects/NITT/Order_to_Audit_NITT_Full_Demo.mp4) (7m 07s, 36.9 MB)
   - **Google Drive Video Link:** `[Upload Order_to_Audit_NITT_Full_Demo.mp4 to Google Drive / YouTube Unlisted and insert link here]`
5. **Live Run Command:** Run `npm run build && npm run start` to test all 5 roles locally.
