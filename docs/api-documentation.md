# AgroAI REST API Documentation

All endpoints are versioned with the base path:
`http://localhost:8000/api/v1`

Interactive Swagger OpenAPI UI: `http://localhost:8000/docs`
ReDoc Interactive Documentation: `http://localhost:8000/redoc`

---

## 1. Authentication
- `POST /auth/register`: Create farmer account (`email`, `password`, `full_name`, `phone_number`, `preferred_language`)
- `POST /auth/login`: Authenticate and obtain JWT Bearer Token (`email`, `password`)
- `GET /auth/me`: Retrieve profile of currently authenticated user
- `POST /auth/logout`: Terminate session

## 2. Farm Management
- `GET /farms`: List all farms owned by the user
- `POST /farms`: Register a new farm (`name`, `total_area`, `area_unit`, `water_source`, `irrigation_method`, `state`, `district`)
- `GET /farms/{farm_id}`: Retrieve farm details and plot count
- `PATCH /farms/{farm_id}`: Update farm details and auto-recalculate canonical square meters
- `DELETE /farms/{farm_id}`: Delete farm and cascade delete child plots/plans

## 3. Plot Management
- `GET /farms/{farm_id}/plots`: List all plots under a farm
- `POST /farms/{farm_id}/plots`: Create a plot (`name`, `area`, `area_unit`, `soil_type`, `growth_stage`)
- `GET /plots/{plot_id}`: Retrieve specific plot details
- `PATCH /plots/{plot_id}`: Update plot attributes
- `DELETE /plots/{plot_id}`: Delete plot

## 4. Soil Records & Health
- `POST /plots/{plot_id}/soil-records`: Record lab test results (`ph`, `nitrogen_kg_ha`, `phosphorus_kg_ha`, `potassium_kg_ha`, `organic_carbon_pct`, `soil_moisture_pct`)
- `GET /plots/{plot_id}/soil-records`: Retrieve chronological soil test history

## 5. Crops Reference Catalog
- `GET /crops`: List all verified crops with FAO-56 and STCR parameters
- `GET /crops/{crop_id}`: Get detailed agronomic profile

## 6. Cultivation Planning
- `POST /planning/assess-suitability`: Multi-factor crop suitability check
- `POST /planning/generate`: Generates complete personalized cultivation plan with stage calendar, water estimates, nutrient splits, and sustainability rating
- `GET /planning/{plan_id}`: Retrieve cultivation plan
- `PATCH /planning/{plan_id}`: Update plan status (draft, active, completed)
- `GET /farms/{farm_id}/plans`: List plans for a farm

## 7. Resource Estimators
- `POST /resources/water-estimate`: Standalone FAO-56 Penman-Monteith crop water calculator
- `POST /resources/nutrient-estimate`: Standalone STCR fertilizer recommendation calculator
- `GET /plots/{plot_id}/resource-history`: Historical resource estimates

## 8. Weather & Alerts
- `GET /weather/current`: Real-time weather and 7-day forecast with automated agricultural alerts
- `GET /weather/forecast`: 7-day forecast for given coordinates

## 9. Calendar Activities
- `GET /plans/{plan_id}/calendar`: Retrieve chronological agricultural activity sequence
- `PATCH /activities/{activity_id}`: Mark activity completed, rescheduled, or skipped

## 10. Expenses & Profitability
- `POST /farms/{farm_id}/expenses`: Record input expenses (seeds, fertilizer, labour, etc.)
- `GET /farms/{farm_id}/expenses`: List all farm expenses
- `GET /farms/{farm_id}/profitability`: Detailed profitability analysis, break-even price, and multi-scenario forecast

## 11. Sustainability & Green Skills
- `GET /farms/{farm_id}/sustainability`: Multi-pillar sustainability scorecard and green practice recommendations

## 12. Conversational Assistant
- `POST /assistant/chat`: Grounded, bilingual (English & Tamil) agronomic assistant
