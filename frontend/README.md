# 🌾 AgroAI Frontend — Precision AgriTech Client

<div align="center">

[![Next.js](https://img.shields.io/badge/Next.js-16.4.3-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.0-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.3.4-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Turbopack](https://img.shields.io/badge/Turbopack-Ready-blueviolet?style=flat-square)](https://turbo.build/pack)
[![Routes](https://img.shields.io/badge/App_Routes-82_Pages-168653?style=flat-square)](https://nextjs.org/docs/app)
[![WCAG](https://img.shields.io/badge/WCAG_2.1-AAA_Accessible-success?style=flat-square)](https://www.w3.org/WAI/standards-guidelines/wcag/)

</div>

Modern, accessible, bilingual (English & Tamil) Agricultural Decision Support SaaS interface built with **Next.js 16 (App Router with Turbopack)**, **React 19**, **TypeScript**, and **Tailwind CSS v4**.

---

## 🚀 Key Frontend Features

### 1. 🌾 Smart Land & GIS Farm Map (`/land-records`)
- **Document Drag-and-Drop**: Upload Patta, Chitta, FMB sketches, and cadastral survey records.
- **Interactive GIS Map**: Parcel visualization with verified coordinates, satellite/standard toggle, area calculation, and boundary measurements.
- **FMB Digitization**: Georeference survey points and calculate parcel polygons with clear visual separation of estimated vs official boundaries.

### 2. 🐄 Livestock Management & Welfare Hub (`/livestock`)
- Dedicated modules for **Dairy / Cow Farming**, **Goat & Sheep Rearing**, and **Native Country Chicken Farming**.
- **Government Scheme Finder** (`/livestock/schemes`): Searchable directory of Free Milch Cow, Vetri Magalir Goat Rearing, National Livestock Mission, and MGNREGS convergence schemes.
- **Livestock Maintenance Cost Calculator** (`/livestock/calculator`): Detailed input expense modeling (feed, green fodder, deworming, vaccines, labour, shed upkeep) with gross/net profit and break-even calculations.
- **Animal Shed Construction Planner** (`/livestock/shed-planner`): Area requirements and budget estimators based on official animal-welfare guidance.
- **Animal Health Telemetry** (`/livestock/health`): Ear tag IDs, vaccination schedules, deworming alerts, and milk/egg production records.

### 3. 📈 Crop Profit Optimizer & AGMARKNET Rates (`/profit-optimizer`, `/market`)
- Real-time Mandi market rates, price trends, and best market locator across Tamil Nadu.
- 8-factor crop production cost modeling and net profit margin analysis under Conservative, Baseline, and Optimistic scenarios.

### 4. 🧪 Agronomic Intelligence Suite
- **Crop Recommendation** (`/crop-recommendation`): In-process ML ensemble model evaluating N, P, K, soil pH, temperature, humidity, and rainfall.
- **Leaf Disease Scanner** (`/disease-detection`): Computer vision diagnosis isolating healthy vs infected tissue with verified TNAU treatment protocols.
- **Soil Health & STCR** (`/soil-analysis`): ICAR-STCR stoichiometric fertilizer dosage equations for targeted yield thresholds.
- **AWD Smart Water Scheduling** (`/water-management`): FAO-56 dual crop coefficient Penman-Monteith water budgeting.

### 5. 🛡️ Administrator Governance Console (`/admin/*`)
- **Admin Control Center** (`/admin/dashboard`): Platform health, active schemes, and quick actions.
- **Livestock Schemes Governance** (`/admin/livestock`): Add/edit schemes, set eligibility rules, and manage beneficiary applications with officer approval workflows.
- **Website CMS Customizer** (`/admin/cms`): Visual builder for navigation links, sidebar categories, footer columns, and announcement banners.
- **ML Model Tournament** (`/admin/datasets`): Multi-algorithm training and benchmark tournament (Random Forest, XGBoost, LightGBM, SVM, Voting Ensemble) with 1-click production deployment.
- **System Audit Trail** (`/admin/audit-logs`): Full chronological audit log of all administrative actions and security events.
- **Responsive Screen Density Manager** (`/admin/settings`): Configure horizontal columns and vertical page limits across 10 agricultural modules.

### 6. 🔐 Security Control Center & Multi-Factor Auth (`/settings/security`, `/auth/mfa`)
- **Google Sign-In / Sign-Up**: Seamless OAuth authentication via Supabase.
- **Authenticator App (TOTP)**: 2FA enrollment with live QR code and Base32 setup key.
- **Single-Use Recovery Codes**: 10 backup codes with instant copy and download.
- **Device & Active Session Manager**: View connected devices, IPs, and terminate unauthorized sessions remotely.

### 7. 🌿 Plant Disease Scanner & Extension Officer Escalation (`/disease-detection`)
- **OpenCV Quality Check**: Real-time pre-flight analysis of photo sharpness, blur, and lighting.
- **One-Click Officer Escalation**: Send official email escalation reports to agricultural officers with attached leaf photos, GPS plots, and micro-climate details.

### 8. 🌐 Dual Theme & Bilingual Accessibility
- **Dual Display Themes**: 1-click toggle between **White / Nature Green** (light mode) and **Cyber-Agri Forest** (dark mode), calibrated for outdoor sunlight and night visibility.
- **Bilingual Interface**: 1-click toggle between **English** and **Tamil (தமிழ்)** across all 82 routes.
- **Emergency Helpline Bar**: Direct one-tap dials for Kisan Call Centre (`1800-180-1551`) and Veterinary Animal Emergency (`1962`).

---

## 📁 Directory Structure

```
frontend/
├── public/                     # Static assets, brand logo, hero-farm visuals, manifest
│   ├── hero-farm.jpg           # Cauvery Delta paddy sunrise landscape
│   ├── hero-farm.webp          # Optimized WebP hero backdrop
│   ├── logo.png                # AgroAI custom brand logo
│   ├── favicon.ico             # Multi-size browser favicon
│   ├── icon.png                # App icon
│   └── manifest.json           # PWA progressive web app configuration
├── src/
│   ├── app/                    # 82 Next.js App Router pages
│   │   ├── admin/              # Administrator governance suite
│   │   ├── land-records/       # Land document upload & GIS map
│   │   ├── livestock/          # Livestock management & calculators
│   │   ├── profit-optimizer/   # Crop profit optimizer & economics
│   │   ├── dashboard/          # Primary farmer decision cockpit
│   │   └── page.tsx            # High-conversion landing page
│   ├── components/             # Reusable React components
│   │   ├── admin/              # Admin control center headers & modals
│   │   ├── layout/             # Header, Sidebar, Footer, DashboardLayout
│   │   └── ui/                 # Accessible buttons, badges, inputs
│   └── lib/                    # Authentication, i18n, API client, utilities
└── next.config.ts              # Next.js Turbopack configuration & API proxy
```

---

## 💻 Development Commands

```bash
# Navigate to frontend package
cd frontend

# Run development server with Turbopack (Port 3000)
pnpm dev

# Type-check TypeScript codebase
pnpm typecheck

# Run production build
pnpm build

# Start production server
pnpm start

# Run ESLint linter
pnpm lint
```

---

## 🔑 Demo Access & Testing

The web application connects seamlessly to the backend API on port 5000. You can log in using any of the verified demo accounts:
- **Super Admin**: `superadmin@agroai.org` / `Farmer123!`
- **Admin**: `admin@agroai.org` / `Farmer123!`
- **Farmer**: `farmer@agroai.org` / `Farmer123!`
- **Expert**: `expert@agroai.org` / `Farmer123!`
- **Content Manager**: `content@agroai.org` / `Farmer123!`
