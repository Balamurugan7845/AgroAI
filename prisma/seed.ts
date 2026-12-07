import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import path from 'path';

// Load API .env or root .env
dotenv.config({ path: path.join(__dirname, '../apps/api/.env') });
dotenv.config({ path: path.join(__dirname, '../.env') });

import { seedRoles } from './seeds/roles.seed';
import { seedPermissions } from './seeds/permissions.seed';
import { seedUsers } from './seeds/users.seed';
import { seedFarmerProfiles } from './seeds/farmer-profiles.seed';
import { seedExpertProfiles } from './seeds/experts.seed';
import { seedCrops } from './seeds/crops.seed';
import { seedFarmsAndPlots } from './seeds/farms.seed';
import { seedSchemes } from './seeds/schemes.seed';
import { seedMarketPrices } from './seeds/market-prices.seed';
import { seedSoilTests } from './seeds/soil-tests.seed';
import { seedPredictions } from './seeds/predictions.seed';
import { seedProfitAnalysis } from './seeds/profit-analysis.seed';
import { seedWeatherData } from './seeds/weather.seed';
import { seedExpenses } from './seeds/expenses.seed';
import { seedInventory } from './seeds/inventory.seed';
import { seedFarmActivities } from './seeds/activities.seed';
import { seedNotifications } from './seeds/notifications.seed';
import { seedConsultations } from './seeds/consultations.seed';
import { seedCommunity } from './seeds/community.seed';
import { seedMLModels } from './seeds/models.seed';
import { seedDatasetRegistry } from './seeds/datasets.seed';
import { seedCMS } from './seeds/cms.seed';
import { seedLivestock } from './seeds/livestock.seed';
import { seedFertilizerManagement } from './seeds/fertilizers.seed';

const prisma = new PrismaClient();

export async function main() {
  const startTime = Date.now();
  console.log('================================================================');
  console.log('   🚜 AGROAI MASTER SEED: PRODUCTION-SAFE COMPREHENSIVE SEEDING');
  console.log('================================================================');

  const appEnv = process.env.APP_ENV || process.env.NODE_ENV || 'development';
  console.log(`Environment: ${appEnv}`);

  if (appEnv === 'production') {
    throw new Error('❌ SAFETY ABORT: Demo database seeding cannot be run in a production environment!');
  }

  try {
    // 1. Roles & Permissions
    console.log('\n[1/12] Initializing Core RBAC Security System...');
    const roleMap = await seedRoles(prisma);
    await seedPermissions(prisma, roleMap);

    // 2. Users (Core Accounts + Exactly 100 Demo Accounts across 6 roles)
    console.log('\n[2/12] Provisioning Platform Identities (100 Demo + Core Users)...');
    await seedUsers(prisma, roleMap);

    // 3. Farmer & Expert Profiles
    console.log('\n[3/12] Provisioning Farmer Profiles, Documents & Expert Profiles...');
    await seedFarmerProfiles(prisma);
    await seedExpertProfiles(prisma);

    // 4. Crops Master Data & High-Yield Varieties
    console.log('\n[4/12] Seeding Agronomic Crop Catalogues & Varieties...');
    await seedCrops(prisma);

    // 5. Farms & FarmPlots
    console.log('\n[5/12] Seeding Farms, Cadastral Data & FarmPlots (~120 Farms, ~200 Plots)...');
    await seedFarmsAndPlots(prisma);

    // 6. Government Schemes & Eligibility
    console.log('\n[6/12] Seeding Central & Tamil Nadu Agricultural Schemes (>= 20)...');
    await seedSchemes(prisma);

    // 7. Mandi Market Prices
    console.log('\n[7/12] Seeding AGMARKNET Synthetic Historical Prices (~2,000 records)...');
    await seedMarketPrices(prisma);

    // 8. Soil Tests & Analyses
    console.log('\n[8/12] Seeding Soil Health Tests & Agronomic Analyses (~150 records)...');
    await seedSoilTests(prisma);

    // 9. Machine Learning Predictions
    console.log('\n[9/12] Seeding Crop Recommendations, Yield Predictions & Disease Detections...');
    await seedPredictions(prisma);

    // 10. Financial Profitability Benchmarks & Weather Telemetry
    console.log('\n[10/12] Seeding Crop Profitability Scenarios & Historical Weather Records...');
    await seedProfitAnalysis(prisma);
    await seedWeatherData(prisma);

    // 11. Farm Operations: Expenses, Inventory, Diary Activities, Harvests, Irrigation
    console.log('\n[11/12] Seeding Operational Diary, Expenses, Inventory & Crop Calendars...');
    await seedExpenses(prisma);
    await seedInventory(prisma);
    await seedFarmActivities(prisma);
    await seedNotifications(prisma);

    // 12. Expert Consultations, Farmer Community, Datasets, ML Models & CMS
    console.log('\n[12/12] Seeding Expert Consultations, Community Posts, Datasets, ML Models & CMS...');
    await seedConsultations(prisma);
    await seedCommunity(prisma);
    await seedMLModels(prisma);
    await seedDatasetRegistry(prisma);
    await seedCMS(prisma);

    // 13. Livestock Herd Management, Benchmarks & Government Schemes
    console.log('\n[13/14] Seeding Livestock Herd, Benchmarks & Applications...');
    await seedLivestock(prisma);

    // 14. Fertilizer Management & Tracking Cockpit (Master Catalogue, Inventories, Applications)
    console.log('\n[14/14] Seeding Fertilizer Management, Crop Cycles & Inventory Cockpit...');
    await seedFertilizerManagement(prisma);

    const durationSec = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log('\n================================================================');
    console.log(`   🎉 COMPLETE AGROAI SEEDING FINISHED IN ${durationSec}s!`);
    console.log('   All 37 PostgreSQL tables seeded with 100% deterministic idempotency.');
    console.log('================================================================\n');
  } catch (error: any) {
    console.error('\n❌ Fatal Error during master seeding:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}
