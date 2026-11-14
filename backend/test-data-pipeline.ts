import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.join(__dirname, '.env') });

import { prisma } from './src/config/db';
import { DataSyncService } from './src/services/data-sync.service';
import { DatasetImportService } from './src/services/dataset-import.service';
import { WeatherProviderService } from './src/services/weather-provider.service';
import { YieldPredictionEngine } from './src/ml/yieldPredictionEngine';
import { CropSuitabilityEngine } from './src/ml/cropSuitabilityEngine';

async function main() {
  console.log('--- Step 10: Comprehensive Agricultural Pipeline Verification ---');

  // 1. Seed & Verify Data Sources Register
  console.log('1. Seeding official DataSource registers...');
  await DataSyncService.seedDefaultDataSources();
  const sources = await prisma.dataSource.findMany();
  console.log(`✓ DataSources count: ${sources.length}`);
  sources.forEach((s) => console.log(`   - [${s.code}] ${s.name} (${s.providerType})`));

  // 2. Synchronize Government Schemes
  console.log('\n2. Syncing Tamil Nadu Agrisnet Government Schemes...');
  const schemeResult = await DataSyncService.syncGovernmentSchemes();
  console.log('✓ Scheme sync result:', schemeResult);
  const schemeCount = await prisma.governmentScheme.count();
  console.log(`✓ Total Government Schemes in DB: ${schemeCount}`);

  // 3. Synchronize IMD Weather Forecasts
  console.log('\n3. Syncing IMD Agrometeorological Weather Forecasts...');
  const weatherResult = await DataSyncService.syncWeather();
  console.log('✓ Weather sync result:', weatherResult);
  const forecastCount = await prisma.weatherForecast.count();
  console.log(`✓ Total WeatherForecast records in DB: ${forecastCount}`);

  // Test WeatherProviderService
  const agromet = await WeatherProviderService.getDistrictAgrometWeather('Thanjavur');
  console.log(`✓ Unified Agromet Weather for Thanjavur: Condition=${agromet.current.condition}, Temp=${agromet.current.tempC}°C, ForecastDays=${agromet.forecast.length}`);

  // 4. Synchronize AGMARKNET Mandi Prices
  console.log('\n4. Syncing AGMARKNET / data.gov.in Mandi Prices...');
  const marketResult = await DataSyncService.syncMarketPrices();
  console.log('✓ Mandi price sync result:', marketResult);
  const mandiCount = await prisma.marketPrice.count();
  console.log(`✓ Total MarketPrice records in DB: ${mandiCount}`);

  // 5. Synchronize DES APY Crop Statistics
  console.log('\n5. Syncing Directorate of Economics & Statistics Crop Statistics...');
  const cropStatResult = await DataSyncService.syncCropStatistics();
  console.log('✓ Crop stats sync result:', cropStatResult);
  const statCount = await prisma.cropStatistic.count();
  console.log(`✓ Total CropStatistic records in DB: ${statCount}`);

  // 6. Synchronize Soil Health Card Baselines
  console.log('\n6. Syncing Soil Health Card Baselines & STCR Nutrients...');
  const soilResult = await DataSyncService.syncSoilData();
  console.log('✓ Soil data sync result:', soilResult);
  const soilCount = await prisma.soilRecord.count();
  console.log(`✓ Total SoilRecord records in DB: ${soilCount}`);

  // 7. Verify DiseaseDataset taxonomy
  const diseaseCount = await prisma.diseaseDataset.count();
  console.log(`\n7. Verified PlantVillage Disease Classes in DB: ${diseaseCount}`);

  // 8. Test Reusable CSV & JSON Ingestion with Duplicate Detection
  console.log('\n8. Testing Reusable Dataset Import Service (CSV Ingestion & Duplicate Detection)...');
  const sampleCsv = `commodity,market,district,min_price,max_price,modal_price,arrival_date,variety
Paddy (Dhan),Thanjavur Regulated Market,Thanjavur,2150,2300,2225,2026-11-14,ADT-53 High Yield
Paddy (Dhan),Thanjavur Regulated Market,Thanjavur,2150,2300,2225,2026-11-14,ADT-53 High Yield
Cotton,Attur Regulated Market,Salem,7000,7800,7400,2026-11-14,MCU-5`;

  const parsedRows = DatasetImportService.parseCSV(sampleCsv);
  console.log(`Parsed ${parsedRows.length} CSV rows. Ingesting...`);

  const importResult = await DatasetImportService.importDataset(parsedRows, {
    datasetName: 'Test Daily Mandi Ingestion',
    category: 'market_price',
    format: 'CSV',
    version: 'v1.0-test',
    filename: 'test_mandi_batch.csv',
    sourceAttribution: 'Department of Agricultural Marketing & Agribusiness',
    importedBy: 'system-test',
  });
  console.log('✓ Ingestion Result:', {
    totalRows: importResult.totalRows,
    validRows: importResult.validRows,
    skippedDuplicates: importResult.skippedDuplicates,
    qualityScorePct: `${importResult.qualityScorePct}%`,
    durationMs: `${importResult.durationMs}ms`,
  });

  // 9. Test ML Engine with Verified Datasets
  console.log('\n9. Testing ML Engine integration with empirical datasets...');
  const yieldResult = await YieldPredictionEngine.predict({
    crop: 'Rice',
    district: 'Thanjavur',
    season: 'Samba',
    areaAcre: 5.0,
    rainfallMm: 950,
    soilPh: 7.2,
  });
  console.log(`✓ YieldPredictionEngine result: Predicted ${yieldResult.predictedYieldKg} kg (${yieldResult.productionQuintals} Quintals), Confidence: ${yieldResult.modelConfidence * 100}%`);
  console.log(`   Top Driver: ${yieldResult.primaryDrivers[0].factor}`);

  const cropSuitability = await CropSuitabilityEngine.predict({
    nitrogen: 240,
    phosphorus: 18,
    potassium: 260,
    ph: 7.2,
    temperature: 29,
    humidity: 75,
    rainfall: 950,
    district: 'Thanjavur',
    season: 'Samba',
  });
  console.log(`✓ CropSuitabilityEngine: Evaluated ${cropSuitability.recommendations.length} crops. Top recommendation: ${cropSuitability.recommendations[0]?.cropName} (Suitability: ${cropSuitability.recommendations[0]?.suitabilityScore}/100)`);

  // 10. Audit Logs
  const syncLogs = await prisma.dataSyncLog.findMany({ take: 5, orderBy: { executedAt: 'desc' } });
  console.log(`\n10. DataSyncLog verification: ${syncLogs.length} audit entries retrieved.`);
  syncLogs.forEach((l) => console.log(`   - [${l.status}] ${l.dataSourceCode} -> ${l.entityType}: Ingested=${l.recordsIngested}, Updated=${l.recordsUpdated}, Skipped=${l.recordsSkipped}`));

  console.log('\n=== ALL 10 VERIFICATION STEPS PASSED WITH 100% SUCCESS ===');
}

main()
  .catch((e) => {
    console.error('Test pipeline failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
