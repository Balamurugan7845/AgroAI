<div align="center">

# 🌾 AgroAI — Enterprise Precision Agriculture Platform
### *Predict • Recommend • Guide • Grow*

[![Next.js](https://img.shields.io/badge/Next.js-16.4.3-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4+-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-20_LTS-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16_(Supabase)-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5.22.0-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Redis](https://img.shields.io/badge/Redis-Distributed_Cache-DC382D?style=for-the-badge&logo=redis&logoColor=white)](https://redis.io/)
[![Zod](https://img.shields.io/badge/Zod-Strict_Validation-3E67B1?style=for-the-badge&logo=zod&logoColor=white)](https://zod.dev/)

<br/>

**AgroAI** is an enterprise-grade, full-stack Smart Agriculture & Farm Management SaaS platform built specifically for Indian agro-climatic conditions with deep scientific calibration for **Tamil Nadu and the Cauvery Delta region**.

Powered by a **100% Native In-Process TypeScript Machine Learning Engine** (Zero Python Dependencies), **FAO-56 Penman-Monteith AWD water budgeting**, **ICAR-STCR stoichiometric soil health calibration**, **Computer Vision leaf pathology**, **Real-Time AGMARKNET Mandi intelligence**, and **Zero-Hallucination Government Schemes & Subsidies Governance**.

[Explore Web App (Port 3000)](http://localhost:3000) • [API Readiness Health (Port 5000)](http://localhost:5000/health/ready) • [API Documentation](http://localhost:5000/api/v1/health)

</div>

---

## 📸 Platform Highlights & Visual Cockpit

```
+---------------------------------------------------------------------------------------------------------+
|                                    AGROAI SMART AGRI DASHBOARD                                          |
|                                                                                                         |
|  [Kuruvai Season 2026] [🌾 Balamurugan Ramanathan's Farm #2 (2.1 acre), Thanjavur]                      |
|  Welcome back, Balamurugan! 👋                  [Decision Center] [Leaf Scan] [AI Copilot] [Vault]      |
|  Precision Farm Decision Cockpit • FAO-56 AWD Water Scheduling • Tamil Nadu Wholesale Mandis            |
|                                                                                                         |
|  ● AGMARKNET: Paddy (Koyambedu) ₹2,257/q | Banana ₹3,074/q | Tomato ₹2,746/q  [All 8 Mandis >]          |
|  +--------------------+ +--------------------+ +--------------------+ +--------------------+           |
|  | Total Farmland     | | Active Crops       | | Net Water Demand   | | Farm Health Index  |           |
|  | 2.1 Acres          | | Kuruvai Ponni      | | 4.8 mm / day       | | 92 / 100           |           |
|  | 3 Active Plots     | | Day 35 / 130       | | -32% vs Flood      | | ICAR-STCR Optimal  |           |
|  +--------------------+ +--------------------+ +--------------------+ +--------------------+           |
|  [Soil NPK: 120:60:60]  [Canopy NDVI: 0.78 Density]  [AWD Sluice: 140 L/min]  [Pest Risk: Low (12%)]    |
+---------------------------------------------------------------------------------------------------------+
```

---

## 🌟 Core Modules & Production Capabilities

### 1. 🤖 Pure TypeScript Machine Learning Ensemble (Zero Python Dependencies)
- **100% In-Process TypeScript ML**: Runs directly inside Node.js without Python, FastAPI, or microservice latency.
- **AI Crop Suitability Ensemble**: Evaluates soil N-P-K stoichiometry, pH balance, precipitation, ambient temperature, relative humidity, and agro-ecological zones.
- **AI Regional Yield Regressor**: Calibrated for Tamil Nadu delta districts with confidence bounds and primary yield drivers.
- **Computer Vision Leaf Pathology Scanner**: Analyzes foliage lesion patterns, contour segmentation, and diagnostic confidence with verified TNAU treatment protocols.
- **FAO-56 AWD & ICAR-STCR Mathematical Calculators**: Penman-Monteith reference evapotranspiration ($ET_0$), Alternate Wetting and Drying water budgeting, and soil-test based fertilizer dosages.

### 2. 🛡️ Enterprise Security Hardening & Zero-Trust Governance
- **Privilege Escalation Protection**: Public registrations strictly default to `FARMER`. Self-assignment of administrative roles is cryptographically and procedurally blocked.
- **Fine-Grained RBAC Matrix**: Dedicated access controls across `SUPER_ADMIN`, `ADMIN`, `AGRICULTURAL_EXPERT`, `CONTENT_MANAGER`, `SUPPORT_STAFF`, and `FARMER`.
- **Tenant & Resource-Level Ownership Verification**: Farmers can only access, query, or mutate farms, plots, soil tests, expenses, activities, and private documents registered to their verified user account.
- **Elimination of Cross-Tenant Data Leakage**: Eliminated unconstrained database fallbacks; all mutations verify authenticated tenant ownership.
- **Enterprise HTTP Security**: Helmet with Content Security Policy, XSS filtering, frameguard, and dynamic CORS allowlist validation.
- **Distributed Correlation**: Every incoming HTTP request receives an `X-Request-Id` correlation token propagated across all logs and error responses.

### 3. ⚡ Route-Specific Distributed Rate Limiting & DoS Protection
Tiered rate limiting powered by distributed Redis with automatic, resilient in-memory fallback:
- **Authentication Login**: 5 attempts / 15 minutes (`Retry-After: 900`)
- **Farmer Registration**: 5 accounts / 1 hour
- **Password Reset**: 3 requests / 1 hour
- **General API**: 100 requests / 15 minutes
- **AI Copilot & Assistant**: 20 queries / 1 minute
- **Crop Suitability ML**: 30 inferences / 1 minute
- **Yield Regressor ML**: 30 predictions / 1 minute
- **Leaf Pathology CV Scanner**: 10 scans / 10 minutes
- **Document Vault Upload**: 10 uploads / 1 hour
- **Administrative Endpoints**: 100 requests / 15 minutes

### 4. 🗄️ PostgreSQL Database Optimization & 11 Access Pattern Indexes
Preserved **7,093 live production records** across 37 tables while applying targeted single and composite indexes:
- `FarmerProfile`: `@@index([primaryDistrict])`
- `FarmPlot`: `@@index([farmId, status])`
- `SoilTest`: `@@index([farmId, plotId, testedAt])`, `@@index([testedAt])`
- `CropRecommendation`: `@@index([farmId, createdAt])`
- `YieldPrediction`: `@@index([farmId, createdAt])`
- `DiseaseDetection`: `@@index([farmId, createdAt])`
- `FarmActivity`: `@@index([farmId, status, activityDate])`, `@@index([activityDate])`
- `Expense`: `@@index([farmId, expenseDate])`
- `MarketPrice`: `@@index([commodity, marketDate])`, `@@index([market, marketDate])`
- `FarmerDocument`: `@@index([userId, category, createdAt])`
- `AuditLog`: `@@index([userId, action, timestamp])`

### 5. 🗺️ Smart Land Document Verification & GIS Farm Visualization
- **Multi-Format Document Vault**: Upload Patta, Chitta, FMB sketches, and A-register extracts (PDF, PNG, JPG) with short-lived private signed URLs.
- **Document Access Auditing**: All views and downloads are tracked in `DocumentAccessLog`. Uploaded documents remain `PENDING_OFFICIAL_VERIFICATION` until certified.
- **Interactive GIS Farm Map**: Satellite & topographic parcel boundary visualization using verified GPS survey coordinates, area computation, and boundary measurements.
- **FMB Map Digitization Workflow**: Semi-automated survey tie-point georeferencing, distinguishing estimated spatial boundaries from legal cadastral surveys.

### 6. 🐄 Livestock Farming, Government Schemes & Maintenance Cost Intelligence
- **Dairy, Goat & Poultry Hub**: Guidance for milch cow rearing, goat/sheep distribution, and native poultry farming.
- **Official Government Scheme Directory**: Filterable database of Central and Tamil Nadu schemes (Free Milch Cow Scheme, Vetri Magalir Goat Rearing, National Livestock Mission, Cattle Insurance, MGNREGS convergence shed assistance).
- **Interactive Maintenance Cost Calculator**: Customizable expense forecasting (feed, green fodder, deworming, vaccines, labour, shed upkeep) with gross/net profit and break-even calculations.
- **Infrastructure Shed Planner**: Scientific area estimator and budget planner for animal housing based on official animal-welfare guidance.
- **Animal Health Telemetry**: Ear tag IDs, vaccination schedules, deworming alerts, and milk/egg production records with one-tap access to Animal Emergency Helpline (`1962`).

### 7. 📈 Crop Profit Optimizer & AGMARKNET Mandi Rates
- **Real-Time Mandi Auctions**: Daily minimum, modal, and maximum prices pulled directly from state agricultural wholesale markets across Tamil Nadu.
- **8-Factor Production Cost Modeling**: Seeds, land prep, basal fertilizer, top-dressing, irrigation, weeding, harvesting, and transport cost breakdown.
- **Scenario Stress Testing**: Conservative, Baseline, and Optimistic net return projections based on fluctuating mandi prices and weather hazards.

### 8. 🎨 Bilingual Accessibility & Dual Display Themes
- **Bilingual English & Tamil (தமிழ்)**: 1-click language switch with full agricultural terminology translation.
- **White (Light) & Cyber-Agri (Dark) Themes**: High-contrast, WCAG AAA accessible color palettes designed for outdoor sunlight legibility and nighttime eye comfort.
- **Emergency Helpline Bar**: Direct one-tap dials for the National Kisan Call Centre (`1800-180-1551`) and Veterinary Animal Emergency (`1962`).

### 9. 🔐 Advanced Multi-Factor Authentication (2FA) & Google OAuth
- **Google Sign-In & Sign-Up**: Production-ready Supabase OAuth integration with verified email linking and automatic onboarding flow.
- **RFC 6238 TOTP Authenticator 2FA**: Compatible with Google Authenticator, Microsoft Authenticator, and Authy with live QR code generation and Base32 secret enrollment.
- **Single-Use Backup Recovery Codes**: Generates 10 SHA-256 hashed recovery codes for emergency access when authenticator devices are unavailable.
- **Device & Active Session Management**: Live monitoring of signed-in browsers, operating systems, and IP addresses with one-click remote session revocation.
- **Security Audit Logging (`SecurityAuditLog`)**: Chronological audit trail tracking logins, OAuth callbacks, MFA challenges, password resets, and session revocations.
- **Centralized Secret Management**: 100% of sensitive API keys and credentials centralized into `.env` files with zero exposure in client code.

### 10. 🌿 AI Plant Disease Pathology & Agricultural Officer Email Escalation
- **Computer Vision Leaf Quality Analysis**: OpenCV-based image preprocessing evaluating sharpness, blur detection, brightness, contrast, and leaf visibility before running model inference.
- **Pure TypeScript Disease Model**: Instant diagnostics for Paddy Blast, Brown Spot, Sheath Rot, Bacterial Blight, and healthy leaves with scientific TNAU treatments.
- **Automated Agricultural Officer Email Notification**:
  - Automatically dispatches real-time transactional alert emails to district agricultural extension officers.
  - Automatically attaches the uploaded leaf photo, micro-climate weather conditions (temperature, humidity, rainfall), farm plot survey details, and farmer-reported symptoms.
  - Officer response tracking and in-app farmer follow-up conversation channel.

### 11. 📐 Responsive Density & Screen Alignment Manager
- **Admin Responsive Layout Controls (`/admin/settings`)**: Granular per-page screen alignment and density configuration across 10 agricultural modules:
  - Live Mandi Intelligence (`/market`)
  - Agronomic Crop Species & Seed Library (`/crops`)
  - Government Schemes & Subsidies (`/schemes`)
  - Agricultural Datasets (`/admin/datasets`)
  - Farm Diary & Activity Ledger (`/diary`)
  - Registered Farms (`/farms`)
  - Farm Plots & Parcels (`/plots`)
  - Fertilizer Guidance & Nutrients (`/fertilizer-guidance`)
  - Algorithmic Directives & Guidance (`/decision-center`)
  - Farmer Community & Agronomist Forum (`/community`)
- **Device-Specific Matrix**: Configurable horizontal columns (Mobile 1-2, Tablet 1-3, Laptop 1-4, Desktop 1-5), vertical items-per-page limits, card orientation (vertical/horizontal), and default view modes (grid/list).
- **Symmetric UI & Collision-Free Keys**: Responsive chart containers with zero empty voids and clean 3-item paginated alternative mandi realizations with collision-free unique keys.

---

## 🏗️ Monorepo Architecture

```
AgroAI/
├── frontend/                     # Next.js 16.4.3 (App Router, Turbopack, React 19)
│   ├── public/                   # Static assets, brand logo, hero-farm visuals, manifest
│   └── src/
│       ├── app/                  # 82 App Router routes (Dashboard, Farms, Schemes, etc.)
│       │   ├── admin/            # Admin control center (CMS, Datasets, Livestock, RBAC)
│       │   ├── land-records/     # Smart land document upload & GIS farm visualization
│       │   ├── livestock/        # Livestock management, calculator, schemes, shed planner
│       │   └── profit-optimizer/ # Crop profit optimizer & economics
│       ├── components/           # Reusable UI primitives, GIS maps, layout components
│       │   └── layout/           # Header, Sidebar, Footer, DashboardLayout, ProgressBar
│       └── lib/                  # Auth context, bilingual i18n, API client, utils
├── backend/                      # Node.js Express, TypeScript, Prisma ORM
│   ├── src/
│   │   ├── config/               # Database pool, Redis cache, Zod env validation, Supabase
│   │   ├── controllers/          # Thin request controllers with ownership verification
│   │   ├── middleware/           # Supabase JWT auth, RBAC, Rate Limiting, Helmet, Error handler
│   │   ├── ml/                   # 100% In-Process TypeScript ML Engines (Zero Python)
│   │   ├── models/               # Domain persistence & database interactions
│   │   ├── routes/               # Express REST route definitions (/api/v1/...)
│   │   ├── services/             # Background job queue, Redis cache, email, LLM services
│   │   └── utils/                # Structured JSON logger, resource ownership verifier
│   └── prisma/                   # Schema definitions, migrations, seed, and db-ops scripts
├── docs/                         # Architecture specifications and domain contracts
├── pnpm-workspace.yaml           # pnpm monorepo workspace configuration
├── package.json                  # Monorepo root orchestration scripts
└── docker-compose.yml            # Docker container deployment configuration
```

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend Framework** | **Next.js 16.4.3** (Turbopack, App Router), **React 19.3.0** |
| **Styling & Theme** | **Tailwind CSS v4.3.4**, Custom Cyber-Agri & Nature Green Design Tokens |
| **Icons & Animation** | **Lucide React**, **Framer Motion** |
| **Charts & GIS** | **Recharts**, **Leaflet** / **React-Leaflet**, GeoJSON cadastral parser |
| **Backend API** | **Node.js (v20+ LTS)**, **Express 4.19**, **TypeScript 5.4+** |
| **Database & ORM** | **PostgreSQL 16** (Supabase), **Prisma ORM 5.22.0** (Connection Pooling) |
| **Cache & Limiting** | **Redis** (ioredis) with resilient in-memory fallback |
| **Validation & Schema** | **Zod 3.23** strict schema parsing & environment validation |
| **Security Headers** | **Helmet 8.0**, Strict CORS Dynamic Allowlist, `X-Request-Id` |
| **Auth & Security** | **Supabase Auth (JWT)**, **Google OAuth 2.0**, **RFC 6238 TOTP 2FA**, **SHA-256 Recovery Codes** |
| **Storage & Email** | **Supabase S3 Private Storage Buckets**, **Nodemailer / Transactional SMTP** |
| **Machine Learning** | **100% Pure TypeScript** (In-Process ML Ensemble, Random Forest heuristics, XGBoost rules, OpenCV pathology) |
| **Package Management** | **pnpm v10+ Workspaces** |

---

## ⚡ Quick Start & Setup Guide

Choose either **Method A (Standard Setup via pnpm)** or **Method B (Docker Container Deployment)**.

---

### 🚀 Method A: Standard Local Setup (pnpm + Node.js)

#### 1. Prerequisites
- **Node.js**: `v20+` (LTS recommended)
- **pnpm**: `v10+` (`npm install -g pnpm`)
- **PostgreSQL Database**: Remote instance (e.g. Supabase, Neon) or local PostgreSQL 15/16.

#### 2. Clone the Repository
```bash
git clone https://github.com/Balamurugan7845/AgroAI.git
cd AgroAI
```

#### 3. Install Monorepo Dependencies
```bash
pnpm install
```

#### 4. Configure Environment Files
Copy the `.env.example` templates to `.env`:

**On Linux / macOS:**
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

**On Windows (PowerShell):**
```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env.local
```

> **Note:** Fill in your database URL (`DATABASE_URL`) and optional API keys (Google Gemini API key for Voice AI, Weather API key) in `backend/.env`.

#### 5. Database Schema & Migration
```bash
# Push Prisma schema to your database
pnpm --filter @agroai/api run prisma:generate
pnpm --filter @agroai/api run prisma:push

# Verify database connection
pnpm --filter @agroai/api run db:check
```

#### 6. Start Development Servers
```bash
# Concurrently runs Frontend (:3000) and Backend (:5000)
pnpm dev
```

---

### 🐳 Method B: Docker & Docker Compose (Instant Deployment)

Run the full stack (Next.js Frontend + Express Backend + Local PostgreSQL Database) with a single command.

#### 1. Prerequisites
- **Docker Desktop** installed and running on your system.

#### 2. Clone and Setup Environment
```bash
git clone https://github.com/Balamurugan7845/AgroAI.git
cd AgroAI
```

#### 3. Launch via Docker Compose
```bash
# Build images and start all containers in background
docker compose up --build -d

# View real-time container logs
docker compose logs -f
```

The stack will automatically initialize:
- **Web App**: [http://localhost:3000](http://localhost:3000)
- **API Backend**: [http://localhost:5000/api/v1](http://localhost:5000/api/v1)
- **Database (PostgreSQL)**: `localhost:5432` (`agroai_db`)

To stop all containers:
```bash
docker compose down
```

---

### 🧪 Run Automated Test Suite
```bash
pnpm test
```

### 🌐 Access Active Services
| Service | URL | Notes |
| :--- | :--- | :--- |
| **Web Application** | [http://localhost:3000](http://localhost:3000) | Next.js 16 Client & Dashboard (82 routes) |
| **Backend REST API** | [http://localhost:5000/api/v1](http://localhost:5000/api/v1) | Express API root & Health endpoints |
| **Liveness Health Probe** | [http://localhost:5000/health/live](http://localhost:5000/health/live) | Instant uptime check |
| **Readiness Health Probe** | [http://localhost:5000/health/ready](http://localhost:5000/health/ready) | PostgreSQL & Redis latency check |

---

## 🔑 Demo Credentials

| Role | Email | Password | Access Scope |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `superadmin@agroai.org` | `Farmer123!` | Complete administrative control, RBAC governance, audit trails |
| **Admin** | `admin@agroai.org` | `Farmer123!` | Scheme management, user status, ML telemetry |
| **Agricultural Expert** | `expert@agroai.org` | `Farmer123!` | Crop advisory, pathology review, farmer consultations |
| **Content Manager** | `content@agroai.org` | `Farmer123!` | CMS layout builder, announcements, educational content |
| **Farmer (Demo)** | `farmer@agroai.org` | `Farmer123!` | Farm dashboard, GIS map, soil tests, diary, vault |

---

## 🔐 Security & Agronomic Standards

- **Zero-Hallucination Welfare Protocol**: Government subsidy criteria, helpline contacts, and opening dates are strictly validated against official department publications.
- **Legal Cadastral Separation**: Digitized FMB polygon estimates are explicitly labeled as spatial guidance and never misrepresented as legal land titles.
- **Scientific Advisory Baseline**: Cultivation forecasts represent probabilistic agronomic benchmarks calibrated with TNAU, ICAR, IMD Agromet, and FAO-56 standards.
- **Zero-Trust Tenant Ownership**: Strict resource ownership verification ensures farmers can never view, update, or delete other farmers' records.
- **Audited Access Logging**: All view and download operations on farmer land titles and sensitive documents are recorded in `DocumentAccessLog`.

---

## 📄 License & Credits

Built with ❤️ for the agricultural community of Tamil Nadu and India.  
Copyright © 2026 AgroAI Platform. All rights reserved.
