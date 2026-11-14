# AgroAI Security & Data Governance Architecture

Comprehensive enterprise security specification, cryptographic protocols, multi-factor authentication, tenant isolation, and regulatory data governance for the AgroAI platform.

---

## 1. Authentication & Multi-Factor Security (MFA / 2FA)

### 1.1 Primary Authentication
- **Supabase Auth & JWT**: Authenticated sessions are issued and verified via signed JSON Web Tokens (JWT) adhering to RFC 7519.
- **Google OAuth 2.0 Integration**: Supports federated single sign-on (SSO) via Google Identity Platform integrated with Supabase OAuth. Accounts are linked only when the email is cryptographically verified.
- **Password Security**: Passwords adhere to strict strength requirements (minimum 8 characters, requiring uppercase, lowercase, numbers, and special symbols) and are hashed using salted Argon2 / bcrypt. Plaintext credentials never touch logs, caching layers, or persistent storage.

### 1.2 Multi-Factor Authentication (RFC 6238 TOTP)
- **Time-Based One-Time Password Engine**: Native in-process TOTP engine (`src/services/totp.service.ts`) operating with HMAC-SHA1, 30-second time steps, and a 6-digit verification code window (with +/- 1 step drift compensation).
- **Authenticator App Support**: 100% compatible with Google Authenticator, Microsoft Authenticator, Authy, and 1Password.
- **QR Code & Secret Setup**: Generates standardized `otpauth://totp/...` URIs rendered dynamically as SVG/PNG QR codes alongside a Base32 manual entry setup key.
- **Zero-Bypass Verification Rule**: MFA is never marked enabled until the user successfully submits a valid live verification code.

### 1.3 Emergency Backup Recovery Codes
- **10 Cryptographic Single-Use Codes**: Enrolled users receive 10 randomized 10-character backup codes.
- **SHA-256 Hashing**: Recovery codes are stored in the database exclusively as irreversible SHA-256 hashes (`UserRecoveryCode`).
- **Atomic Invalidation**: When a backup code is redeemed during 2FA challenge login, it is immediately marked as `used: true` with a recorded timestamp, preventing replay attacks.

### 1.4 Active Device & Session Management
- **Session Tracking (`UserSession`)**: Active user logins record user agent, operating system, browser family, and client IP addresses.
- **Remote Session Revocation**: Farmers and administrators can inspect all connected devices in `/settings/security` and terminate unauthorized sessions on demand.

### 1.5 Security Audit Logging (`SecurityAuditLog`)
- Every authentication-related event is immutably logged with user ID, action type, IP address, user agent, and contextual metadata.
- Tracked actions include: `LOGIN_SUCCESS`, `LOGIN_FAILED`, `REGISTER_SUCCESS`, `OAUTH_LOGIN`, `MFA_ENROLLED`, `MFA_VERIFIED`, `MFA_CHALLENGE_SUCCESS`, `MFA_CHALLENGE_FAILED`, `MFA_DISABLED`, `SESSION_REVOKED`, and `PASSWORD_RESET`.

---

## 2. Server-Side Authorization & Multi-Tenancy

### 2.1 Zero-Trust Tenant Ownership Verification (`src/utils/ownership.ts`)
- **Strict Tenant Boundary**: Farmers can only access, query, update, or delete agricultural resources owned by their verified user ID (`farm.userId === req.user.id`).
- **Elimination of Fallbacks**: Removed all unconstrained fallback queries; accessing unowned resources returns HTTP `403 Forbidden` or `404 Not Found`.
- **Cascade Ownership Guarding**: Nested entities (plots, soil tests, crop recommendations, yield forecasts, expenses, farm activities) verify both plot-to-farm and farm-to-user parent chains.

