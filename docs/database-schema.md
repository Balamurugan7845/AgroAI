# AgroAI Database Schema Design

## 1. Overview
The AgroAI data model is implemented on **PostgreSQL 16 (hosted on Supabase)** using **Prisma ORM 5.22.0**, maintaining strict relational integrity, foreign key cascading, timestamps, and optimized single and composite indexes across 37 tables.

---

## 2. Complete Relational Entity ER Diagram

```
Users (1) ─────────────< (N) Farms (1) ─────────────< (N) Plots (1)
  │                            │                             │
  │                            ├──< WeatherRecords           ├──< SoilRecords
  │                            │                             │
  │                            ├──< Expenses                 └──< CultivationPlans (1)
  │                            │                                   │
  │                            ├──< DiaryEntries                   ├──< FarmActivities
  │                            │                                   ├──< ResourceEstimates
  │                            └──< InventoryItems                 └──< HarvestRecords
  │
  ├── (1)── UserSecuritySettings
  ├──< (N)─ UserSessions
  ├──< (N)─ UserRecoveryCodes
  ├──< (N)─ SecurityAuditLogs
  │
  ├──< FarmerDocuments (1) ────< (N) DocumentAccessLogs
  │
  ├──< ExpertQueries (1) ──────< (N) ExpertResponses
  │
  ├──< DiseaseDetections (1) ──< (N) DiseaseEscalationLogs
  │
  ├──< SavedSchemes >────────── AgriculturalSchemes (1) ─< SchemeApplicationTrackers
  │
  ├──< Notifications
  │
  ├──< AuditLogs
  │
  └──< PredictionRecords
```

---

## 3. Detailed Table Definitions & Fields

### Authentication & Core User Management
#### `users`
- `id` (INT PK, Auto-increment)
- `email` (VARCHAR(255) UNIQUE INDEX)
- `hashed_password` (VARCHAR(255))
- `full_name` (VARCHAR(255))
- `phone_number` (VARCHAR(50))
- `role` (VARCHAR(50): `super_admin`, `admin`, `expert`, `content_manager`, `farmer`, `support`)
- `preferred_language` (VARCHAR(10): `en`, `ta`)
- `is_active` (BOOLEAN DEFAULT TRUE)
- `created_at`, `updated_at` (TIMESTAMP)

#### `user_security_settings` (`UserSecuritySettings`)
- `id` (VARCHAR PK)
- `user_id` (INT UNIQUE FK -> users.id CASCADE)
- `is_two_factor_enabled` (BOOLEAN DEFAULT FALSE)
- `totp_secret` (VARCHAR, Encrypted Base32)
- `totp_verified_at` (TIMESTAMP)
- `email_otp_enabled` (BOOLEAN DEFAULT FALSE)
- `last_password_change` (TIMESTAMP)
- `login_notifications_enabled` (BOOLEAN DEFAULT TRUE)
- `created_at`, `updated_at` (TIMESTAMP)

#### `user_sessions` (`UserSession`)
- `id` (VARCHAR PK)
- `user_id` (INT FK -> users.id CASCADE)
- `token_hash` (VARCHAR UNIQUE)
- `device_name` (VARCHAR)
- `browser` (VARCHAR)
- `operating_system` (VARCHAR)
- `ip_address` (VARCHAR(50))
- `is_active` (BOOLEAN DEFAULT TRUE)
- `last_active_at`, `expires_at`, `created_at` (TIMESTAMP)
- *Index*: `@@index([userId, isActive])`

#### `user_recovery_codes` (`UserRecoveryCode`)
- `id` (VARCHAR PK)
- `user_id` (INT FK -> users.id CASCADE)
- `code_hash` (VARCHAR, SHA-256 Hashed single-use recovery code)
- `is_used` (BOOLEAN DEFAULT FALSE)
- `used_at` (TIMESTAMP)
- `created_at` (TIMESTAMP)
- *Index*: `@@index([userId, isUsed])`

#### `security_audit_logs` (`SecurityAuditLog`)
- `id` (VARCHAR PK)
- `user_id` (INT FK -> users.id CASCADE)
- `action` (VARCHAR(100): `LOGIN_SUCCESS`, `OAUTH_LOGIN`, `MFA_VERIFIED`, `SESSION_REVOKED`, etc.)
- `status` (`SUCCESS`, `FAILURE`)
- `ip_address` (VARCHAR(50))
- `user_agent` (TEXT)
- `metadata` (JSON)
- `timestamp` (TIMESTAMP)
- *Index*: `@@index([userId, action, timestamp])`

