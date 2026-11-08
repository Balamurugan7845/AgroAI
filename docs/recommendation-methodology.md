# AgroAI Recommendation Methodology

## 1. Core Principles
1. **Explainability**: Every recommendation discloses its formula, assumption inputs, data confidence level, and source citation.
2. **Determinism over Stochastic Output**: Quantitative rates (water volumes, fertilizer bag counts, planting intervals) are calculated strictly by deterministic mathematical engines rather than generative neural tokens.
3. **Graceful Degradation**: When optional inputs (e.g. soil test NPK) are absent, the system flags the missing data, lowers the confidence rating from *High* to *Provisional*, and explains the exact consequence.

---

## 2. Calculation Pipeline

```
Farmer Input (Plot Area, Soil Type, Water Source)
  │
  ├──> Soil Test Evaluation (pH, Available NPK, OC%)
  │      ├─ Acidic / Alkali corrective actions (Lime / Gypsum)
  │      └─ Target yield calibration (STCR equations)
  │
  ├──> Multi-Factor Suitability Scoring (0 - 100)
  │      ├─ Texture match (25%)
  │      ├─ pH tolerance (25%)
  │      ├─ Irrigation assurance (30%)
  │      └─ Seasonal suitability (20%)
  │
  ├──> FAO-56 Water Demand Engine
  │      ├─ ETc = Kc * ET0
  │      ├─ Deduct USDA SCS Effective Rainfall (Pe)
  │      ├─ Deduct Readily Available Water (RAW) from soil moisture
  │      └─ Divide Net Irrigation by Application Efficiency (Drip: 90%, Surface: 50%)
  │
  ├──> Fertilizer Stoichiometry & Split Scheduling
  │      ├─ DAP = Req P / 0.46 (100% Basal)
  │      ├─ Net N = Total N - DAP contribution
  │      ├─ Urea = Net N / 0.46 (25% Basal, 50% Vegetative, 25% Flowering)
  │      └─ MOP = Req K / 0.60 (50% Basal, 50% Flowering)
  │
  └──> Phenological Activity Calendar Generation
         └─ Sowing date + stage durations -> Daily task alerts
```

---

## 3. Crop Economics & Risk Scenarios
Profitability projections present 3 risk scenarios:
- **Conservative (-20% yield, -10% market price)**: Represents severe unseasonal weather, pest incidence, or local market glut.
- **Baseline (100% target yield, standard MSP)**: Represents normal seasonal conditions.
- **Optimistic (+15% yield, +10% price premium)**: Represents favorable monsoon distribution and Grade-A harvest quality.

Projections calculate the **Break-Even Price**:
$$\text{Break-Even Price per Quintal} = \frac{\text{Total Cultivation Cost}}{\text{Expected Yield Quantity (Quintals)}}$$
This equips the farmer with exact pricing thresholds when negotiating farm-gate sales.
