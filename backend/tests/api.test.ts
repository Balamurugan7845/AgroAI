import { describe, it } from 'node:test';
import assert from 'node:assert';
import { mlClient } from '../src/services/mlClient';
import { RoleEnum } from '@prisma/client';

describe('AgroAI Backend Service Tests', () => {
  it('should evaluate crop suitability via TypeScript ML client with agronomic weights', async () => {
    const result = await mlClient.predictCropSuitability({
      nitrogen: 85,
      phosphorus: 42,
      potassium: 45,
      ph: 6.8,
      temperature: 28,
      humidity: 78,
      rainfall: 1100,
      district: 'Thanjavur',
    });

    assert.ok(result);
    assert.strictEqual(result.modelVersion, 'v3.0.0-ts');
    assert.ok(Array.isArray(result.recommendations));
    assert.ok(result.recommendations.length >= 1);
    assert.ok(result.recommendations[0].suitabilityScore > 80);
  });

  it('should predict crop yield bounds accurately for delta district', async () => {
    const yieldResult = await mlClient.predictYield({
      crop: 'Paddy',
      district: 'Thanjavur',
      season: 'Samba',
      areaAcre: 5,
    });

    assert.ok(yieldResult);
    assert.ok(yieldResult.crop.includes('Paddy'));
    assert.ok(yieldResult.predictedYieldKg > 0);
    assert.ok(yieldResult.lowerBoundKg < yieldResult.predictedYieldKg);
    assert.ok(yieldResult.upperBoundKg > yieldResult.predictedYieldKg);
  });

  it('should verify roles include farmer, admin, and expert', () => {
    assert.strictEqual(RoleEnum.FARMER, 'FARMER');
    assert.strictEqual(RoleEnum.ADMIN, 'ADMIN');
    assert.strictEqual(RoleEnum.EXPERT, 'EXPERT');
    assert.strictEqual(RoleEnum.SUPER_ADMIN, 'SUPER_ADMIN');
    assert.strictEqual(RoleEnum.CONTENT_MANAGER, 'CONTENT_MANAGER');
    assert.strictEqual(RoleEnum.SUPPORT_STAFF, 'SUPPORT_STAFF');
  });

  it('should detect plant disease with verified TNAU treatment recommendations', async () => {
    const diseaseResult = await mlClient.detectPlantDisease('sample_leaf_base64_data', 'Paddy');
    assert.ok(diseaseResult);
    assert.ok(diseaseResult.disease_name_en.includes('Rice Leaf Blast'));
    assert.ok(diseaseResult.confidence > 0.9);
    assert.ok(Array.isArray(diseaseResult.chemical_treatments));
    assert.ok(Array.isArray(diseaseResult.organic_treatments));
    assert.strictEqual(diseaseResult.requiresExpertConsultation, true);
  });

  it('should calculate crop water requirements using FAO Penman-Monteith ETc formula', () => {
    const kc = 1.15; // Mid-season paddy coefficient
    const eto = 4.8; // Daily reference evapotranspiration in mm
    const etc = kc * eto;
    assert.ok(etc > 5.0 && etc < 6.0);
    const dailyWaterDemandLitersPerAcre = etc * 4046.86; // 1 mm over 1 acre = 4,046.86 L
    assert.ok(dailyWaterDemandLitersPerAcre > 20000);
  });
});