### Farmer Land & Crop Assets
#### `farms`
- `id` (INT PK)
- `user_id` (INT FK -> users.id CASCADE)
- `name` (VARCHAR(255))
- `location_name` (VARCHAR(255))
- `state`, `district`, `locality` (VARCHAR(100))
- `latitude`, `longitude` (FLOAT)
- `total_area` (FLOAT)
- `area_unit` (VARCHAR(20): `acre`, `hectare`, `sq_meter`, `cent`, `guntha`)
- `area_in_sqm` (FLOAT, Canonical Unit)
- `water_source` (VARCHAR(100): `borewell`, `canal`, `river`, `rainfed`, `open_well`)
- `irrigation_method` (VARCHAR(100): `drip`, `sprinkler`, `furrow`, `flood`, `basin`)

#### `plots`
- `id` (INT PK)
- `farm_id` (INT FK -> farms.id CASCADE)
- `name` (VARCHAR(255))
- `area`, `area_unit`, `area_in_sqm` (FLOAT)
- `soil_type` (VARCHAR(100): `clay`, `loam`, `clay_loam`, `sandy_loam`, `red_sandy`, `black_cotton`, `alluvial`)
- `current_crop`, `current_crop_variety` (VARCHAR(100))
- `growth_stage` (VARCHAR(50))
- `current_soil_moisture_pct` (FLOAT)

#### `crops`
- `id` (INT PK)
- `name` (VARCHAR(100) UNIQUE)
- `scientific_name`, `tamil_name` (VARCHAR(150))
- `category` (`cereal`, `pulse`, `oilseed`, `cash_crop`, `vegetable`, `fruit`)
- `season`, `duration_days` (INT)
- `kc_initial`, `kc_mid`, `kc_late` (FLOAT, FAO-56 crop coefficients)
- `ideal_ph_min`, `ideal_ph_max` (FLOAT)
- `stcr_fn_a`, `stcr_fn_b`, `stcr_fp_a`, `stcr_fp_b`, `stcr_fk_a`, `stcr_fk_b` (FLOAT, STCR constants)

#### `soil_records`
- `id` (INT PK)
- `plot_id` (INT FK -> plots.id CASCADE)
- `test_date` (TIMESTAMP)
- `ph` (FLOAT)
- `nitrogen_kg_ha`, `phosphorus_kg_ha`, `potassium_kg_ha` (FLOAT)
- `organic_carbon_pct`, `electrical_conductivity`, `soil_moisture_pct` (FLOAT)

#### `cultivation_plans`
- `id` (INT PK)
- `plot_id` (INT FK -> plots.id CASCADE)
- `crop_name`, `season` (VARCHAR(100))
- `start_date`, `expected_harvest_date` (DATE)
- `target_yield_tonnes_per_ha` (FLOAT)
- `estimated_water_requirement_m3` (FLOAT)
- `estimated_cost_inr`, `estimated_profit_inr` (FLOAT)

---

### Secure Farmer Document Vault
#### `farmer_documents`
- `id` (INT PK)
- `user_id` (INT FK -> users.id CASCADE)
- `farm_id` (INT FK -> farms.id SET NULL)
- `category` (VARCHAR(50): `identity`, `land`, `bank`, `agricultural`, `eligibility`, `other`)
- `document_type` (VARCHAR(100): `aadhaar`, `patta_chitta`, `adangal`, `fmb_sketch`, `bank_passbook`, etc.)
- `title` (VARCHAR(255))
- `file_name`, `file_path`, `mime_type` (VARCHAR)
- `file_size_bytes` (INT)
- `document_number_masked` (VARCHAR(100): e.g. `XXXX-XXXX-4921`)
- `is_verified` (BOOLEAN DEFAULT TRUE)
- `extracted_ocr_data` (JSON)
- `notes` (TEXT)
- `created_at`, `updated_at` (TIMESTAMP)

#### `document_access_logs`
- `id` (INT PK)
- `document_id` (INT FK -> farmer_documents.id CASCADE)
- `user_id` (INT FK -> users.id)
- `access_type` (VARCHAR(50): `view`, `download`, `share_scheme`, `delete`)
- `ip_address` (VARCHAR(50))
- `user_agent` (VARCHAR(255))
- `timestamp` (TIMESTAMP)

---

### Daily Farm Diary & Input Inventory
#### `diary_entries`
- `id` (INT PK)
- `user_id` (INT FK -> users.id CASCADE)
- `farm_id` (INT FK -> farms.id SET NULL)
- `plot_id` (INT FK -> plots.id SET NULL)
- `entry_date` (DATE)
- `category` (VARCHAR(50): `irrigation`, `fertilizer`, `pest_disease`, `weeding`, `harvest`, `labour`, `general`)
- `title` (VARCHAR(255))
- `crop_name` (VARCHAR(100))
- `hours_spent` (FLOAT)
- `labor_count` (INT)
- `labor_cost` (FLOAT)
- `inputs_cost` (FLOAT)
- `weather_conditions` (VARCHAR(100))
- `notes` (TEXT)
- `tags` (JSON)
- `created_at` (TIMESTAMP)

