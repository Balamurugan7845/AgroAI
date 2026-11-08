# AgroAI Security & Data Governance Architecture

## 1. Authentication & Session Management
- **Password Hashing**: Implemented with `bcrypt` (12 rounds) salted hashing. Plaintext passwords never touch logs or persistent storage.
- **Tokens**: Stateless JSON Web Tokens (JWT) using `HS256` signed with a configurable environment secret key.
- **Token Expiry**: Configured via `ACCESS_TOKEN_EXPIRE_MINUTES` with automatic client revocation.

---

## 2. Server-Side Authorization & Multi-Tenancy
- **Tenant Isolation**: Every database query on farms, plots, soil tests, cultivation plans, and expenses validates the authenticated `user_id`.
- **Role-Based Access Control (RBAC)**:
  - `farmer`: Access and modify only self-owned farm resources.
  - `expert`: View and annotate agricultural recommendations.
  - `admin`: User management and reference catalog oversight.
- **Fail-Safe Checks**: Requests lacking proper ownership credentials return HTTP `403 Forbidden` or `404 Not Found`.

---

## 3. Input Validation & Injection Prevention
- **Pydantic v2 Strong Typing**: All API request bodies pass through strict regex and range validators (e.g. valid geographic coordinates, valid soil pH range 3.0 - 10.0, non-negative numbers).
- **SQLAlchemy ORM Parameterization**: All SQL queries use prepared parameterized statements, eliminating SQL injection vectors.
- **CORS Protection**: Whitelisted origin headers configurable via `CORS_ORIGINS`.
