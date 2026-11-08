# ⚙️ AgroAI Backend — REST API & Agronomic Services

<div align="center">

[![Node.js](https://img.shields.io/badge/Node.js-24_LTS-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.21.2-black?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5.22.0-2D3748?style=flat-square&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)

</div>

Enterprise-grade, MVC-architected REST API service powering the AgroAI platform with real-time agronomic models, Supabase JWT authentication, Prisma ORM database interactions, and administrative governance.

---

## 🚀 Key Backend Capabilities

### 1. 🐄 Livestock Schemes & Beneficiary Governance (`/api/v1/livestock`)
- Government scheme directory with district, livestock category, and subsidy filters.
- Beneficiary application submission and tracking.
- Administrative review workflow (Approve, Reject, Under Review, Disbursed) with officer remarks and audit trails.

### 2. 🤖 Multi-Algorithm ML Tournament & Model Selection (`/api/v1/datasets`)
- Autonomous training and benchmarking across 5 algorithms: Random Forest, XGBoost, LightGBM, SVM, and Voting Ensemble.
- Automated evaluation scoring: Accuracy, Precision, Recall, F1 Score, and Log Loss.
- 1-click deployment into active production model versioning (`prisma.mLModelVersion`).

### 3. 🌐 Dynamic Website CMS & Layout Customization (`/api/v1/cms`)
- Real-time navigation config endpoint (`/public-config`) providing role-filtered navbar, sidebar, and 4 footer columns.
- Admin CMS configuration management (`/admin-config`, `/publish`, `/revert`).

### 4. 📈 Mandi Intelligence & AGMARKNET Rates (`/api/v1/market`)
- Real-time wholesale market auctions and modal prices across Tamil Nadu mandis (Koyambedu, Thanjavur, Madurai, Coimbatore, etc.).

### 5. 💧 FAO-56 AWD Water Budgeting & Soil STCR Calibration (`/api/v1/water`, `/api/v1/soil`)
- Alternate Wetting and Drying (AWD) water demand calculations based on Penman-Monteith dual crop coefficients.
- Stoichiometric fertilizer recommendations calibrated to ICAR-STCR regression formulas.

---

## 📁 Architecture & Directory Layout

```
backend/
├── src/
│   ├── config/              # Environment variables, Supabase client, logger
│   ├── controllers/         # MVC request handlers:
│   │   ├── admin.controller.ts
│   │   ├── cms.controller.ts
│   │   ├── datasets.controller.ts
│   │   ├── livestock.controller.ts
│   │   └── ...
│   ├── middleware/          # JWT authentication, RBAC authorization, error handling
│   ├── models/              # Domain models and Prisma database interaction
│   ├── routes/              # Express API route endpoints
│   ├── services/            # Reusable business logic, OCR, STCR calculations
│   └── index.ts             # Express server entry point (Port 5000)
├── prisma/
│   ├── schema.prisma        # Complete database schema (PostgreSQL)
│   ├── seed.ts              # Canonical database seed script
│   └── migrations/          # Schema migrations history
└── package.json             # Service dependencies and build scripts
```

---

## 💻 Development Commands

```bash
# Navigate to backend package
cd backend

# Run development server with live reload (Port 5000)
pnpm dev

# Generate Prisma Client
pnpm prisma:generate

# Push schema changes to PostgreSQL database
pnpm prisma:push

# Seed database with canonical data
pnpm prisma:seed

# Build TypeScript to JavaScript
pnpm build

# Start production server
pnpm start
```

---

## 📡 Key API Endpoints

| Endpoint | Method | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `/api/v1/health` | `GET` | Health check & database connection status | No |
| `/api/v1/cms/public-config` | `GET` | Dynamic role-filtered navigation layout | No |
| `/api/v1/livestock/schemes` | `GET` | Browse verified government livestock schemes | Optional |
| `/api/v1/livestock/applications` | `POST` | Submit beneficiary scheme application | Yes |
| `/api/v1/livestock/applications/:id/status` | `PATCH` | Update beneficiary status with officer remarks | Admin/Staff |
| `/api/v1/datasets/tournament/run` | `POST` | Run 5-algorithm ML benchmark tournament | Admin/Staff |
| `/api/v1/datasets/tournament/deploy` | `POST` | Deploy winning model to active production | Admin/Staff |
| `/api/v1/market/prices` | `GET` | Real-time AGMARKNET wholesale mandi prices | No |

