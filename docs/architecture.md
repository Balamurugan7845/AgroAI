# AgroAI System Architecture & Technical Specifications

Comprehensive architectural specifications, subsystem designs, and data flow pipelines for the AgroAI Precision Agriculture SaaS platform.

---

## 1. Executive Summary

**AgroAI** is an enterprise-grade, full-stack agricultural decision-support system built to help farmers make data-driven, sustainable cultivation choices. The platform bridges agronomic science (FAO-56 Penman-Monteith crop water modeling, ICAR/TNAU Soil Test Crop Response (STCR) stoichiometric equations) with real-time weather analytics, computer vision leaf pathology, resource planning, economic modeling, multi-factor security, and bilingual (English/Tamil) explainable recommendations.

---

## 2. High-Level System Architecture

```
┌────────────────────────────────────────────────────────────────────────┐
│                   FRONTEND CLIENT LAYER (Next.js 16.4.3)               │
│  - App Router, Turbopack, React 19.3.0, TypeScript Strict Mode         │
│  - Tailwind CSS v4, Lucide Icons, Recharts Visualizations              │
│  - Bilingual Localization (English & Tamil / தமிழ்) across 82 routes    │
│  - Responsive Screen Density Manager (Mobile, Tablet, Laptop, Desktop) │
│  - Security Control Center (Google OAuth 2.0, RFC 6238 TOTP 2FA)       │
│  - Interactive GIS Farm Parcel & FMB Cadastral Boundary Mapping        │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ HTTPS / REST API (JWT + Request-Id)
┌───────────────────────────────────▼────────────────────────────────────┐
│                   BACKEND API LAYER (Node.js & Express 4.19)           │
│  - Base API Root: http://localhost:5000/api/v1                         │
│  - Layered Architecture: Routes -> Middleware -> Controllers -> Services│
│  - Enterprise Security: Helmet 8.0, Dynamic CORS, Rate Limiter (Redis)  │
│  - Zero-Trust Resource Ownership Verification (src/utils/ownership.ts) │
│  - Role-Based Access Control (Super Admin, Admin, Expert, Farmer)       │
│  - Strict Zod 3.23 Schema Validation & Error Normalization             │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
        ┌───────────────────────────┼───────────────────────────┐
        ▼                           ▼                           ▼
┌───────────────┐           ┌───────────────┐           ┌───────────────┐
│ 100% TS ML    │           │ DATABASE &    │           │ EXTERNAL &    │
│ ENGINES       │           │ CACHE LAYER   │           │ ESCALATION    │
│ - Crop Suit.  │           │ - PostgreSQL  │           │ - Supabase S3 │
│ - Yield Regr. │           │   (Supabase)  │           │   Vault       │
│ - CV Pathology│           │ - Prisma ORM  │           │ - Ag Officer  │
│ - FAO-56 Water│           │   5.22.0      │           │   Email Notif │
│ - STCR NPK    │           │ - Redis Cache │           │ - AGMARKNET   │
│   Fertilizer  │           │   & Memory    │           │   Daily Feeds │
└───────────────┘           └───────────────┘           └───────────────┘
```

---

## 3. Core Subsystems & Data Pipelines

### 3.1 Pure TypeScript Machine Learning Ensemble (Zero Python Dependencies)
- Runs 100% in-process inside Node.js, eliminating Python/FastAPI microservice hops and inter-process serialization overhead.
- **Crop Suitability Engine**: Multi-variable classification ensemble evaluating soil macronutrients (N, P, K), pH balance, ambient temperature, relative humidity, precipitation, and agro-ecological zones.
- **Yield Forecasting Regressor**: Calibrated regression model predicting yield outputs (quintals/acre) with confidence intervals based on local agronomic drivers.
- **Computer Vision Leaf Pathology Scanner**: Preprocesses foliage photos via OpenCV for sharpness, blur, and lighting, followed by diagnostic inference for common fungal and bacterial diseases (Paddy Blast, Brown Spot, Sheath Rot, Bacterial Blight) mapped to certified TNAU management protocols.

### 3.2 Plant Disease Detection & Agricultural Officer Escalation Pipeline
```
[Farmer Leaf Photo Upload]
         │
         ▼
[OpenCV Image Quality Preprocessing] (Sharpness, Blur, Brightness, Contrast)
         │
         ▼
[Pure TypeScript Disease Classification] (Healthy / Diseased / Confidence %)
         │
         ▼
[AI Agronomist Advisory & Treatment Recommendations]
         │
         ▼
[One-Click Agricultural Officer Escalation]
         │
         ├── Multi-Part Transactional Email Generation
         ├── Embedded Leaf Photo Attachment
         ├── Real-Time Local Micro-Climate Weather Data
         └── Farm Plot GPS Cadastral Details
         │
         ▼
[Delivered to District Agricultural Extension Officer via Nodemailer / SMTP]
         │
         ▼
[Officer Response Tracking & Farmer Communication Thread]
```

### 3.3 Advanced Authentication & Multi-Factor Security System
- **Google OAuth 2.0**: Direct Supabase OAuth authentication with verified email matching.
- **RFC 6238 TOTP Engine**: In-process Time-Based One-Time Password verification supporting Google Authenticator, Microsoft Authenticator, and Authy.
- **Single-Use Backup Recovery Codes**: 10 cryptographically hashed (SHA-256) backup codes.
- **Device & Active Session Management**: Live inspection of client devices, operating systems, browsers, and IPs with remote session revocation.
- **Security Audit Logging (`SecurityAuditLog`)**: Immutable audit trail tracking every authentication and privilege mutation.

### 3.4 Water Balance Engine (FAO-56 Methodology)
- Computes Reference Evapotranspiration ($ET_0$) via the Penman-Monteith equation and Crop Evapotranspiration ($ET_c = K_c \times ET_0$).
- Applies stage-specific crop coefficients ($K_{c,\text{ini}}$, $K_{c,\text{mid}}$, $K_{c,\text{end}}$).
- Evaluates Soil Available Water Capacity (AWC) and root-zone depletion.
- Supports Alternate Wetting and Drying (AWD) water budgeting for paddy fields, cutting water consumption by 30-35% without yield compromise.

### 3.5 Soil Test Crop Response (STCR) Stoichiometry
- Calibrated quadratic fertilizer response equations for Tamil Nadu soils:
  $$F_N = a_N \times T - b_N \times S_N$$
  $$F_{P_2O_5} = a_P \times T - b_P \times S_P$$
  $$F_{K_2O} = a_K \times T - b_K \times S_K$$
- Recommends stoichiometric commercial fertilizer splits (Urea, DAP, MOP) accounting for Organic Manure / Farmyard Manure (FYM) mineralization credits.

### 3.6 Responsive Density & Screen Alignment System
- Configures responsive grid columns (Mobile 1-2, Tablet 1-3, Laptop 1-4, Desktop 1-5), vertical items-per-page limits, and card orientation across 10 agricultural pages.
- Admin management interface at `/admin/settings` persisted in PostgreSQL and localStorage with instant cross-tab custom event dispatching (`agroai_density_changed`).

---

## 4. Database Architecture & Optimization

- **PostgreSQL 16 on Supabase**: Preserved **7,093 live production records** across 37 tables.
- **Prisma ORM 5.22.0**: Typed query builder with connection pooling.
- **Targeted Composite Indexes**:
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
  - `UserSession`: `@@index([userId, isActive])`
  - `SecurityAuditLog`: `@@index([userId, action, timestamp])`
