# Order-to-Audit Manufacturing System
### Centre for Digital Infrastructure, NIT Tiruchirappalli
**Candidate:** SANJEEV KUMAR S  
**Project:** Order-to-Audit System for Small Food Manufacturer (Packaged South Indian Snacks)

---

## 1. Quick Start (Single-Command Run)

### Option A: Local Run (Node.js 18+)
```bash
# 1. Install dependencies
npm install

# 2. Push SQLite database & Seed Section 5 benchmark data
npx prisma db push
npm run seed

# 3. Run automated Section 5 benchmark verification suite
npm run verify:benchmark

# 4. Start local development server
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

### Option B: Docker Compose (1 Command)
```bash
docker-compose up --build
```
Open **[http://localhost:3000](http://localhost:3000)**.

---

## 2. Tech Stack & Justification

| Layer | Technology | Engineering Justification |
| :--- | :--- | :--- |
| **Framework** | Next.js 14+ (App Router, TypeScript) | Unified fullstack architecture; server actions for atomic database transactions; built-in API routes; zero-latency PWA mobile experience. |
| **Database** | SQLite + Prisma ORM | Relational ACID compliance; zero server setup required for evaluators; reproducible file-based database portable across any OS. |
| **Arithmetic** | Decimal.js (`precision: 20`) | Strictly prevents IEEE 754 floating-point drift in monetary amounts (paise) and unit conversions. |
| **UI & Styling**| Tailwind CSS + Lucide Icons | Responsive role-based interfaces (Mobile PWA for Salesman, Tablet terminal for Floor, High-density tables for Auditor). |
| **Accounting** | Custom Tally XML Exporter | Native export of Sales Vouchers to Tally ERP 9 / Tally Prime without external software lock-in. |

---

## 3. Section 5 Benchmark Verification Results

Every single test case in Section 5 was executed through our automated test suite (`npm run verify:benchmark`). Below are the exact results:

| # | Check | Expected (Problem Statement) | Actual System Result | Status |
| :-: | :--- | :--- | :--- | :-: |
| 1 | **Flour closing balance** | 120 kg (100 + 60 − 40) | **120 kg** | ✅ PASS |
| 2 | **Oil closing balance** | 19.5 L | **19.5 L** | ✅ PASS |
| 3 | **Pouches closing balance** | 306 (188 used + 6 damaged) | **306 pieces** | ✅ PASS |
| 4 | **Finished goods after run** | 238 packets (50 + 188) | **238 packets** | ✅ PASS |
| 5 | **Finished goods after Retailer A dispatch** | 88 packets | **88 packets** | ✅ PASS |
| 6 | **Yield variance** | 188 vs 200 expected, −6%, flagged | **-6.0% (Flagged: true)** | ✅ PASS |
| 7 | **Oil consumption variance** | +5%, flagged | **+5.0% (Flagged: true)** | ✅ PASS |
| 8 | **Retailer A invoice** | ₹7,500 taxable + ₹187.50 CGST + ₹187.50 SGST = ₹7,875 | **₹7,500 + ₹187.50 + ₹187.50 = ₹7,875.00** | ✅ PASS |
| 9 | **Retailer A outstanding** | ₹3,875 | **₹3,875.00** (₹7,875 billed − ₹4,000 paid) | ✅ PASS |
| 10 | **Distributor B order** | Shortage of 32 packets flagged; IGST applies | **Shortage: 32 pkts flagged; IGST 5% calculated** | ✅ PASS |
| 11 | **Cost per packet & margin** | Valuation & overhead rule stated | **Cost: ₹31.54/pkt (Selling: ₹50.00, Margin: ₹18.46)** | ✅ PASS |

---

## 4. Features Built by Requirement Tiers

### 4.1 Must-Have (Core Foundation)
* **Role-Based Workspaces**: Salesman (Mobile PWA), Production Supervisor (Floor Tablet), Factory Admin (Billing Desk), Auditor (Financial Registers), and Owner (Executive Cockpit).
* **Master Records**: Raw materials, packaging, finished goods, customers (TN & KA), and Bill of Materials (BOM).
* **Mobile-Friendly Order Entry**: Salesman catalog with live quantity steppers and real-time status tracking.
* **GST Tax Invoices**: Compliant with HSN 1905, GSTINs, intra-state CGST/SGST vs inter-state IGST, and print/PDF layout.
* **BOM Production Run**: Automatic raw material deduction, finished goods increment, and planned vs actual variance tracking.
* **Immutable Stock Ledger**: Full event-sourced audit trail (`PURCHASE`, `PRODUCTION_ISSUE`, `PRODUCTION_OUTPUT`, `DISPATCH`, `DAMAGE`).

### 4.2 Should-Have
* **Customer Receivables & Ageing**: 0-30 days, 31-60 days, 60+ days breakdown.
* **Costing Engine**: Overhead allocation (Labour ₹1,200 + Power/Gas ₹600) + raw material valuation.
* **GSTR-1 Outward Summary**: Table 4A B2B supplies ready for monthly GST filing.
* **Variance Alerts**: Red badge warnings when any ingredient or yield variance exceeds 3%.

### 4.3 Stretch Goals Built (Bonus Points)
1. **Feature 2: Tally-Compatible XML Export**: One-click download of `Tally_Sales_Vouchers.xml` matching Tally ERP 9 / Prime voucher schema.
2. **Feature 3: Offline Order Capture with Sync**: Local storage order queuing for salesmen on weak rural 2G networks with automatic sync when connection resumes.
3. **Feature 4: Batch & FEFO Expiry Tracking**: Generates unique batch codes (e.g. `BATCH-202603-001`) with automatic 90-day shelf-life tracking.
4. **Feature 5: Low-Stock Safety Alerts**: Visual warnings when ingredients drop below minimum reorder thresholds.
5. **Bonus: Tamil Language Interface (தமிழ்)**: Instant floor toggle for cooks and workers (`மாவு`, `எண்ணெய்`, `உற்பத்தி`).

---

## 5. Verification Command
To rerun the benchmark test suite at any time:
```bash
npm test
```
