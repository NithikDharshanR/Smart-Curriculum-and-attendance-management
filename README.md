# Smart Curriculum Activity & Attendance Management System

A role-based academic operations platform designed to capture daily teaching activities, class study notes, assignments, laboratory performance, assessments, and attendance. Provides real-time metrics, analytics, and responsive dashboards tailored for Admin, Principal, HOD, Teacher, and Student roles.

---

## 🛠️ Technology Stack

* **Frontend**: React 19.0, Vite 6.2, TailwindCSS, Lucide React icons, Framer Motion animations, Recharts analytics.
* **Backend**: Node.js, Express 4.21.
* **Database**: Custom transaction-safe JSON filesystem manager (`src/db.ts`) with write synchronization and automatic transaction rollback.
* **Bundler & Dev Runner**: `esbuild` (backend bundling), `vite` (frontend compilation), `tsx` (development execution).

---

## 🚀 Local Installation & Run

### Prerequisites
* Node.js (v18 or higher recommended)
* npm or bun

### Setup Steps
1. Clone or download the repository.
2. Open your terminal in the project directory.
3. Install the dependencies:
   ```bash
   npm install
   ```
4. Run the development server (runs both frontend and backend concurrently via Vite middleware mode):
   ```bash
   npm run dev
   ```
5. Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env` to customize your environment:

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | The port the Express server listens on. | `3000` |
| `NODE_ENV` | Mode of operation (`development` or `production`). | `development` |
| `DB_DIR` | Directory where database files are read/written. | `data` |
| `DB_PATH` | Precise absolute or relative path to the DB json file. | `data/db.json` |

---

## 📦 Production Bundling

To compile both frontend and backend for production:
```bash
npm run build
```
This performs a two-step build process:
1. Compiles Vite assets (HTML, CSS, JS) into `dist/`.
2. Bundles the Express backend script using `esbuild` into a single module: `dist/server.cjs`.

To run the production build locally:
```bash
npm start
```

---

## ☁️ Render Deployment Instructions

This project is configured as a single-service architecture where the Express backend serves the React frontend statically in production.

### Step 1: Create a Render Web Service
1. Log in to your [Render Dashboard](https://dashboard.render.com).
2. Click **New** -> **Web Service**.
3. Connect your GitHub repository.

### Step 2: Configure Settings
Set the following service parameters:
* **Runtime**: `Node`
* **Build Command**: `npm install && npm run build`
* **Start Command**: `npm start`
* **Auto-Deploy**: `Yes` (recommended)

### Step 3: Add Environment Variables
Add the following keys under the **Environment** tab:
* `NODE_ENV`: `production`

---

## 💾 Database Persistence & Ephemeral File Warning

### Ephemeral Storage Limitation
By default, Render Web Services host applications on an **ephemeral filesystem**. This means that when the Web Service restarts, spins down, or redeploys, any writes made to `data/db.json` during runtime will be wiped, reverting the database to the initial seed state.

### How to Persist Data in Production
To prevent data loss, choose one of the following approaches:

#### Option A: Attach a Render Persistent Disk (Recommended for simple persistence)
1. Go to your Render Web Service settings page.
2. Under the **Disks** section, click **Add Disk**.
3. Name your disk (e.g., `app-db-volume`), select a size (e.g., `1 GB`), and set the **Mount Path** to `/var/data`.
4. Go to your **Environment** configuration and add:
   - `DB_PATH`: `/var/data/db.json`
5. Deploy. The application will write the JSON database to the persistent disk volume, maintaining state across restarts and deployments.

#### Option B: Database Migration Path
If scaling the system, migrate the custom filesystem manager to a production-grade database:
1. Replace `src/db.ts` methods (`insert`, `update`, `delete`) with queries to a persistent relational SQL database (such as **PostgreSQL** or **MySQL**) or a NoSQL database (such as **MongoDB**).
2. Render offers fully-managed PostgreSQL databases which can be created inside the same region/workspace and accessed securely via standard database connection string environment variables.
