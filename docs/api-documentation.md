# AgroAI REST API Documentation

All API endpoints are versioned with the base path:
`http://localhost:5000/api/v1`

- **Liveness Health Check**: `http://localhost:5000/health/live`
- **Readiness Health Check**: `http://localhost:5000/health/ready` (PostgreSQL latency & Redis connectivity)
- **API Status**: `http://localhost:5000/api/v1/health`

---

## 1. Authentication & Security (MFA / 2FA / Google OAuth)

### Primary Authentication
- `POST /auth/register`: Register new farmer account (`email`, `password`, `full_name`, `phone_number`, `preferred_language`)
- `POST /auth/login`: Authenticate with email/password and obtain JWT token (`email`, `password`)
- `POST /auth/google`: Verify Google OAuth token, link account, and issue session token (`id_token`, `access_token`)
- `GET /auth/me`: Retrieve profile of currently authenticated user
- `POST /auth/logout`: Invalidate session and client tokens

### Multi-Factor Authentication (2FA)
- `POST /auth/mfa/enroll`: Generate RFC 6238 TOTP enrollment secret, setup URI, and QR code (Requires Auth)
- `POST /auth/mfa/verify`: Verify initial 6-digit TOTP code and activate 2FA protection; returns 10 backup recovery codes (Requires Auth)
- `POST /auth/mfa/challenge`: Validate TOTP code or single-use recovery code during login challenge flow
- `POST /auth/mfa/disable`: Disable 2FA for the account after verifying current password/code (Requires Auth)

### Device & Session Management
- `GET /auth/sessions`: List all active logged-in device sessions with IP, browser, and OS metadata (Requires Auth)
- `DELETE /auth/sessions/:id`: Remotely terminate a specific active device session (Requires Auth)
- `GET /auth/security-settings`: Retrieve 2FA status, recovery code count, and security settings (Requires Auth)
- `PUT /auth/security-settings`: Update security preferences and notification toggles (Requires Auth)

---

## 2. Farm & Land Parcel Management

- `GET /farms`: List all farms owned by the authenticated farmer
- `POST /farms`: Register a new farm (`name`, `total_area`, `area_unit`, `water_source`, `irrigation_method`, `state`, `district`)
- `GET /farms/:id`: Retrieve farm details, soil records, and plot count (Strict tenant ownership verified)
- `PATCH /farms/:id`: Update farm details and recalculate area measurements
- `DELETE /farms/:id`: Cascade delete farm and child plots/records
- `GET /farms/:id/plots`: List all plots belonging to a specific farm
- `POST /farms/:id/plots`: Create a plot (`name`, `area`, `area_unit`, `soil_type`, `growth_stage`)
- `GET /plots/:id`: Retrieve specific plot details
- `PATCH /plots/:id`: Update plot parameters
- `DELETE /plots/:id`: Remove plot

---

## 3. Soil Records & Health Analysis

- `POST /plots/:id/soil-records`: Record laboratory soil test results (`ph`, `nitrogen_kg_ha`, `phosphorus_kg_ha`, `potassium_kg_ha`, `organic_carbon_pct`, `soil_moisture_pct`)
- `GET /plots/:id/soil-records`: Retrieve chronological soil test history for a plot
- `POST /soil/stcr-fertilizer`: Calculate ICAR-STCR stoichiometric fertilizer doses (Urea, DAP, MOP) based on targeted yield

---

## 4. Pure TypeScript Machine Learning Inferences

- `POST /predictions/crops`: Pure TypeScript in-process crop suitability ensemble evaluation (NPK, pH, temperature, rainfall, humidity, agro-ecological zone)
- `POST /predictions/yield`: In-process regional crop yield regressor with confidence intervals and primary yield drivers
- `POST /predictions/disease-detect`: Computer vision leaf pathology scanner isolating lesion patterns and diagnostic confidence

---

## 5. Plant Disease Diagnostics & Officer Escalation

- `POST /disease/analyze`: OpenCV image preprocessing analyzing sharpness, blur detection, brightness, contrast, and leaf visibility
- `POST /disease/diagnose`: Integrated image disease classification with TNAU-verified chemical and organic treatment protocols
- `POST /disease/escalate`: Escalate disease diagnosis to district Agricultural Extension Officer with automated email notification, photo attachments, micro-climate weather, and GPS farm plot details
- `GET /disease/escalation/:id`: Track officer response status and dialogue history

---

## 6. Live Mandi Intelligence & Market Arbitrage

- `GET /market/prices`: Real-time daily AGMARKNET commodity prices across Tamil Nadu APMC markets
- `GET /market/trends?commodity=:name`: 30-Day modal price historical pattern analysis and percentage change
- `GET /market/arbitrage?commodity=:name&quantity=:qty`: Mandi arbitrage calculator estimating net realization after transport costs and statutory cess across alternative markets
- `GET /market/sources`: Provenance status of AGMARKNET, DES, and e-NAM data feeds

---

## 7. Government Schemes & Subsidies Directory

- `GET /schemes`: Filterable database of Central and Tamil Nadu agricultural and livestock welfare schemes
- `GET /schemes/:id`: Detailed eligibility criteria, required documents, financial assistance amount, and application steps
- `POST /schemes/check-eligibility`: Zero-hallucination rule engine evaluating farmer eligibility based on landholding and category

---

## 8. Livestock Management & Calculators

- `GET /livestock/schemes`: Filterable directory of Free Milch Cow, Vetri Magalir Goat Rearing, and National Livestock Mission programs
- `POST /livestock/calculator`: Custom maintenance cost modeling (feed, green fodder, vaccines, deworming, labour, shed upkeep) with gross/net profit and break-even forecasts
- `POST /livestock/shed-planner`: Housing area estimator and budget calculator based on animal-welfare guidelines

---

## 9. Land Records & Document Vault

- `POST /documents/upload`: Upload Patta, Chitta, FMB sketches, and A-register extracts with server-side MIME and size validation (Requires Auth)
- `GET /documents`: List farmer's uploaded land documents
- `GET /documents/:id/download`: Generate short-lived (15-minute) signed URL for private document download with access auditing
- `DELETE /documents/:id`: Remove document from vault

---

## 10. Admin Governance & Screen Alignment Manager

- `GET /admin/stats`: High-level platform statistics (registered farmers, active plots, total acreage, ML inferences)
- `GET /admin/page-density`: Retrieve screen-specific density configurations (columns, item limits, orientation) across all 10 agricultural pages
- `PUT /admin/page-density`: Update and persist responsive column counts and vertical page limits for a target page
- `GET /admin/audit-logs`: Chronological audit trail of all administrative and security actions
- `GET /admin/assistant/config`: Retrieve Voice AI provider configuration (Gemini API / Local Ollama)
- `PUT /admin/assistant/config`: Update Voice AI provider settings and fallback switches
