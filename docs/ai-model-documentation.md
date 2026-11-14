# AgroAI Agronomic & Prediction Engine Documentation

Comprehensive documentation of scientific calibration equations, in-process TypeScript machine learning models, computer vision foliage pathology algorithms, and voice agronomic engines powering AgroAI.

---

## 1. Scientific Calibration Framework

AgroAI combines deterministic agronomic equations calibrated to Indian agricultural realities with an in-process native TypeScript machine learning ensemble. Recommendations adhere to protocols published by the Tamil Nadu Agricultural University (TNAU), the Indian Council of Agricultural Research (ICAR), and the Food and Agriculture Organization (FAO).

---

## 2. Core Agronomic Mathematical Models

### A. Crop Water Demand ($ET_c$) — FAO-56 Penman-Monteith Calibration
Crop water requirements are calculated per plot using:
$$ET_c = K_c \times ET_o$$
Where:
- $ET_o$ is reference crop evapotranspiration derived from agrometeorological parameters (temperature, solar radiation, relative humidity, wind speed).
- $K_c$ is the crop coefficient across four distinct phenological stages:
  - $K_{c,\text{ini}}$ (Initial vegetative stage)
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
- Automatically adjusts for Organic Manure / Farmyard Manure (FYM) mineralization credits.

### C. What-If Water Deficit Yield Penalty — FAO-56 Ky Response
Yield reduction under simulated drought or deficit irrigation is determined by:
$$\left(1 - \frac{Y_a}{Y_m}\right) = K_y \times \left(1 - \frac{ET_a}{ET_m}\right)$$
Where:
- $Y_a / Y_m$ is the ratio of actual yield to maximum potential yield.
- $K_y$ is the yield response factor (e.g. 1.25 for Paddy, 0.55 for Finger Millet).

---

## 3. Pure TypeScript Machine Learning Ensemble (Zero Python Dependencies)

### Architecture
All predictive models run 100% in-process within Node.js (`backend/src/ml/`), eliminating external Python/FastAPI microservices, process boundary overhead, and cross-runtime serialization latency.

### 3.1 AI Crop Suitability Ensemble (`src/ml/cropSuitabilityEngine.ts`)
- **Inputs**: Soil Nitrogen (N), Phosphorus (P), Potassium (K), Soil pH, Ambient Temperature (°C), Relative Humidity (%), Annual/Seasonal Precipitation (mm), and Agro-Ecological Zone.
- **Ensemble Methodology**: Weighted voting ensemble combining multi-class decision trees, heuristic boundary constraints, and ecological suitability matrices.
- **Outputs**: Top-ranked crop candidates, suitability percentage scores (0-100%), limiting soil/climate factors, and expected risk profiles.

### 3.2 AI Regional Yield Regressor (`src/ml/yieldPredictionEngine.ts`)
- **Inputs**: Crop species, seed variety, district agro-climate, sowing date, irrigation method, soil test fertility levels, and fertilizer dosage.
- **Model Calibration**: Calibrated against 10-year historical district yield datasets from the Directorate of Economics and Statistics (DES) for Tamil Nadu delta districts (Thanjavur, Tiruvarur, Nagapattinam, Cuddalore, Tiruchirappalli).
- **Outputs**: Expected yield (quintals/acre and tonnes/hectare), lower and upper 90% confidence bounds, and primary yield-limiting driver explanations.

---

## 4. Computer Vision Leaf Pathology & OpenCV Image Preprocessing

### 4.1 OpenCV Image Quality Preprocessing (`src/services/disease-escalation.service.ts`)
Before executing disease classification, the uploaded leaf photo undergoes pre-flight quality validation:
- **Sharpness & Blur Detection**: Computes the Laplacian variance across the image. Low-variance images (< 100 threshold) are flagged as blurry, prompting the farmer to retake the photo.
- **Brightness & Exposure Analysis**: Evaluates average luminance histogram distribution to identify severely underexposed (< 40) or overexposed (> 220) captures.
- **Contrast & Dynamic Range**: Measures standard deviation of pixel intensities to ensure distinct lesion boundaries.
- **Leaf Mask & Visibility**: Isolates green/chlorophyll HSV color ranges (`H: 35-85`) to confirm that foliage occupies at least 25% of the frame area.

### 4.2 Disease Classification Engine
- **Supported Pathologies**:
  - Paddy Blast (*Magnaporthe oryzae*)
  - Brown Spot (*Bipolaris oryzae*)
  - Sheath Rot (*Sarocladium oryzae*)
  - Bacterial Leaf Blight (*Xanthomonas oryzae*)
  - Healthy Foliage Baseline
- **Outputs**: Pathogen identification, diagnostic confidence score (0-100%), disease severity stage (Early / Moderate / Severe), and certified TNAU chemical and bio-fungicide treatment protocols.

---

## 5. Agricultural Extension Officer Escalation Pipeline

When disease severity is critical or when a farmer requests human specialist confirmation:
1. **Automated Escalation Dispatch**: The system packages the diagnosis into an escalation dossier.
2. **Contextual Enrichment**: Automatically queries local micro-climate agromet data (current temperature, humidity, rainfall probability) and retrieves farm plot survey details and crop variety.
3. **Multi-Part Email Notification**: Dispatches an HTML notification email to the assigned block/district Agricultural Extension Officer containing:
   - High-resolution leaf photo attachment.
   - Micro-climate weather telemetry.
   - Plot GPS coordinates and survey numbers.
   - Farmer contact details and reported symptom duration.
4. **Officer Dialogue Tracking**: Officer replies and recommendations are linked back to the disease case in AgroAI, notifying the farmer via in-app alerts and SMS.

---

## 6. Bilingual AI Voice Assistant (Tamil & English)

- **Edge-TTS Neural Voice**: Supports `ta-IN-PallaviNeural` and `en-IN-NeerjaNeural` with natural phonetics.
- **Thanglish Transliteration Engine**: Translates phonetic Tamil-English inputs (e.g. *"nellu ku evlo urea poda vendum"*) into canonical agronomic intent for precise grounding.
- **RAG Verification**: Queries verified agricultural university guidelines before delivering management recommendations.
- **Zero-Hallucination Guardrails**: Prohibits extrapolation of unverified chemical pesticide doses or dates.
