# AgroAI Deployment & Operations Manual

AgroAI can be deployed using either **Docker Compose** (recommended for production) or **Local Node.js & Python environments** (for developers).

---

## Method 1: Docker Compose (Full Stack with PostgreSQL)

1. Ensure Docker and Docker Compose are installed and running.
2. Clone the repository and navigate to the project root:
   ```bash
   cd "c:\Users\Balamurugan\Desktop\Agro AI"
   ```
3. Start all services in detached mode:
   ```bash
   docker compose up -d --build
   ```
4. Access the applications:
   - **Frontend**: `http://localhost:3000`
   - **Backend API**: `http://localhost:8000`
   - **OpenAPI Documentation**: `http://localhost:8000/docs`
   - **PostgreSQL**: `localhost:5432` (`agroai_user` / `agroai_password`)

---

## Method 2: Local Developer Run (Without Docker)

### Backend (FastAPI + Python 3.11+)

1. Navigate to `backend/`:
   ```bash
   cd backend
   ```
2. Activate the virtual environment:
   - Windows PowerShell:
     ```powershell
     .\.venv\Scripts\Activate.ps1
     ```
   - Linux/macOS:
     ```bash
     source .venv/bin/activate
     ```
3. Run database migrations or launch the application:
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```
   *Note: On first startup, the database tables and verified crops are automatically initialized.*

4. Run the automated test suite:
   ```bash
   pytest app/tests -v
   ```

### Frontend (Next.js 15 + React 19)

1. Open a new terminal and navigate to `frontend/`:
   ```bash
   cd frontend
   ```
2. Run development dev server:
   ```bash
   npm run dev
   ```
   *Frontend starts at `http://localhost:3000`.*

3. Run production build validation:
   ```bash
   npm run build
   ```

---

## Default Demo Credentials

For immediate exploration, a pre-seeded farmer account is ready out of the box:
- **Email**: `farmer@agroai.org`
- **Password**: `farmer123`
*(A "One-Click Demo Login" button is also provided on the login page)*
