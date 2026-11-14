# AgroAI Deployment & Operations Manual

AgroAI can be deployed using either **Docker Compose** (recommended for production containerization) or **Local Node.js & pnpm workspaces** (for development).

---

## Method 1: Docker Compose (Full Stack Containerized)

1. Ensure Docker Desktop is installed and running.
2. Clone the repository and navigate to the project root:
   ```bash
   git clone https://github.com/Balamurugan7845/AgroAI.git
   cd AgroAI
   ```
3. Launch all containers in detached mode:
   ```bash
   docker compose up --build -d
   ```
4. Access active endpoints:
   - **Frontend Web App**: `http://localhost:3000`
   - **Backend REST API**: `http://localhost:5000/api/v1`
   - **Liveness Health Check**: `http://localhost:5000/health/live`
   - **Readiness Health Check**: `http://localhost:5000/health/ready`
   - **Database (PostgreSQL 16)**: `localhost:5432` (`agroai_db`)

To monitor logs:
```bash
docker compose logs -f
```

To stop containers:
```bash
docker compose down
```

---

## Method 2: Local Developer Run (pnpm Workspaces)

### 1. Prerequisites
- **Node.js**: v20+ LTS
- **pnpm**: v10+ (`npm install -g pnpm`)
- **PostgreSQL Database**: Supabase instance or local PostgreSQL 16

### 2. Environment Configuration
Copy the template files:
```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env.local
```

Ensure `DATABASE_URL` and `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` are populated in `backend/.env`.

### 3. Install Monorepo Dependencies
```bash
pnpm install
```

### 4. Database Schema Sync & Health Check
```bash
# Generate Prisma Client
pnpm --filter @agroai/api run prisma:generate

# Push schema and composite indexes to PostgreSQL
pnpm --filter @agroai/api run prisma:push

# Verify database connection and row integrity
pnpm --filter @agroai/api run db:check
```

### 5. Launch Development Servers
```bash
# Starts both Frontend (:3000) and Backend (:5000) concurrently
pnpm dev
```

### 6. Automated Testing
```bash
# Run unit, integration, ML, and security test suites
pnpm test
```

---

## Production Build & Process Management

### Production Build
```bash
# Build frontend and backend
pnpm build
```

### Starting Production Services via PM2 or Node
```bash
# Backend
cd backend
pnpm start

# Frontend
cd frontend
pnpm start
```

---

## Environment Variables Reference

| Variable | Description | Target Environment |
| :--- | :--- | :--- |
| `NODE_ENV` | `development` / `production` | Backend & Frontend |
| `PORT` | API Server port (Default: `5000`) | Backend |
| `DATABASE_URL` | PostgreSQL connection pool URI with SSL | Backend |
| `DIRECT_URL` | Direct PostgreSQL migration URI | Backend |
| `SUPABASE_URL` | Supabase project endpoint | Backend & Frontend |
| `SUPABASE_ANON_KEY` | Public client token for Supabase client | Frontend |
| `SUPABASE_SERVICE_ROLE_KEY`| Administrative secret for server verification | Backend |
| `JWT_SECRET` | Secret key for signing and verifying user JWTs | Backend |
| `REDIS_URL` | Redis cache & rate-limiting instance URL | Backend |
| `CORS_ORIGIN` | Allowed web origins (e.g. `http://localhost:3000`) | Backend |
| `SMTP_HOST` / `SMTP_PORT` | Transactional email provider for officer escalation | Backend |
| `SMTP_USER` / `SMTP_PASS` | SMTP authentication credentials | Backend |
| `GEMINI_API_KEY` | Optional Google Gemini API key for Voice AI | Backend |
