# ⚙️ AgroAI Backend — REST API, ML Engine & Database Services

<div align="center">

[![Node.js](https://img.shields.io/badge/Node.js-20_LTS-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.19-black?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4+-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5.22.0-2D3748?style=flat-square&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16_(Supabase)-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Redis-Distributed_Cache-DC382D?style=flat-square&logo=redis&logoColor=white)](https://redis.io/)
[![Helmet](https://img.shields.io/badge/Helmet-Security_Headers-FF6B6B?style=flat-square)](https://helmetjs.github.io/)

</div>

Enterprise-grade, layered REST API service powering the AgroAI precision agriculture platform with in-process TypeScript ML inference, zero-trust tenant ownership, Redis-backed distributed rate limiting, and administrative RBAC governance.

---

## 🚀 Key Architectural Capabilities

### 1. 🤖 Pure TypeScript ML Inference Engine (`src/ml/`)
- **Zero Python Dependencies**: All machine learning runs in-process natively in TypeScript for maximum throughput and zero external service overhead.
- **Crop Suitability Ensemble (`cropSuitabilityEngine.ts`)**: Evaluates soil N-P-K, pH, precipitation, temperature, and agro-climatic zones.
- **Yield Forecasting Regressor (`yieldPredictionEngine.ts`)**: Calibrated for Tamil Nadu delta districts with confidence bounds and driver explanations.
- **Leaf Pathology Scanner (`diseaseDetectionEngine.ts`)**: Fast CV-based foliage diagnosis with certified TNAU chemical and organic treatment protocols.
- **FAO-56 AWD & ICAR-STCR Calculators (`agronomicCalculators.ts`)**: Evapotranspiration ($ET_0$) water budgeting and stoichiometric fertilizer split schedules.

### 2. 🛡️ Zero-Trust Security & Ownership Verification
- **Privilege Escalation Protection**: Public registrations strictly assign `FARMER` role. Administrative roles can only be granted by verified Super Admins.
- **Resource-Level Tenant Ownership (`src/utils/ownership.ts`)**: Farmers can only read and mutate their own farms, plots, soil tests, expenses, activities, and documents (`farm.userId === req.user.id`).
- **Elimination of Cross-Tenant Fallbacks**: Removed all unconstrained queries; operations without owned resources are rejected with clear 400/403 status codes.
- **Enterprise HTTP Headers**: Configured Helmet with Content Security Policy, frameguard, and dynamic CORS validation matching authorized domains.
- **Correlation ID Tracking**: Every request carries an `X-Request-Id` correlation token through middleware, logger, and error responses.

### 3. ⚡ Route-Specific Distributed Rate Limiting (`src/middleware/rateLimiter.ts`)
Powered by `cacheStore` (distributed Redis with resilient in-memory fallback):
- **Login**: 5 attempts / 15 minutes (`Retry-After: 900`)
- **Registration**: 5 accounts / 1 hour
- **Password Reset**: 3 requests / 1 hour
- **General API**: 100 requests / 15 minutes
- **AI Copilot & Assistant**: 20 queries / 1 minute
- **Crop Prediction**: 30 inferences / 1 minute
- **Yield Prediction**: 30 inferences / 1 minute
- **Disease Detection**: 10 scans / 10 minutes
- **Document Uploads**: 10 uploads / 1 hour
- **Administrative Endpoints**: 100 requests / 15 minutes

### 4. 🗄️ PostgreSQL Database Optimization & 11 Indexes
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

### 5. 🔄 Asynchronous Background Jobs & Caching
- **Background Job Queue (`src/services/jobs.service.ts`)**: Asynchronous worker with exponential backoff retries and idempotency keys to process market price sync and emails.
- **Caching Layer (`src/services/cache.service.ts`)**: In-memory and Redis caching for slow-changing public data (Mandi prices, commodities, government schemes) with automated invalidation.

### 6. 🔐 Advanced Multi-Factor Authentication & Google OAuth (`src/services/`)
- **RFC 6238 TOTP Engine (`totp.service.ts`)**: Time-based one-time password generation and verification with Base32 secret encoding and QR code URI generation.
- **Google OAuth Verification (`google-auth.service.ts`)**: Validates Supabase Google OAuth callbacks and links verified Google emails to existing farmer accounts.
- **Account Security & Session Management (`security.service.ts`)**: Tracks active browser sessions, user-agent details, client IPs, and handles 10 single-use hashed recovery backup codes.
- **Security Audit Logger**: Records authentication attempts, password resets, MFA challenges, and administrative privilege modifications in `SecurityAuditLog`.

### 7. 🌿 Plant Disease Pathology & Officer Escalation (`src/services/disease-escalation.service.ts`)
- **Leaf Image Quality Preprocessing**: Analyzes sharpness, contrast, brightness, and leaf visibility using computer vision algorithms.
- **Disease Detection Model**: Pure TypeScript inference for Paddy Blast, Brown Spot, Sheath Rot, and healthy leaves.
- **Officer Email Escalation**: Automatically sends multi-part HTML emails with leaf image attachments, weather metrics, and farm GPS coordinates to extension officers via `src/services/email.service.ts`.

---

## 📁 Directory Structure

```
backend/
├── src/
│   ├── config/               # Database pool, Redis cache, Zod env validation, Supabase
│   ├── controllers/          # Request controllers with ownership checks
│   ├── middleware/           # JWT auth, RBAC, Rate Limiting, Helmet, Error handler
│   ├── ml/                   # 100% In-Process TypeScript ML Engines (Zero Python)
│   ├── models/               # Domain persistence & database interactions
│   ├── routes/               # Express REST route definitions (/api/v1/...)
│   ├── services/             # Background job queue, Redis cache, email, LLM services
│   ├── utils/                # Structured JSON logger, resource ownership verifier
│   └── server.ts             # Express server entry point with graceful teardown
├── prisma/
│   ├── schema.prisma         # Complete database schema with composite indexes
│   ├── db-ops.ts             # Comprehensive DB operations (backup, check, seed)
│   ├── seed.ts               # Canonical database seed script
│   └── migrations/           # Migration history
├── tests/                    # Automated unit, integration, and security test suite
├── package.json              # Service dependencies and scripts
└── tsconfig.json             # TypeScript compiler configuration
```

---

## 💻 Development & Operational Commands

```bash
# Navigate to backend package
cd backend

# Run development server with live reload (Port 5000)
pnpm dev

# Type-check TypeScript codebase
pnpm typecheck

# Run automated unit, integration, security, and ML tests (9 tests)
pnpm test

# Generate Prisma Client
pnpm prisma:generate

# Push schema changes and indexes to PostgreSQL database
pnpm prisma:push

# Verify database health across all 7,093 records
pnpm db:check

# Create full JSON snapshot backup of the database
pnpm db:backup

# Build TypeScript to production JavaScript
pnpm build

# Start production server
pnpm start
```

---

## 📡 Key API Endpoints

| Endpoint | Method | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `/health/live` | `GET` | Immediate liveness health probe | No |
| `/health/ready` | `GET` | Readiness probe (checks PostgreSQL latency & Redis status) | No |
| `/api/v1/health` | `GET` | API platform version and status | No |
| `/api/v1/auth/login` | `POST` | Authenticate user & return JWT (Rate limited: 5/15m) | No |
| `/api/v1/auth/register` | `POST` | Register farmer account (Rate limited: 5/1h) | No |
| `/api/v1/auth/google` | `POST` | Google OAuth callback & verified account linking | No |
| `/api/v1/auth/mfa/enroll` | `POST` | Request RFC 6238 TOTP QR code & setup key | Yes (Token) |
| `/api/v1/auth/mfa/verify` | `POST` | Verify TOTP code and activate 2FA protection | Yes (Token) |
| `/api/v1/auth/mfa/challenge` | `POST` | Validate 2FA TOTP code or backup recovery code during login | No |
| `/api/v1/auth/sessions` | `GET` / `DELETE` | List and revoke active device sessions | Yes (Token) |
| `/api/v1/auth/security-settings` | `GET` / `PUT` | Retrieve or update user security & 2FA toggles | Yes (Token) |
| `/api/v1/farms` | `GET` | List farmer's owned farms | Yes (Token) |
| `/api/v1/farms/:id` | `GET` | View farm details (Enforces tenant ownership) | Yes (Token) |
| `/api/v1/predictions/crops` | `POST` | Pure TypeScript crop suitability ML inference | Optional |
| `/api/v1/predictions/yield` | `POST` | Pure TypeScript yield forecasting ML inference | Optional |
| `/api/v1/predictions/disease-detect` | `POST` | Computer vision leaf pathology diagnosis | Optional |
| `/api/v1/disease/escalate` | `POST` | Escalate disease diagnosis to Agricultural Officer with email attachment | Yes (Token) |
| `/api/v1/documents/upload` | `POST` | Upload land document to secure vault | Yes (Token) |
| `/api/v1/market/prices` | `GET` | AGMARKNET live Mandi rates across Tamil Nadu | No |
| `/api/v1/market/trends` | `GET` | 30-Day Modal price historical trend pattern | No |
| `/api/v1/market/arbitrage` | `GET` | Mandi transport net realization & alternative markets | No |
| `/api/v1/admin/page-density` | `GET` / `PUT` | Configure responsive column and page density limits | Yes (`ADMIN`) |
| `/api/v1/schemes` | `GET` | Verified government agricultural schemes directory | No |
| `/api/v1/admin/*` | `*` | Platform governance, user directory, audit trails | Yes (`ADMIN`) |
