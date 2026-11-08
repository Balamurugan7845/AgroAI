# AgroAI Agronomic & Prediction Engine Documentation

## 1. Scientific Calibration Framework

AgroAI utilizes deterministic agronomic equations calibrated to Indian agricultural realities and regional state university protocols rather than black-box approximations.

---

## 2. Core Calculators & Algorithms

### A. Crop Water Demand ($ET_c$) — FAO-56 Penman-Monteith Calibration
Crop water requirements are calculated per plot using:
$$ET_c = K_c \times ET_o$$
Where:
- $ET_o$ is reference crop evapotranspiration derived from agrometeorological sensors (temperature, humidity, solar radiation, wind speed).
- $K_c$ is the crop coefficient across four distinct phenological stages:
  - $K_{c,\text{ini}}$ (Initial stage)
  - $K_{c,\text{mid}}$ (Mid-season / flowering)
  - $K_{c,\text{end}}$ (Maturity / harvesting)

### B. Soil Test Crop Response (STCR) Stoichiometry
Fertilizer recommendations are derived from ICAR-STCR quadratic response equations:
$$\text{Fertilizer Dose } (F_N) = A \times T - B \times S_N$$
$$\text{Fertilizer Dose } (F_P) = C \times T - D \times S_P$$
$$\text{Fertilizer Dose } (F_K) = E \times T - F \times S_K$$
Where:
- $T$ = Target yield in tonnes/ha.
- $S_N, S_P, S_K$ = Available soil test nutrient values (kg/ha).
- $A, B, C, D, E, F$ = Calibrated coefficients for specific soil-crop combinations in the Tamil Nadu Delta & Western Agro-Climatic Zones.

### C. What-If Water Deficit Yield Penalty — FAO-56 Ky Response
Yield reduction under simulated drought stress is determined by:
$$\left(1 - \frac{Y_a}{Y_m}\right) = K_y \times \left(1 - \frac{ET_a}{ET_m}\right)$$
Where:
- $Y_a / Y_m$ is the ratio of actual yield to maximum potential yield.
- $K_y$ is the yield response factor (e.g. 1.25 for Paddy, 0.55 for Finger Millet).

---

## 3. Bilingual AI Voice Assistant (Tamil & English)

- **Edge-TTS Neural Voice**: Supports `ta-IN-PallaviNeural` and `en-IN-NeerjaNeural` with natural phonetics.
- **Thanglish Transliteration Engine**: Translates phonetic Tamil-English inputs (e.g. *"nellu ku evlo urea poda vendum"*) into canonical agronomic intent for precise grounding.
- **RAG Verification**: Queries verified agricultural university guidelines before delivering management recommendations.