#### `inventory_items`
- `id` (INT PK)
- `user_id` (INT FK -> users.id CASCADE)
- `farm_id` (INT FK -> farms.id SET NULL)
- `item_name` (VARCHAR(255))
- `category` (VARCHAR(50): `seeds`, `fertilizer`, `pesticide`, `tools`, `equipment`, `other`)
- `unit` (VARCHAR(50): `kg`, `L`, `bags`, `packets`)
- `quantity_on_hand` (FLOAT)
- `reorder_threshold` (FLOAT)
- `unit_cost_inr` (FLOAT)
- `batch_number`, `expiry_date` (VARCHAR)
- `storage_location`, `supplier_name` (VARCHAR)
- `created_at` (TIMESTAMP)

---

### Market Intelligence & Expert Consultation
#### `market_prices`
- `id` (INT PK)
- `commodity_name`, `commodity_name_ta`, `variety` (VARCHAR)
- `market_name`, `district`, `state` (VARCHAR)
- `min_price_per_quintal`, `max_price_per_quintal`, `modal_price_per_quintal` (FLOAT)
- `price_date` (DATE)
- `trend` (VARCHAR(20): `up`, `down`, `stable`)
- `arrivals_in_tonnes` (FLOAT)

#### `expert_profiles`
- `id` (INT PK)
- `user_id` (INT FK -> users.id SET NULL)
- `full_name`, `designation`, `specialization`, `district` (VARCHAR)
- `phone_number` (VARCHAR)
- `is_available` (BOOLEAN)
- `rating` (FLOAT)
- `total_consultations` (INT)

#### `expert_queries`
- `id` (INT PK)
- `user_id` (INT FK -> users.id CASCADE)
- `expert_id` (INT FK -> expert_profiles.id SET NULL)
- `crop_name`, `subject` (VARCHAR)
- `description` (TEXT)
- `photo_url` (VARCHAR)
- `status` (VARCHAR: `open`, `in_review`, `answered`, `closed`)
- `urgency` (VARCHAR: `normal`, `high`, `critical`)

#### `expert_responses`
- `id` (INT PK)
- `query_id` (INT FK -> expert_queries.id CASCADE)
- `expert_id` (INT FK -> expert_profiles.id CASCADE)
- `expert_name` (VARCHAR)
- `recommendation_text` (TEXT)
- `prescribed_treatment`, `preventive_measures` (TEXT)
- `follow_up_days` (INT)

---

### Government Schemes & Application Tracking
#### `agricultural_schemes`
- `id` (INT PK)
- `slug` (VARCHAR(150) UNIQUE)
- `name_en`, `name_ta` (VARCHAR)
- `summary_en`, `summary_ta` (TEXT)
- `department_en`, `department_ta` (VARCHAR)
- `government_level` (`State`, `Central`)
- `state`, `district`, `category` (VARCHAR)
- `benefit_type`, `benefit_details_en`, `benefit_details_ta` (TEXT)
- `eligibility_criteria` (JSON)
- `required_documents` (JSON)
- `application_steps` (JSON)
- `official_source_name`, `official_source_url` (VARCHAR)
- `status` (`draft`, `submitted`, `under_review`, `published`, `archived`)
- `version` (INT)

#### `saved_schemes`
- `id` (INT PK)
- `user_id` (INT FK -> users.id CASCADE)
- `scheme_id` (INT FK -> agricultural_schemes.id CASCADE)
- `saved_at` (TIMESTAMP)

#### `scheme_application_trackers`
- `id` (INT PK)
- `user_id` (INT FK -> users.id CASCADE)
- `scheme_id` (INT FK -> agricultural_schemes.id CASCADE)
- `application_reference_no` (VARCHAR)
- `current_step_index` (INT)
- `status` (`not_started`, `documents_prepared`, `submitted_to_portal`, `under_scrutiny`, `benefit_disbursed`)
- `notes` (TEXT)

---

### Auditing & AI Governance
#### `audit_logs`
- `id` (INT PK)
- `action` (VARCHAR(100): `LOGIN`, `CREATE_FARM`, `UPLOAD_DOC`, `SCHEME_TRANSITION`, etc.)
- `user_id` (INT)
- `user_email` (VARCHAR)
- `resource_type`, `resource_id` (VARCHAR)
- `details` (TEXT)
- `ip_address` (VARCHAR(50))
- `created_at` (TIMESTAMP)

#### `prediction_records`
- `id` (INT PK)
- `user_id`, `farm_id`, `plot_id` (INT)
- `crop_name` (VARCHAR)
- `predicted_yield` (FLOAT)
- `confidence_score` (FLOAT)
- `model_version` (VARCHAR)
- `user_feedback_rating` (INT)
- `actual_observed_yield` (FLOAT)
- `created_at` (TIMESTAMP)
