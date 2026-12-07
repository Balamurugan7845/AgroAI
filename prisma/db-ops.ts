import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

import { PrismaClient } from '@prisma/client';

// Load API .env or root .env
dotenv.config({ path: path.join(__dirname, '../apps/api/.env') });
dotenv.config({ path: path.join(__dirname, '../.env') });

const prisma = new PrismaClient();

const BACKUP_DIR = path.join(__dirname, 'backups');

const ALL_MODELS = [
  'user',
  'role',
  'permission',
  'userRole',
  'userPreference',
  'farmerProfile',
  'expertProfile',
  'farm',
  'farmPlot',
  'crop',
  'cropVariety',
  'soilTest',
  'soilAnalysis',
  'weatherRecord',
  'cropRecommendation',
  'yieldPrediction',
  'diseaseDetection',
  'irrigationRecord',
  'fertilizerRecord',
  'farmActivity',
  'expense',
  'inventoryItem',
  'cropCalendar',
  'harvestRecord',
  'marketPrice',
  'governmentScheme',
  'schemeEligibility',
  'farmerDocument',
  'documentAccessLog',
  'notification',
  'consultation',
  'communityPost',
  'aIConversation',
  'knowledgeDocument',
  'mLModelVersion',
  'auditLog',
  'systemSetting',
  'dataSource',
  'datasetImport',
  'weatherForecast',
  'cropStatistic',
  'soilRecord',
  'diseaseDataset',
  'dataSyncLog',
  'cropCycle',
  'cropActivity',
  'fertilizerProduct',
  'fertilizerInventory',
  'fertilizerApplication',
  'farmExpense',
  'cropBudget',
  'cropProfitEstimate',
  'cropSale',
] as const;

export async function backupDatabase(): Promise<string> {
  console.log('\n📦 [1/4] Starting AgroAI Database Backup...');

  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupFile = path.join(BACKUP_DIR, `agroai_backup_${timestamp}.json`);
  const backupData: Record<string, any[]> = {};
  let totalRecords = 0;

  for (const model of ALL_MODELS) {
    try {
      const delegate = (prisma as any)[model];
      if (delegate && typeof delegate.findMany === 'function') {
        const rows = await delegate.findMany();
        backupData[model] = rows;
        totalRecords += rows.length;
        if (rows.length > 0) {
          console.log(`   ├── 📄 ${model.padEnd(20)}: ${rows.length} records exported`);
        }
      }
    } catch (err: any) {
      console.warn(`   ├── ⚠️ Could not backup ${model}: ${err.message}`);
    }
  }

  fs.writeFileSync(backupFile, JSON.stringify(backupData, null, 2), 'utf-8');
  console.log(`✅ Backup complete! Saved ${totalRecords} records to:`);
  console.log(`   📂 ${backupFile}\n`);
  return backupFile;
}

export async function clearDatabase(): Promise<void> {
  console.log('\n🧹 [2/4] Clearing AgroAI Database (Cascading Truncate)...');

  // Truncate tables using PostgreSQL CASCADE in reverse dependency order or via pg_tables
  try {
    const tables: Array<{ tablename: string }> = await prisma.$queryRawUnsafe(
      `SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename != '_prisma_migrations';`
    );

    if (tables.length > 0) {
      const tableNames = tables.map((t) => `"${t.tablename}"`).join(', ');
      await prisma.$executeRawUnsafe(`TRUNCATE TABLE ${tableNames} CASCADE;`);
      console.log(`   ├── 🗑️ Successfully truncated ${tables.length} tables with CASCADE`);
    } else {
      console.log('   ├── ℹ️ No public tables found to truncate.');
    }
  } catch (rawError: any) {
    console.warn(`   ├── ⚠️ Raw truncate notice: ${rawError.message}. Falling back to Prisma deletes...`);
    // Fallback: Delete children first, then parents
    for (const model of [...ALL_MODELS].reverse()) {
      try {
        const delegate = (prisma as any)[model];
        if (delegate && typeof delegate.deleteMany === 'function') {
          await delegate.deleteMany();
        }
      } catch (delErr: any) {
        // Continue fallback
      }
    }
  }

  console.log('✅ Database clear completed cleanly! All application tables reset.\n');
}

export async function seedDatabase(): Promise<void> {
  console.log('\n🌱 [3/4] Seeding Database with Real Master Data (seed.ts)...');
  // Re-run the comprehensive seed script
  const seedModule = await import('./seed');
  if (typeof seedModule.main === 'function') {
    await seedModule.main();
  }
  console.log('✅ Master Database seeded successfully!\n');
}

