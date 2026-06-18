# Crown Stores Retail Management System (CSRMS)

A complete, production-ready digital retail system built for Crown Stores to manage products, barcode-scanned inventories, suppliers procurement, cashier sales register operations, cash drawer reconciliations, and strategic financial reports.

## Technology Stack

- **Backend:** Node.js, Express.js, MongoDB, Mongoose ODM
- **Frontend:** React (Vite SPA client), Tailwind CSS
- **State & Routing:** Axios, React Query (TanStack), React Router DOM, React Hook Form
- **Authentication:** JWT-based Session Auth with Role-Based Access Control (RBAC)
- **Data Visualizations:** Recharts Dashboard analytics

---

## Demo Role Credentials

The database will be automatically seeded with these credentials on its first start (if the MongoDB connection contains no users). Use these to explore the three role interfaces:

| User Role | Username | Password | Purpose & Operational Limits |
| :--- | :--- | :--- | :--- |
| **Director** | `director` | `Director@123` | **View-Only Strategic access.** Can inspect company performance reports, total inventories, and procurements. CANNOT record sales, create products, or alter stock levels. |
| **Branch Manager** | `manager` | `Manager@123` | **Full Operational Control.** Can create categories, modify product pricing catalogs, record supplier procurements, adjust inventory volumes, audit history, and approve cashier balancing closings. |
| **Sales Agent** | `agent` | `Agent@123` | **Frontline Cashier Sales.** POS shopping register, query barcodes, check stock, verify cash received, compute change due, print customer thermal receipts, and submit daily cashier balancing sheets. |

---

## Quick Setup Instructions

### Prerequisites

1. Install **Node.js** (v18 or higher recommended)
2. Install **MongoDB Community Server** and verify it is running locally on the default port: `mongodb://localhost:27017`

### Step 1: Install & Set Up Backend

1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install package dependencies:
   ```bash
   npm install
   ```
3. Set up the environment variables (already configured in `.env` for quick start):
   - Check or modify `.env` if your local MongoDB requires authentication or a different host URI.
4. (Optional) Manual Database Seeding:
   - The database auto-seeds on initial boot. To manually seed/reset the database with fresh mock transactions and accounts:
     ```bash
     npm run seed
     ```
5. Run the backend development server:
   cd backend
   npm run dev
   
   *The server starts listening on `http://localhost:5000`.*

### Step 2: Install & Set Up Frontend

1. Navigate to the `frontend` folder:
   ```bash
   cd ../frontend
   ```
2. Install package dependencies:
   ```bash
   npm install
   ```
3. Run the Vite React client:
   ```bash
   npm run dev
   ```
   *The Vite server starts serving on `http://localhost:3000`.*

4. Open `http://localhost:3000` in your web browser to access the Crown Stores register portal!

---

## Complete Business Workflow Walkthrough

To test the end-to-end capabilities of CSRMS, follow this operational sequence:

1. **Log in as Branch Manager (`manager` / `Manager@123`):**
   - Navigate to **Categories** and click **Add New Category** to establish a class (e.g. `Beverages`).
   - Navigate to **Products** and click **Add New Product** (e.g., `Coca Cola 500ml`). Scan or key in barcodes (e.g. `123456789012`), set reorder thresholds, and define selling price margins.
   - Navigate to **Procurements** and click **Record New Delivery** to input supplier goods delivered (e.g., quantity 50, cost price $1.00). Notice that stock levels on the **Inventory** panel increment automatically.
2. **Log in as Sales Agent (`agent` / `Agent@123`):**
   - Click **Launch POS Terminal** to open the register.
   - Search for the product or scan the barcode. Adjust cart quantities.
   - Input **Cash Received**. Watch the change due compute automatically.
   - Click **Complete Cash Sale** to lock the transaction, decrement inventory stock levels, and render the thermal-receipt popup. Click **Print Receipt** to see the printer-friendly rendering.
3. **Submit Daily balancing (Sales Agent):**
   - Go to **Cashier Balancing**, review your daily POS total, input the cash count counted in your drawer, and submit the shift closing.
4. **Approve Balancing (Branch Manager):**
   - Log back in as `manager`, go to **Cashier Balancing**, locate the cashier agent, review their submitted register sheet, analyze variances, and click **Approve & Lock Closing**.
5. **Strategic Review (Director `director` / `Director@123`):**
   - Access the **Director Dashboard** to inspect high-level charts showing category distributions, top-selling items, asset valuations, and procurements. Go to **Reports** to print or export PDF versions.
