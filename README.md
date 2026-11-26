# Order-to-Audit Food Manufacturing System
### Centre for Digital Infrastructure, NIT Tiruchirappalli
**Project:** Order-to-Audit System for Small Food Manufacturer (Packaged South Indian Snacks)  
**Candidate:** SANJEEV KUMAR S  

---

## 1. Quick Start (Single-Command Run)

### Local Run (Node.js 18+ and MySQL 8.0)
```bash
# 1. Install dependencies
npm install

# 2. Push Prisma schema & Seed Section 5 benchmark data directly into MySQL
npx prisma db push
npx tsx prisma/seed.ts

# 3. Run automated Section 5 benchmark verification suite
npm test

# 4. Start production server
npm run build
npm run start
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 2. Role-Based Access Control (RBAC) & Test Credentials

The portal features an authentication screen with strict server-side RBAC enforcement.
- **Sign In:** Available for all 5 enterprise roles.
- **Sign Up (Strictly Restricted):** Self-service registration is strictly limited to **Field Sales Representatives (`SALESMAN`)** only. Administrative, supervisor, and auditor roles cannot self-register.

| Role | Email Address | Password | Permissions & Functional Scope |
| :--- | :--- | :--- | :--- |
| **Factory Owner** | `owner@factory.com` | `owner123` | Full unrestricted access across all desks, AI Copilot, benchmark triggers, and analytics |
| **Factory Admin** | `admin@factory.com` | `admin123` | Review orders, verify credit risk, stock check, raise GST invoices, log dispatch, record purchases |
| **Salesman (Field)** | `salesman.a@factory.com` | `sales123` | Mobile field portal, 6-product snack catalog, offline queue, submit orders without WhatsApp |
| **Production Supervisor**| `production@factory.com` | `prod123` | Kitchen floor tablet, BOM issue vs actual consumption logging, tolerance alerts (>3%), Tamil interface |
| **Auditor / CA** | `auditor@factory.com` | `audit123` | Read-only sales register, GSTR-1 outward supplies, immutable stock ledger, Tally XML export |

---

## 3. Section 5 Benchmark Verification Results

Every single test case in Section 5 of the problem statement is automated and verified through `npm test`.

| # | Check | Expected (Section 5) | Actual System Result | Status |
| :-: | :--- | :--- | :--- | :-: |
| 1 | **Flour closing balance** | 120 kg (100 + 60 − 40) | **120 kg** | **[PASS]** |
| 2 | **Oil closing balance** | 19.5 L | **19.5 L** | **[PASS]** |
| 3 | **Pouches closing balance** | 306 (188 used + 6 damaged) | **306 pieces** | **[PASS]** |
| 4 | **Finished goods after run** | 238 packets (50 + 188) | **238 packets** | **[PASS]** |
| 5 | **Finished goods after Retailer A dispatch** | 88 packets | **88 packets** | **[PASS]** |
| 6 | **Yield variance** | 188 vs 200 expected, −6%, flagged | **-6.0% (Flagged: true)** | **[PASS]** |
| 7 | **Oil consumption variance** | +5%, flagged | **+5.0% (Flagged: true)** | **[PASS]** |
| 8 | **Retailer A invoice** | ₹7,500 taxable + ₹187.50 CGST + ₹187.50 SGST = ₹7,875 | **₹7,500 + ₹187.50 + ₹187.50 = ₹7,875.00** | **[PASS]** |
| 9 | **Retailer A outstanding** | ₹3,875 | **₹3,875.00** (₹7,875 billed − ₹4,000 paid) | **[PASS]** |
| 10 | **Distributor B order** | Shortage of 32 packets flagged; IGST applies | **Shortage: 32 pkts flagged; IGST 5% calculated** | **[PASS]** |
| 11 | **Cost per packet & margin** | Valuation & overhead rule stated | **Cost: ₹31.54/pkt (Selling: ₹50.00, Margin: ₹18.46)** | **[PASS]** |

---

## 4. Features Built by Requirement Tiers

### 4.1 Must-Have (Core Foundation)
* **Role-Based Workspaces**: Salesman (Mobile PWA), Production Supervisor (Floor Tablet), Factory Admin (Billing Desk), Auditor (Financial Registers), and Owner (Executive Cockpit).
* **Master Records**: Raw materials, packaging, finished goods (6 snack catalog), customers (TN & KA), and Bill of Materials (BOM).
* **Mobile-Friendly Order Entry**: Salesman catalog with live quantity steppers and real-time status tracking.
* **GST Tax Invoices**: Compliant with HSN 1905, GSTINs, intra-state CGST/SGST vs inter-state IGST, and print/PDF layout.
* **BOM Production Run**: Automatic raw material deduction, finished goods increment, and planned vs actual variance tracking.
* **Immutable Stock Ledger**: Full event-sourced audit trail (`PURCHASE`, `PRODUCTION_ISSUE`, `PRODUCTION_OUTPUT`, `DISPATCH`, `DAMAGE`).

### 4.2 Should-Have
* **Customer Receivables & Ageing**: 0-30 days, 31-60 days, 60+ days breakdown.
* **Costing Engine**: Overhead allocation (Labour ₹1,200 + Power/Gas ₹600) + raw material valuation.
* **GSTR-1 Outward Summary**: Table 4A B2B supplies ready for monthly GST filing.
* **Variance Alerts**: Warnings when any ingredient or yield variance exceeds 3%.
* **Owner Dashboard**: High-level overview with 180° speedometer gauge, inflow bar charts, and calendar.

### 4.3 Stretch Goals Built (Bonus Points)
1. **Tally-Compatible XML Export**: One-click download of `Tally_Sales_Vouchers.xml` matching Tally ERP 9 / Prime voucher schema.
2. **Offline Order Capture with Sync**: Local storage order queuing for salesmen on weak rural 2G networks with automatic sync when connection resumes.
3. **Batch & FEFO Expiry Tracking**: Generates unique batch codes (e.g. `BATCH-202603-001`) with automatic 90-day shelf-life tracking.
4. **Low-Stock Safety Alerts**: Visual warnings when ingredients drop below minimum reorder thresholds.
5. **Tamil Language Interface (தமிழ்)**: Instant floor toggle for kitchen staff (`மாவு`, `எண்ணெய்`, `உற்பத்தி`).
6. **Gemini 2.0 AI Operations Assistant**: Natural language copilot trained on factory inventory, cost margins, and tax rules.
7. **5 Production Machine Learning Models**: Demand forecasting, credit risk scoring, stockout countdown, consumption anomaly detection, and margin sensitivity analysis.

---

## 5. Deliverables & Documentation
- **Source Code**: Full Next.js 14 TypeScript codebase with granular commit history.
- **Design Note**: See [DESIGN_NOTE.md](file:///d:/Projects/NITT/DESIGN_NOTE.md) for data model ER diagrams, stock computation formulas, and costing methodology.
- **Benchmark Command**: Run `npm test` at any time to verify all 11 benchmark criteria.