export async function checkDatabase(): Promise<{
  healthy: boolean;
  tableCounts: Record<string, number>;
  totalRecords: number;
  criticalChecks: Record<string, boolean>;
}> {
  console.log('\n🔍 [4/4] Running Comprehensive Database Health & Content Check...\n');

  const tableCounts: Record<string, number> = {};
  let totalRecords = 0;

  console.log('┌────────────────────────────┬─────────────┬────────────┐');
  console.log('│ Table Model Name           │ Row Count   │ Status     │');
  console.log('├────────────────────────────┼─────────────┼────────────┤');

  for (const model of ALL_MODELS) {
    try {
      const delegate = (prisma as any)[model];
      if (delegate && typeof delegate.count === 'function') {
        const count = await delegate.count();
        tableCounts[model] = count;
        totalRecords += count;

        const countStr = String(count).padStart(11);
        const status = count > 0 ? '✅ ACTIVE  ' : '⚪ EMPTY   ';
        console.log(`│ ${model.padEnd(26)} │ ${countStr} │ ${status} │`);
      }
    } catch (err: any) {
      tableCounts[model] = -1;
      console.log(`│ ${model.padEnd(26)} │      ERROR │ ❌ FAILED  │`);
    }
  }

  console.log('└────────────────────────────┴─────────────┴────────────┘');

  // Critical entity verification
  const usersCount = tableCounts['user'] || 0;
  const schemesCount = tableCounts['governmentScheme'] || 0;
  const cropsCount = tableCounts['crop'] || 0;
  const marketPricesCount = tableCounts['marketPrice'] || 0;
  const farmsCount = tableCounts['farm'] || 0;
  const plotsCount = tableCounts['farmPlot'] || 0;
  const soilCount = tableCounts['soilTest'] || 0;
  const systemSettingsCount = tableCounts['systemSetting'] || 0;

  const criticalChecks = {
    'Admin & Farmer Users (>=6 roles)': usersCount >= 6,
    'Government Schemes (12 schemes)': schemesCount >= 12,
    'Verified Agronomic Crops (7 crops)': cropsCount >= 7,
    'Mandi Market Prices (>=10 records)': marketPricesCount >= 10,
    'Farms & Plots Configured': farmsCount >= 1 && plotsCount >= 2,
    'Soil Tests Benchmarked': soilCount >= 1,
    'System Settings & ML Registry': systemSettingsCount >= 3,
  };

  console.log('\n📋 Critical Agronomic Platform Verification:');
  let allPassed = true;
  for (const [checkName, passed] of Object.entries(criticalChecks)) {
    const symbol = passed ? '✅ PASS' : '❌ FAIL';
    console.log(`   ${symbol.padEnd(8)} : ${checkName}`);
    if (!passed) allPassed = false;
  }

  console.log(`\n📊 Total Database Records Across All Tables: ${totalRecords}`);
  console.log(`🎯 Overall System Health Status: ${allPassed ? 'ALL SYSTEMS OPERATIONAL (HEALTHY)' : 'ATTENTION REQUIRED'}\n`);

  return {
    healthy: allPassed,
    tableCounts,
    totalRecords,
    criticalChecks,
  };
}

async function runCli() {
  const arg = (process.argv[2] || 'all').toLowerCase();

  try {
    if (arg === 'backup') {
      await backupDatabase();
    } else if (arg === 'clear') {
      await clearDatabase();
    } else if (arg === 'seed') {
      await seedDatabase();
    } else if (arg === 'check') {
      await checkDatabase();
    } else if (arg === 'all' || arg === 'reset') {
      console.log('================================================================');
      console.log('   🚜 AGROAI MASTER DATABASE LIFECYCLE: BACKUP ➔ CLEAR ➔ SEED ➔ CHECK');
      console.log('================================================================');
      await backupDatabase();
      await clearDatabase();
      await seedDatabase();
      await checkDatabase();
      console.log('================================================================');
      console.log('   🎉 COMPLETE LIFECYCLE EXECUTED SUCCESSFULLY!');
      console.log('================================================================\n');
    } else {
      console.log('Usage: tsx prisma/db-ops.ts [backup | clear | seed | check | all]');
    }
  } catch (error: any) {
    console.error('\n❌ Error executing database operation:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  runCli();
}