### 2.2 Role-Based Access Control (RBAC)
AgroAI implements a hierarchical 6-role permission matrix:
1. `SUPER_ADMIN`: Complete platform governance, system configuration, database management, and administrative role grants.
2. `ADMIN`: Agricultural schemes oversight, livestock subsidy management, user verification, and ML tournament monitoring.
3. `AGRICULTURAL_EXPERT`: Technical advisory review, plant disease verification, and farmer consultation.
4. `CONTENT_MANAGER`: Bilingual website CMS management, announcements, and knowledge base curation.
5. `SUPPORT_STAFF`: Read-only tenant support, audit review, and helpline ticket resolution.
6. `FARMER`: Primary platform tenant with ownership over farms, land parcels, soil records, and cultivation budgets.

*Note: Public registrations strictly default to `FARMER`. Self-assignment of privileged roles is prevented at the schema, middleware, and database layers.*

---

## 3. Tiered Distributed Rate Limiting & DoS Mitigation

Configured via `src/middleware/rateLimiter.ts` using Redis with an automatic in-memory sliding window fallback:

| Action / Route Category | Maximum Threshold | Window Duration | Header / Failure Action |
| :--- | :--- | :--- | :--- |
| **Authentication Login** | 5 requests | 15 minutes | HTTP 429 (`Retry-After: 900`) |
| **Account Registration** | 5 accounts | 1 hour | HTTP 429 (`Retry-After: 3600`) |
| **Password Recovery** | 3 requests | 1 hour | HTTP 429 (`Retry-After: 3600`) |
| **General REST API** | 100 requests | 15 minutes | HTTP 429 Standard Rate Limit |
| **Voice AI Copilot** | 20 requests | 1 minute | HTTP 429 Token Preservation |
| **Crop Suitability ML** | 30 requests | 1 minute | HTTP 429 Inference Protection |
| **Yield Regressor ML** | 30 requests | 1 minute | HTTP 429 Inference Protection |
| **Leaf Disease Scanner** | 10 scans | 10 minutes | HTTP 429 Image Processing Limiter |
| **Document Vault Upload** | 10 uploads | 1 hour | HTTP 429 Storage Guard |
| **Admin Operations** | 100 requests | 15 minutes | HTTP 429 Governance Guard |

---

## 4. Input Validation & Injection Prevention

- **Zod 3.23 Strict Schema Validation**: Every incoming request payload is validated against strict Zod schemas before reaching business logic controllers. Extraneous fields are stripped.
- **Prisma ORM Prepared Parameterization**: All SQL queries utilize prepared parameterized statements via Prisma Client, eliminating SQL injection vectors.
- **Enterprise HTTP Security (Helmet 8.0)**:
  - Content Security Policy (CSP) blocking unauthorized script injection.
  - X-Frame-Options set to `DENY` to prevent clickjacking.
  - X-Content-Type-Options set to `nosniff`.
  - Referrer-Policy configured to `strict-origin-when-cross-origin`.
- **Dynamic CORS Origin Allowlist**: Requests are checked against verified origins (`CORS_ORIGIN`), rejecting untrusted third-party browser domains.
- **Distributed Correlation Tracing**: Incoming requests receive a unique `X-Request-Id` UUID, propagated through all internal service layers, structured JSON logs, and error responses.

---

## 5. Document Security & Storage Governance

- **Private Storage Buckets**: Farmer land records (Patta, Chitta, FMB survey maps, A-Register extracts) are stored in private Supabase S3 buckets with no public read permissions.
- **Short-Lived Signed URLs**: Download links expire within 15 minutes, preventing link leakage.
- **Document Access Auditing (`DocumentAccessLog`)**: Every view and download operation records the requesting user, timestamp, document ID, and client IP address.
- **Verification Workflow**: Uploaded land records remain flagged as `PENDING_OFFICIAL_VERIFICATION` until certified by authorized agricultural staff.

---

## 6. Secret & Credential Governance

- **Zero Hardcoded Secrets**: All database URLs, Supabase service roles, OAuth client secrets, and API keys are stored strictly in environment files (`.env`).
- **Client/Server Isolation**: Browser-facing bundles only access safe public variables (`NEXT_PUBLIC_*`). All server-side secrets are inaccessible to frontend code.
