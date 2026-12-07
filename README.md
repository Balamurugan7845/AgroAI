<div align="center">

# 🌾 AgroAI — Enterprise Precision Agriculture Platform
### *Predict • Recommend • Guide • Grow*

[![Next.js](https://img.shields.io/badge/Next.js-16.4.6-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4+-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Turborepo](https://img.shields.io/badge/Turborepo-Monorepo-EF4444?style=for-the-badge&logo=turborepo&logoColor=white)](https://turbo.build/)
[![Prisma](https://img.shields.io/badge/Prisma-5.22.0-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16_(Supabase)-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)

**AgroAI** is a full-stack Smart Agriculture & Farm Decision Support SaaS platform built for Indian agro-climatic conditions with deep calibration for **Tamil Nadu and the Cauvery Delta region**.

[Web App (`@agroai/web`)](http://localhost:3000) • [API Health (`@agroai/api`)](http://localhost:5000/health/ready) • [API v1](http://localhost:5000/api/v1/health)

</div>

---

## 1. Overview & Core Capabilities

- **Farm, Plot & GIS Land Management**: Multi-farm & plot CRUD, GeoJSON cadastral boundary area calculations, and private Supabase document vault (`Patta`, `Chitta`, `FMB`) with access audit logs.
- **Agronomic & Water Intelligence**: Soil test & ICAR-STCR fertilizer calculations, FAO-56 $ET_0/ET_c$ irrigation advisory & logging (`/api/v1/irrigation`), crop suitability & regional yield engines, and What-If climate/cost simulator.
- **Plant Disease Pathology & Officer Escalation**: `sharp`-based image quality preprocessing, Gemini Vision leaf pathology with TNAU treatment protocols, and automated district agricultural officer email escalation.
- **Market, Harvest & Profit Intelligence**: AGMARKNET (`data.gov.in`) mandi prices, harvest ledger (`/api/v1/harvest`), 8-factor crop budget/expense/sale tracking, and livestock scheme/cost/shed planners.
- **Bilingual (English & Tamil) & Security**: RBAC across 6 roles (`SUPER_ADMIN`, `ADMIN`, `EXPERT`, `CONTENT_MANAGER`, `SUPPORT_STAFF`, `FARMER`), Google OAuth, TOTP 2FA, recovery codes, ElevenLabs Tamil/English TTS, BullMQ/Redis job queue, and tiered rate limiting.

---

## 2. Architecture Diagram

```mermaid
flowchart LR
    Web["apps/web (Next.js 16.4.6 App Router)"] -->|"REST + JWT (/api/v1)"| API["apps/api (Express + TypeScript)"]
    API -->|"Prisma ORM"| DB["PostgreSQL (Supabase / Local)"]
    API -->|"ioredis + BullMQ"| Redis["Redis (Cache, Rate Limit & Jobs)"]
    API -->|"Shared Schemas & Types"| Pkgs["packages/types, utils, validation, config"]
    Web -->|"Shared Types & Utils"| Pkgs
    API -->|"External Providers"| Ext["Gemini Vision, ElevenLabs, AGMARKNET, IMD, Resend"]
```

---

## 3. Monorepo Folder Structure

```text
AgroAI/
├── .github/workflows/        # CI, web-deploy, and api-deploy GitHub Actions
├── apps/
│   ├── api/                  # @agroai/api — Express + TypeScript backend
│   │   ├── data/             # Agricultural CSV/JSON datasets & LLM config
│   │   ├── scripts/          # Operational scripts
│   │   ├── src/              # config, controllers, middleware, ml, models, modules, routes, services, utils, views
│   │   ├── tests/            # Backend unit & integration tests
│   │   └── Dockerfile
│   ├── web/                  # @agroai/web — Next.js 16.4.6 App Router frontend
│   │   ├── public/           # Static assets, icons, manifest
│   │   ├── src/              # app/, components/, lib/
│   │   └── Dockerfile
│   └── mobile/               # Planned React Native / Expo companion client
├── packages/
│   ├── config/               # @agroai/config — Shared TypeScript base preset
│   ├── types/                # @agroai/types — Shared domain & API contracts
│   ├── utils/                # @agroai/utils — Shared agricultural/formatting helpers
│   └── validation/           # @agroai/validation — Shared Zod schemas
├── prisma/                   # Unified Prisma schema, seeds/, backups/, db-ops.ts, seed.ts
├── docs/                     # Architecture, API, database, security & deployment docs
├── .env.example              # Centralized environment variable template
├── .prettierrc               # Shared Prettier configuration
├── docker-compose.yml        # PostgreSQL + @agroai/api + @agroai/web orchestration
├── package.json              # Root Turborepo & workspace scripts
├── pnpm-workspace.yaml       # pnpm workspaces (apps/*, packages/*)
├── tsconfig.base.json        # Root TypeScript compiler defaults
└── turbo.json                # Turborepo pipeline configuration
```

---

## 4. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Monorepo & Tooling** | **pnpm 10+ Workspaces**, **Turborepo 2.x**, **Prettier**, **TypeScript 5.4+** |
| **Frontend (`@agroai/web`)** | **Next.js 16.4.6** (Turbopack, App Router), **React 19.3.0**, **Tailwind CSS v4**, Recharts, Leaflet |
| **Backend (`@agroai/api`)** | **Node.js 20+ LTS**, **Express 4.19**, **Prisma ORM 5.22**, **BullMQ**, **ioredis**, **sharp**, **Zod**, **Helmet** |
| **Database & Storage** | **PostgreSQL 15/16** (Supabase or Docker), **Supabase S3 Private Buckets** |
| **AI & Voice** | In-process TypeScript agronomic engines, **Gemini Vision / LLM**, **ElevenLabs Multilingual TTS** |

---

## 5. Prerequisites

- **Node.js**: `v20+` LTS (or `v22+`)
- **pnpm**: `v10+` (`npm install -g pnpm` or `corepack enable`)
- **PostgreSQL**: Supabase PostgreSQL or local Docker PostgreSQL (`docker compose up -d db`)
- **Redis** *(optional)*: Distributed cache, rate limiting, and persistent BullMQ queues (falls back to in-memory store when unset)

---

## 6. Installation & Environment Setup

```bash
git clone https://github.com/Balamurugan7845/AgroAI.git
cd AgroAI
pnpm install
```

Configure environment files from templates:

```powershell
# Windows PowerShell
Copy-Item .env.example .env
Copy-Item apps\api\.env.example apps\api\.env
Copy-Item apps\web\.env.example apps\web\.env.local
```

```bash
# Linux / macOS
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

> **Security Note:** Never commit `.env` or `.env.local` files, and never expose private keys (`SUPABASE_SERVICE_ROLE_KEY`, `JWT_SECRET`, `GEMINI_API_KEY`) with `NEXT_PUBLIC_`.

---

## 7. Development Commands

```bash
# Run both @agroai/web and @agroai/api in parallel via Turborepo
pnpm dev

# Run individually
pnpm dev:web
pnpm dev:api
```

---

## 8. Database & Prisma Commands

All Prisma artifacts live in the root `prisma/` directory:

```bash
pnpm db:generate    # Generate Prisma Client
pnpm db:migrate     # Run Prisma migrations (prisma migrate dev)
pnpm db:push        # Push schema changes directly (dev)
pnpm db:seed        # Seed development data (blocked in NODE_ENV=production)
pnpm db:studio      # Open Prisma Studio GUI
pnpm db:backup      # Backup database records to prisma/backups/
pnpm db:check       # Verify database record counts
```

---

## 9. Docker Setup

Build and start PostgreSQL, `@agroai/api` (port `5000`), and `@agroai/web` (port `3000`):

```bash
docker compose up --build -d
```

---

## 10. Build, Lint, Typecheck & Testing

```bash
pnpm build          # Build shared packages, @agroai/api, and @agroai/web
pnpm typecheck      # Run TypeScript checks across all workspaces
pnpm lint           # Run lint/typecheck across workspaces
pnpm test           # Run test suites via Turborepo
pnpm format         # Format codebase with Prettier
```

---

## 11. Production Deployment & Troubleshooting

- **Production Deployment**: Set `NODE_ENV=production`, configure `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET` (min 32 chars), `CORS_ORIGINS`, and `NEXT_PUBLIC_API_URL`, then run `pnpm db:generate && pnpm build`. See [docs/deployment.md](docs/deployment.md).
- **Troubleshooting**:
  - *`PrismaClient` not found*: Run `pnpm db:generate`.
  - *Next.js rewrite `undefined/api/:path*` during build*: Ensure `NEXT_PUBLIC_API_URL` is set in `apps/web/.env.local` or your build environment.
  - *Windows `pnpm install` symlink issues*: Run `pnpm install --no-frozen-lockfile` after workspace structural changes.
