# AgroAI — Comprehensive Demo Credentials & Environment Guide

> **Notice:** This document contains development and staging test credentials only. These accounts are provisioned exclusively in development environments (`APP_ENV=development`) for UI testing, role validation, and demonstrations.

---

## 1. Global Default Password

All demo accounts in this environment are initialized with the following password:

```
DemoFarmer123!
```

> **Security Note:** Passwords are mathematically hashed in the PostgreSQL database using secure Salted Scrypt (`scrypt$<salt>$<hexKey>`), matching the production `AuthService.verifyPassword` routine.

---

## 2. Platform Core Accounts (6 Profiles)

| Role | Email Address | Display Name | Permissions / Scope |
|---|---|---|---|
| **Super Admin** | `superadmin@agroai.org` | AgroAI Root Super Administrator | Full platform administrative control |
| **Admin** | `admin@agroai.org` | AgroAI Senior Administrator | User & Farmer Management, Scheme Registry |
| **Agricultural Expert** | `expert@agroai.org` | Dr. S. Meenakshi Sundaram | Agronomist, Disease Review, Advice |
| **Content Manager** | `content@agroai.org` | R. Kausalya (Editorial) | Scheme Updates, CMS, Advisory Circulars |
| **Support Staff** | `support@agroai.org` | K. Senthil Kumar | Farmer Helpdesk, Ticket Resolution |
| **Farmer (Primary)** | `farmer@agroai.org` | Balamurugan Ramanathan | Farm Owner (Thanjavur, Paddy & Drip) |

---

## 3. Exactly 100 Synthetic Demo Accounts Breakdown

### 👑 Super Admin (1 Account)
| Email Address | Name | District | Language |
|---|---|---|---|
| `superadmin@demo.agroai.local` | Thiru. R. Venkatesh IAS | Chennai HQ | English |

### 🛠️ Platform Administrators (2 Accounts)
| Email Address | Name | Designation | District |
|---|---|---|---|
| `admin01@demo.agroai.local` | Dr. M. Soundararajan | Joint Director of Agriculture | Coimbatore |
| `admin02@demo.agroai.local` | Smt. P. Dhanalakshmi | Agricultural Officer (Admin) | Thanjavur |

### 🔬 Agricultural Experts (5 Accounts)
| Email Address | Name | Specialization | Institution |
|---|---|---|---|
| `expert01@demo.agroai.local` | Dr. K. Ramasamy Ph.D. | Plant Pathology & Disease Diagnostics | ICAR-SBI |
| `expert02@demo.agroai.local` | Dr. S. Meenakshi Sundaram | Soil Science & Nutrient Management | TNAU Coimbatore |
| `expert03@demo.agroai.local` | Er. P. Vignesh M.Tech | Precision Drip & Micro-Irrigation | Agrl Engg Dept |
| `expert04@demo.agroai.local` | Dr. A. Jayakumar | Entomology & Bio-Pesticides | KVK Vridhachalam |
| `expert05@demo.agroai.local` | Dr. N. Hemalatha | Horticultural Crops & Post-Harvest | HCRI Periyakulam |

### 📝 Content Managers (2 Accounts)
| Email Address | Name | Desk |
|---|---|---|
| `content01@demo.agroai.local` | R. Kausalya | Agri-Circulars & Schemes Editorial |
| `content02@demo.agroai.local` | S. Ilavazhagan | Uzhavan Tamil Content Lead |

### 🎧 Support Staff (2 Accounts)
| Email Address | Name | Support Area |
|---|---|---|
| `support01@demo.agroai.local` | K. Senthil Kumar | Delta Helpdesk & Scheme Facilitation |
| `support02@demo.agroai.local` | M. Kavitha | Kisan Call Center Triage |

### 🌾 Demo Farmers (88 Accounts across 15 Tamil Nadu Districts)
Accounts follow the format: `farmer001@demo.agroai.local` through `farmer088@demo.agroai.local`.

