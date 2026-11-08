import {
  CropSuitabilityEngine,
  CropRecommendationInput,
  YieldPredictionEngine,
  YieldPredictionInput,
  DiseaseDetectionEngine,
  AgronomicCalculators,
} from '../ml';

/**
 * AgroAI Native TypeScript Machine Learning Client
 * Runs in-process on the Node.js/TypeScript stack with zero Python dependencies.
 */
export const mlClient = {
  /**
   * AI Crop Suitability Recommendation Ensemble (TypeScript)
   */
  async predictCropSuitability(params: {
    nitrogen: number;
    phosphorus: number;
    potassium: number;
    ph: number;
    temperature: number;
    humidity: number;
    rainfall: number;
    district?: string;
    season?: string;
  }) {
    return CropSuitabilityEngine.predict(params);
  },

  /**
   * AI Yield Prediction Regressor (TypeScript)
   */
  async predictYield(params: {
    crop: string;
    district: string;
    season: string;
    areaAcre: number;
    rainfallMm?: number;
    temperature?: number;
    soilPh?: number;
    nitrogen?: number;
  }) {
    return YieldPredictionEngine.predict(params);
  },

  /**
   * AI Computer Vision & Pathology Diagnosis Engine (TypeScript)
   */
  async detectPlantDisease(imageData: string, cropHint?: string) {
    return DiseaseDetectionEngine.diagnose(imageData, cropHint);
  },

  /**
   * FAO-56 & ICAR-STCR Mathematical Agronomic Engines (TypeScript)
   */
  calculateEvapotranspiration: AgronomicCalculators.calculateFAO56ET0,
  calculateCropWaterDemand: AgronomicCalculators.calculateWaterRequirement,
  calculateSTCRNutrients: AgronomicCalculators.calculateICARSTCRNutrients,
};
