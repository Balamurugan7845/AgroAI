<div align="center">

# 🌾 AgroAI — Enterprise Precision Agriculture Platform
### *Predict • Recommend • Guide • Grow*

[![Next.js](https://img.shields.io/badge/Next.js-16.4.3-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-24_LTS-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5.22.0-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![License](https://img.shields.io/badge/License-Proprietary-red?style=for-the-badge)](LICENSE)

<br/>

**AgroAI** is an enterprise-grade, full-stack Smart Agriculture & Farm Management SaaS platform built specifically for Indian agro-climatic conditions with deep scientific specialization for **Tamil Nadu and the Cauvery Delta region**.

Integrating **FAO-56 Penman-Monteith AWD water budgeting**, **ICAR-STCR stoichiometric soil health calibration**, **OpenCV Computer Vision leaf pathology**, **Real-Time AGMARKNET Mandi intelligence**, and **Zero-Hallucination Government Schemes & Subsidies Governance**.

[Explore Live Demo](http://localhost:3000) • [API Documentation](http://localhost:5000/api/v1/health) • [ML Inference Engine](http://localhost:8000/docs)

</div>

---

## 📸 Platform Highlights & Visual Experience

```
+---------------------------------------------------------------------------------------------------------+
|                                    AGROAI SMART AGRI DASHBOARD                                          |
|                                                                                                         |
|  [Kuruvai Season 2026] [🌾 Cauvery Delta Farm #2 (2.1 acre), Thanjavur]                                 |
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

## 🌟 Core Modules & Intelligent Capabilities

### 1. 🗺️ Smart Land Document Verification & GIS Farm Visualization
- **Multi-Format Land Document Vault**: Drag-and-drop upload for Patta, Chitta, FMB (Field Measurement Book) sketches, and A-register extracts (PDF, PNG, JPG) with short-lived Supabase private signed URLs.
- **AI OCR Document Extraction**: Extracts Owner Name, District, Taluk, Village, Survey Number, Subdivision, Patta Number, Classification, and Recorded Land Area for farmer confirmation.
- **Interactive GIS Farm Map**: Interactive satellite & topographic parcel boundary visualization using verified GPS survey coordinates, area computation, and boundary measurements.
- **FMB Map Digitization Workflow**: Semi-automated edge detection and survey tie-point georeferencing, distinguishing estimated spatial boundaries from legal cadastral surveys.

### 2. 🐄 Livestock Farming, Government Schemes & Maintenance Cost Intelligence
- **Dairy, Goat & Poultry Farming Hub**: Dedicated guidance for milch cow rearing, goat/sheep distribution, and native country chicken production.
- **Comprehensive Government Scheme Directory**: Filterable database of Central and Tamil Nadu schemes (Tamil Nadu Free Milch Cow Scheme, Vetri Magalir Goat Rearing, National Livestock Mission, Cattle Insurance, MGNREGS convergence shed assistance).
- **Interactive Maintenance Cost Calculator**: Customizable daily, monthly, and annual expense forecasting (feed, green fodder, deworming, vaccines, labour, shed upkeep) with gross/net profit and break-even period calculations.
- **Infrastructure Shed Planner**: Scientific area estimator and construction budget planner for cattle, goat, and poultry sheds based on animal-welfare guidance.
- **Animal Health & Telemetry Records**: Individual animal profiles, ear tag IDs, vaccination schedules, deworming alerts, milk/egg yield tracking, and veterinary emergency contacts (Toll-Free `1962`).

### 3. 🧪 Precision Agronomy & Soil STCR Calibration
- **ICAR-STCR Soil Health Diagnostics**: Regressive stoichiometric models computing exact split dosages of Urea, DAP, and MOP tailored to target yield thresholds (e.g. 26 quintals/acre).
- **FAO-56 AWD Water Budgeting**: Dual crop coefficient ($K_c$) Penman-Monteith reference evapotranspiration ($ET_0$) calculation, conserving up to 35% of canal and borewell irrigation.
- **Computer Vision Leaf Pathology**: OpenCV HSV chlorophyll masking and contour segmentation to diagnose Rice Blast, Brown Spot, and Bacterial Leaf Blight within 250ms.

### 4. 📈 Crop Profit Optimizer & AGMARKNET Mandi Rates
- **Real-Time Mandi Auctions**: Daily minimum, modal, and maximum prices pulled directly from state agricultural wholesale markets across Tamil Nadu.
- **8-Factor Production Cost Modeling**: Seeds, land prep, basal fertilizer, top-dressing, irrigation, weeding, harvesting, and transport cost breakdown.
- **Scenario Stress Testing**: Conservative, Baseline, and Optimistic net return projections based on fluctuating mandi prices and weather hazards.

### 5. 🤖 Multi-Algorithm ML Tournament & Model Selection
- **Autonomous Training Tournament**: Simultaneously trains and benchmarks 5 machine learning algorithms on regional agricultural datasets:
  - Random Forest Classifier
  - XGBoost Gradient Booster
  - LightGBM Regressor
  - Support Vector Machine (SVM)
  - Soft-Voting Ensemble Classifier
- **Scored Evaluation Metrics**: Automated scoring across Accuracy, Precision, Recall, F1 Score, and Log Loss.
- **1-Click Production Deployment**: Deploys the winning tournament model directly into active database inference (`prisma.mLModelVersion`) with automated data drift tracking.

### 6. 🌐 Dynamic Website CMS & Layout Customization
- **Admin Layout Builder**: Customize navbar links, sidebar categories, footer columns, branding tokens, and announcement banners without redeploying code.
- **Role Visibility Matrix**: Role-based access control (RBAC) ensuring farmers, experts, and administrators see tailored navigation and tools.
- **Zero-Code Content Delivery**: Real-time `/api/v1/cms/public-config` endpoint with resilient offline fallback.

### 7. 🎨 Accessible Design & Dual Display Theme
- **Bilingual English & Tamil (தமிழ்)**: 1-click language switch with full agricultural terminology translation.
- **White (Light) & Cyber-Agri (Dark) Themes**: High-contrast, WCAG AAA accessible color palettes designed for outdoor sunlight legibility and nighttime eye comfort.
- **Emergency Helpline Bar**: Direct one-tap dials for the National Kisan Call Centre (`1800-180-1551`) and Veterinary Animal Emergency (`1962`).

---

## 🏗️ Monorepo Architecture

```
AgroAI/
├── frontend/                     # Next.js 16.4.3 (App Router, Turbopack, React 19)
│   ├── public/                   # Static assets, icons, hero-farm visuals, manifest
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
│   └── src/
│       ├── controllers/          # Business logic handlers (CMS, Datasets, Livestock, etc.)
│       ├── middleware/           # Supabase JWT authentication, RBAC, audit logging
│       ├── models/               # Domain persistence & database interactions
│       ├── routes/               # Express REST route definitions (/api/v1/...)
│       ├── services/             # Integrations (OCR, STCR, FAO-56, Mandi AGMARKNET)
│       └── prisma/               # Schema definitions, migrations, and seed scripts
├── ml-service/                   # Python FastAPI ML Inference Engine
│   ├── app/                      # FastAPI endpoints for disease scanning & predictions
│   ├── models/                   # Serialized Random Forest, XGBoost & LightGBM weights
│   └── requirements.txt          # Python dependencies (scikit-learn, opencv, xgboost)
├── docs/                         # Architecture specifications and domain contracts
├── scripts/                      # Seeders, migration tools, and audit utilities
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
| **Backend API** | **Node.js (v24 LTS)**, **Express 4**, **TypeScript 5.9** |
| **Database & ORM** | **PostgreSQL 16**, **Prisma ORM 5.22.0** |
| **Auth & Storage** | **Supabase Auth (JWT)**, **Supabase S3 Private Storage Buckets** |
| **Machine Learning** | **Python 3.12**, **FastAPI**, **Scikit-Learn**, **XGBoost**, **OpenCV 5** |
| **Monorepo Tooling** | **pnpm v10+ Workspaces** |

---

## ⚡ Quick Start & Local Setup

### 1. Prerequisites
- **Node.js**: `v20+` (`v24 LTS` recommended)
- **pnpm**: `v10+` (`npm install -g pnpm`)
- **Python**: `3.11+` with `pip`
- **PostgreSQL**: Local instance or remote Supabase project

### 2. Repository Setup
```bash
git clone https://github.com/your-username/AgroAI.git
cd AgroAI

# Install all monorepo dependencies
pnpm install
```

### 3. Environment Setup
```bash
# Copy example environment templates
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.local.example frontend/.env.local
```

### 4. Database Setup & Seeding
```bash
# Push Prisma schema to database and generate client
pnpm prisma:generate
pnpm prisma:push

# Seed canonical system settings, users, schemes, and market prices
pnpm prisma:seed
```

### 5. Launch Development Services
```bash
# Run Frontend (Port 3000) and Backend (Port 5000) concurrently:
pnpm dev
```

Run Python ML Inference Engine (optional, for computer vision leaf scan):
```bash
cd ml-service
python -m venv .venv

# Windows:
.venv\Scripts\activate
# Linux/macOS:
source .venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 6. Access Services
| Service | URL | Notes |
| :--- | :--- | :--- |
| **Web Application** | [http://localhost:3000](http://localhost:3000) | Next.js Client & Dashboard |
| **Backend REST API** | [http://localhost:5000/api/v1](http://localhost:5000/api/v1) | Express API root |
| **Health Check** | [http://localhost:5000/api/v1/health](http://localhost:5000/api/v1/health) | Database & API status |
| **ML Inference Service**| [http://localhost:8000/docs](http://localhost:8000/docs) | OpenAPI interactive docs |

---

## 🔐 Security & Agronomic Standards

- **Zero-Hallucination Welfare Protocol**: Government subsidy criteria, helpline contacts, and opening dates are strictly validated against official department publications.
- **Legal Cadastral Separation**: Digitized FMB polygon estimates are explicitly labeled as spatial guidance and never misrepresented as legal land titles.
- **Scientific Advisory Baseline**: Cultivation forecasts represent probabilistic agronomic benchmarks calibrated with TNAU, ICAR, IMD Agromet, and FAO-56 standards.
- **Enterprise RBAC**: Role-based routing enforces separation of privileges among farmers, content managers, verified agronomists, and system administrators.

---

## 📄 License & Credits

Built with ❤️ for the agricultural community of Tamil Nadu and India.  
Copyright © 2026 AgroAI Platform. All rights reserved.
