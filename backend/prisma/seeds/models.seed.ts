import { PrismaClient } from '@prisma/client';
import { deterministicUUID } from './seed-utils';

export const ML_MODELS = [
  {
    name: 'AgroAI Crop Recommendation Engine',
    modelType: 'CROP_RECOMMENDATION',
    version: 'v2.4.0',
    accuracyScore: 0.942,
    f1Score: 0.938,
    mae: null,
    datasetName: 'tn_agro_climatic_soil_crop_v4',
    deployedAt: new Date('2026-01-15T00:00:00Z'),
    isActive: true,
  },
  {
    name: 'AgroAI Multi-Crop Yield Predictor',
    modelType: 'YIELD_PREDICTION',
    version: 'v1.8.2',
    accuracyScore: 0.895,
    f1Score: 0.887,
    mae: 1.84, // Quintals error
    datasetName: 'tn_historical_yield_weather_ndvi_2015_2025',
    deployedAt: new Date('2026-02-01T00:00:00Z'),
    isActive: true,
  },
  {
    name: 'Plant Disease Vision Classifier',
    modelType: 'DISEASE_DETECTION',
    version: 'v3.1.0',
    accuracyScore: 0.968,
    f1Score: 0.965,
    mae: null,
    datasetName: 'plantvillage_tn_field_crops_augmented_85k',
    deployedAt: new Date('2026-02-20T00:00:00Z'),
    isActive: true,
  },
  {
    name: 'Mandi Price Time-Series Forecaster',
    modelType: 'PRICE_FORECAST',
    version: 'v2.0.1',
    accuracyScore: 0.912,
    f1Score: 0.908,
    mae: 112.5, // Rs/Qtl error
    datasetName: 'agmarknet_tn_daily_mandis_2018_2026',
    deployedAt: new Date('2026-01-10T00:00:00Z'),
    isActive: true,
  },
  {
    name: 'Nutrient Optimization & Fertilizer Engine',
    modelType: 'FERTILIZER_OPTIMIZER',
    version: 'v1.5.0',
    accuracyScore: 0.931,
    f1Score: 0.926,
    mae: 4.2, // Kg fertilizer variance
    datasetName: 'tnau_crop_nutrient_response_matrix',
    deployedAt: new Date('2026-02-15T00:00:00Z'),
    isActive: true,
  },
];

export async function seedMLModels(prisma: PrismaClient) {
  console.log('🌱 Seeding ML Model Versions (5 items)...');
  let count = 0;

  for (const m of ML_MODELS) {
    const id = deterministicUUID(`ml-model-${m.modelType}-${m.version}`);
    await prisma.mLModelVersion.upsert({
      where: { id },
      update: {
        name: m.name,
        modelType: m.modelType,
        version: m.version,
        accuracyScore: m.accuracyScore,
        f1Score: m.f1Score,
        mae: m.mae,
        datasetName: m.datasetName,
        deployedAt: m.deployedAt,
        isActive: m.isActive,
      },
      create: {
        id,
        name: m.name,
        modelType: m.modelType,
        version: m.version,
        accuracyScore: m.accuracyScore,
        f1Score: m.f1Score,
        mae: m.mae,
        datasetName: m.datasetName,
        deployedAt: m.deployedAt,
        isActive: m.isActive,
      },
    });
    count++;
  }

  console.log(`   └── ✅ Seeded ${count} Active ML Model Versions`);
  return count;
}

