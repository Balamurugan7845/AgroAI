# AgroAI — Smart Agriculture Management Platform
> **Predict. Recommend. Guide. Grow.**

AgroAI is an enterprise-grade, AI-powered Smart Agriculture and Farm Management SaaS platform built specifically for Indian agro-climatic conditions with specialized intelligence for Tamil Nadu.

---

## 🌾 Monorepo Architecture

```
AgroAI/
├── frontend/             # Next.js App Router, React 19, Tailwind CSS v4, shadcn/ui
├── backend/              # Node.js Express, TypeScript, Prisma ORM, Supabase Auth
│   └── src/
│       ├── controllers/  # HTTP request handlers (MVC controllers)
│       ├── models/       # Persistence and domain models
│       ├── routes/       # Route definitions and middleware wiring
│       ├── services/     # Integrations and reusable application services
│       ├── middleware/   # Authentication and error middleware
│       └── config/       # Environment and infrastructure configuration
├── ml-service/           # Python FastAPI ML Inference Engine (Trained models & CV)
├── shared/               # Shared TypeScript schemas, types, constants
├── packages/
│   ├── config/           # Shared environment and build configurations
│   ├── shared/           # Core shared utilities and schemas
│   └── types/            # Central domain interfaces and data models
├── docs/                 # Architectural specifications and API documentation
├── scripts/              # Seed scripts, model evaluation and automation tools
├── pnpm-workspace.yaml   # pnpm monorepo workspace definition
├── package.json          # Monorepo management scripts
├── .env.example          # Environment variables template
└── docker-compose.yml    # Container orchestration configuration
```

### Backend MVC Convention

Backend feature work follows this structure:

- `backend/src/routes/` defines endpoints and connects middleware to controllers.
- `backend/src/controllers/` handles request validation, orchestration, and responses.
- `backend/src/models/` owns persistence and domain data access.
- `backend/src/services/` contains reusable integrations and business services.
- `backend/src/middleware/` contains cross-cutting Express middleware.
- `backend/src/config/` contains infrastructure and environment configuration.

Existing route modules remain compatible during the transition. New endpoints should
keep route definitions thin and place new request handlers in `controllers/`.

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js**: v20+ (v24 LTS recommended)
- **pnpm**: v10+ (`npm install -g pnpm`)
- **Python**: v3.11 - v3.13
- **PostgreSQL / Supabase**: Supabase connection URL

### 1. Installation
Install all Node.js workspace dependencies:
```bash
pnpm install
```

Set up Python virtual environment for `ml-service`:
```bash
cd ml-service
python -m venv .venv
# Windows:
.venv\Scripts\activate
# Linux/macOS:
source .venv/bin/activate

pip install -r requirements.txt
cd ..
```

### 2. Environment Configuration
Copy `.env.example` to the required service locations:
```bash
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.local.example frontend/.env.local
```

### 3. Database Migration & Seeding
Generate Prisma Client and push schemas to your PostgreSQL/Supabase database:
```bash
pnpm prisma:generate
pnpm prisma:push
pnpm prisma:seed
```

### 4. Running Development Servers
Run frontend and backend concurrently:
```bash
pnpm dev
```

Run Python ML inference service:
```bash
# In ml-service with virtual environment activated:
uvicorn app.main:app --reload --port 8000
```

- **Frontend**: [http://localhost:3000](http://localhost:3000)
- **Backend API**: [http://localhost:5000/api/v1](http://localhost:5000/api/v1)
- **API Health**: [http://localhost:5000/api/v1/health](http://localhost:5000/api/v1/health)
- **ML Service**: [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 🧠 Preserved Machine Learning Models & Capabilities
- **Crop Recommendation**: Calibrated Random Forest model evaluating N, P, K, soil pH, temperature, humidity, rainfall ($100\%$ validation accuracy).
- **Crop Yield Prediction**: Tamil Nadu regional ensemble regressor predicting expected yield (kg/acre and tonnes/ha) across 12 agro-districts ($R^2 = 0.9895$).
- **Soil Health Classifier**: Soil fertility diagnostic model predicting nutrient deficiencies and lime/gypsum remediation.
- **Plant Pathology Engine**: Computer-vision symptom classifier utilizing HSV color segmentation and contour analysis for agricultural pathology diagnosis.
