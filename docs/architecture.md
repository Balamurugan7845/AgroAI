# AgroAI System Architecture & Technical Specifications

## 1. Executive Summary
**AgroAI** is an intelligent, full-stack agricultural decision-support system built to help farmers make data-driven, sustainable cultivation choices. The platform bridges agronomic science (FAO-56 Penman-Monteith crop water modeling, ICAR/TNAU Soil Test Crop Response (STCR) stoichiometric equations) with real-time weather analytics, resource planning, economic modeling, and bilingual (English/Tamil) explainable recommendations.

---

## 2. Architectural Pillars

```
┌────────────────────────────────────────────────────────┐
│                   FRONTEND (Next.js 15)                │
│  - App Router, React 19, TypeScript Strict Mode        │
│  - Tailwind CSS v4, Lucide Icons, Recharts Analytics   │
│  - Bilingual Localization (English & Tamil / தமிழ்)    │
│  - Farm, Plot, Soil, Calendar, Expense Dashboards      │
└───────────────────────────┬────────────────────────────┘
                            │ REST / JSON (JWT Auth)
┌───────────────────────────▼────────────────────────────┐
│                    BACKEND (FastAPI)                   │
│  - Versioned API: /api/v1                              │
│  - Role-Based Access Control (Farmer, Expert, Admin)   │
│  - Input Data Validation (Pydantic v2)                 │
└───────────────────────────┬────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
┌───────────────┐   ┌───────────────┐   ┌───────────────┐
│  AGRONOMIC    │   │  INTEGRATION  │   │  EXPLAINABLE  │
│  ENGINES      │   │  SERVICES     │   │  ASSISTANT    │
│ - Water FAO-56│   │ - Open-Meteo  │   │ - Grounded KB │
│ - STCR NPK    │   │ - Crop Catalog│   │ - Bilingual   │
│ - Suitability │   │ - SQLite /    │   │ - Zero dose   │
│ - Scheduler   │   │   PostgreSQL  │   │   hallucination│
│ - Profit/Loss │   │               │   │               │
└───────────────┘   └───────────────┘   └───────────────┘
```

---

## 3. Core Agronomic Subsystems

### 3.1 Water Balance Engine (FAO-56 Methodology)
- Computes Reference Evapotranspiration ($ET_0$) and Crop Evapotranspiration ($ET_c = K_c \times ET_0$).
- Applies stage-specific crop coefficients ($K_c$ initial, mid, late).
- Calculates USDA Soil Conservation Service Effective Rainfall ($P_e$).
- Evaluates Soil Available Water Capacity (AWC) and root-zone depletion.
- Delivers Net Irrigation Requirements (NIR) and Gross Irrigation Requirements (GIR) based on irrigation method efficiency (Drip 90%, Sprinkler 75%, Furrow/Flood 50-60%).

### 3.2 Nutrient & Fertilizer Engine (STCR Formulations)
- Utilizes targeted yield equations:
  $$F_N = a_N \times T - b_N \times SN$$
  $$F_{P_2O_5} = a_P \times T - b_P \times SP$$
  $$F_{K_2O} = a_K \times T - b_K \times SK$$
- Converts elemental requirements into commercial grade fertilizer quantities:
  - Urea (46% N)
  - DAP (18% N, 46% $P_2O_5$)
  - MOP (60% $K_2O$)
- Automatically accounts for Organic Manure / FYM mineralization credits.
- Computes split applications across Basal, Tillering/Vegetative, and Flowering stages.

### 3.3 Crop Suitability Engine
- Evaluates multi-factor fitness across Soil pH, soil texture, water availability, and agro-climatic season.
- Assigns suitability categories: *Highly Suitable*, *Moderately Suitable*, *Marginally Suitable*, or *High Risk*.
- Highlights limiting agronomic factors and provides remedial management interventions (e.g., lime for acid soils, gypsum for alkali soils).

### 3.4 Phenological Cultivation Scheduler
- Automatically schedules stage-wise agricultural calendar events from sowing date to harvest.
- Covers: Soil Testing, Land Preparation, Basal Fertilization, Sowing, Life Irrigation, Weeding, IPM Scouting, Top-Dressing, Pre-Harvest Withholding, and Harvesting.
- Full bilingual English and Tamil descriptions.
