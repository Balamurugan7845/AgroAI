# AgroAI Frontend

Modern, accessible, bilingual (English & Tamil) Agricultural Decision Support SaaS interface built with Next.js 15 (App Router), React 19, TypeScript, and Tailwind CSS.

## Features
- **Bilingual Interface**: Seamless instant toggle between English and Tamil (தமிழ்) across all agricultural terms, navigation menus, and AI assistant advice.
- **Agricultural Command Center**: Live stat cards, weather status, active cultivation plans, task completion checklist, and urgent agrometeorological alerts.
- **Farm & Plot Boundary Management**: Register multiple farms and plots with automatic unit conversions across Acres, Hectares, Cents, and Square Metres.
- **Soil Health Diagnostics**: Interactive visual pH indicator spectrum with remediation advice (lime/gypsum) and NPK rating gauges against ICAR standards.
- **Guided Cultivation Planning Wizard**: Formulate plot plans with FAO-56 irrigation demands, commercial fertilizer split schedules, and suitability ratings.
- **Interactive Calendar**: Stage-by-stage task tracking from basal fertilization to harvest with status management (Completed, Pending, In Progress).
- **Agrometeorology Dashboard**: 7-day meteorological forecast cards and agro-advisories for heat stress, downpours, and spray drift hazards.
- **Cultivation Economics Tracker**: Input expense ledger, cost per acre, break-even price per quintal, and 3 risk scenarios (Conservative, Baseline, Optimistic).
- **Green Skills Scorecard**: 4-pillar eco-ratings with actionable agro-ecological conservation practices.
- **AI Agronomist Assistant**: Conversational assistant grounded in farm context with quick suggestion chips and verified research citations.

## Running Locally
```bash
# Navigate to frontend
cd frontend

# Run development server
npm run dev
```
Open `http://localhost:3000` in your browser.

## Production Build
```bash
npm run build
```
Generates a static and server-optimized production bundle.