| Email | District | Representative Land Area | Primary Soil & Water Source |
|---|---|---|---|
| `farmer001@demo.agroai.local` | Thanjavur | 4.8 Acres | Alluvial • Cauvery Canal & Borewell |
| `farmer002@demo.agroai.local` | Tiruvarur | 6.2 Acres | Clay Loam • Canal Irrigation |
| `farmer003@demo.agroai.local` | Nagapattinam | 3.5 Acres | Coastal Alluvial • Rainfed / Filter Point |
| `farmer004@demo.agroai.local` | Mayiladuthurai | 5.0 Acres | Clay Loam • Cauvery Delta Canal |
| `farmer005@demo.agroai.local` | Salem | 7.5 Acres | Red Sandy Loam • Open Well / Borewell |
| `farmer006@demo.agroai.local` | Erode | 8.2 Acres | Black Cotton Soil • Lower Bhavani Project (LBP) |
| `farmer007@demo.agroai.local` | Coimbatore | 10.4 Acres | Red Loam • Deep Borewell with Drip |
| `farmer008@demo.agroai.local` | Madurai | 4.2 Acres | Sandy Loam • Vaigai Canal & Tank |
| `farmer009@demo.agroai.local` | Dindigul | 3.8 Acres | Red Porous Loam • Drip Fertigation |
| `farmer010@demo.agroai.local` | Villupuram | 5.5 Acres | Sandy Clay Loam • Borewell |
| `farmer011@demo.agroai.local` | Tirunelveli | 6.0 Acres | Alluvial Clay • Thamirabarani River Basin |
| `farmer012@demo.agroai.local` | Dharmapuri | 3.2 Acres | Red Gravelly Loam • Rainfed Farm Pond |
| `farmer013@demo.agroai.local` | Theni | 4.5 Acres | Fertile Alluvial • Mullaperiyar Waterway |
| `farmer014@demo.agroai.local` | Trichy | 5.8 Acres | Alluvial Loam • Cauvery Pullambadi Canal |
| `farmer015@demo.agroai.local` | Virudhunagar | 3.0 Acres | Black Cotton Soil • Dryland Rainfed Tank |
| *... (farmer016 to farmer088)* | *Districts cycled evenly* | *0.5 to 12.0 Acres* | *Mixed Agro-climatic parameters* |

---

## 4. Key Platform Master Data Summary

- **Users in Database:** 106 total (6 Core + 100 Demo)
- **Farms & Plots:** 120 Farms with cadastral GPS centroids, 220 Plots (Area $\le$ Farm Total Area)
- **Agronomic Crops:** 22 Master Crops (Paddy, Cotton, Sugarcane, Maize, Groundnut, Ragi, Turmeric, Black Gram, Green Gram, Red Gram, Coconut, Banana, Tomato, Onion, Brinjal, Chilli, Tapioca, Sesame, Sunflower, Sorghum, Pearl Millet, Bhendi)
- **High-Yield Varieties:** 46 Varieties (CR 1009 Sub 1, CO 51, Co 86032, VBN 8, Grand Naine, Shivam F1, etc.)
- **Government Schemes:** 22 Central & Tamil Nadu Schemes (PM-KISAN, PMFBY, PMKSY, KCC, Soil Health Card, AIF, SMAM, PKVY, MIDH, TN Millet Mission, etc.) with 430 Eligibility Mappings
- **Market Prices:** 2,000 Synthetic Historical Price Records spanning 10 Mandis (Koyambedu, Madurai, Thanjavur, Erode, Trichy, Salem, Tirunelveli, Coimbatore, Oddanchatram, Villupuram)
- **Soil Health:** 150 Tests & 150 Analyses with NPK, EC, pH, and tailored micronutrient correction plans
- **Machine Learning Telemetry:** 250 Crop Recommendations, 200 Yield Predictions, 100 Disease Detections
- **Operational Data:** 500 Diary Activities, 500 Expenses, 250 Inventory Items, 370 Weather Records, 300 Notifications, 50 Consultations, 100 Community Discussions
- **Total Records:** 6,942 records across all 37 database tables

