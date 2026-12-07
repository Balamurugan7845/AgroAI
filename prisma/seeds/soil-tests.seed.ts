import { PrismaClient } from '@prisma/client';
import { deterministicUUID, DeterministicRandom, daysAgo } from './seed-utils';

export async function seedSoilTests(prisma: PrismaClient) {
  console.log('🌱 Seeding Soil Tests (~150) and Soil Analyses...');
  const rng = new DeterministicRandom(505);

  const plots = await prisma.farmPlot.findMany({
    select: { id: true, name: true, farmId: true, soilType: true, farm: { select: { district: true } } },
    orderBy: { id: 'asc' },
    take: 150,
  });

  const soilTests: any[] = [];
  const soilAnalyses: any[] = [];

  for (let i = 0; i < plots.length; i++) {
    const plot = plots[i];
    const testId = deterministicUUID(`soil-test-${plot.id}-${i}`);
    const testedAt = daysAgo(10 + Math.floor(rng.next() * 150));

    const nitrogenKgPerHa = Math.round((140 + rng.next() * 200) * 10) / 10;
    const phosphorusKgPerHa = Math.round((10 + rng.next() * 22) * 10) / 10;
    const potassiumKgPerHa = Math.round((120 + rng.next() * 200) * 10) / 10;
    const ph = Math.round((6.0 + rng.next() * 2.2) * 10) / 10;
    const electricalConductivityDsM = Math.round((0.2 + rng.next() * 1.1) * 100) / 100;
    const organicCarbonPercent = Math.round((0.35 + rng.next() * 0.6) * 100) / 100;
    const soilMoisturePercent = Math.round((14 + rng.next() * 18) * 10) / 10;

    const deficiencies: string[] = [];
    const recommendedTreatments: string[] = [];

    if (nitrogenKgPerHa < 200) {
      deficiencies.push('Nitrogen Deficiency (Low)');
      recommendedTreatments.push('Basal Urea @ 45 kg/acre + Neem cake amendment');
    }
    if (phosphorusKgPerHa < 15) {
      deficiencies.push('Phosphorus Deficiency (Low)');
      recommendedTreatments.push('Single Super Phosphate (SSP) @ 50 kg/acre');
    }
    if (potassiumKgPerHa < 180) {
      deficiencies.push('Potassium Deficiency (Low)');
      recommendedTreatments.push('Muriate of Potash (MOP) @ 25 kg/acre');
    }
    if (ph < 6.5) {
      deficiencies.push('Soil Acidity');
      recommendedTreatments.push('Agricultural lime @ 250 kg/acre');
    } else if (ph > 7.8) {
      deficiencies.push('Soil Alkalinity');
      recommendedTreatments.push('Agricultural gypsum @ 500 kg/acre');
    }

    soilTests.push({
      id: testId,
      farmId: plot.farmId,
      plotId: plot.id,
      testedAt,
      sampleDepthCm: 15.0,
      ph,
      nitrogenKgPerHa,
      phosphorusKgPerHa,
      potassiumKgPerHa,
      organicCarbonPercent,
      electricalConductivityDsM,
      soilMoisturePercent,
      soilType: plot.soilType,
      deficiencies,
      recommendedTreatments,
      labName: `District Soil Testing Laboratory (STL) - ${plot.farm.district}`,
      createdAt: testedAt,
    });

    const nutrientScore = Math.round((6.5 + rng.next() * 3.0) * 10) / 10;
    const conditionStatus = nutrientScore > 8.0 ? 'optimal' : (nutrientScore > 6.5 ? 'moderate' : 'poor');
    const summaryExplanation = `Soil condition is ${conditionStatus} with pH ${ph}. Organic carbon stands at ${organicCarbonPercent}%. Balanced NPK correction recommended for the upcoming sowing cycle.`;
    const analysisId = deterministicUUID(`soil-analysis-${testId}`);

    soilAnalyses.push({
      id: analysisId,
      farmId: plot.farmId,
      soilTestId: testId,
      conditionStatus,
      nutrientScore,
      summaryExplanation,
      deficiencyList: deficiencies,
      fertilizerCorrection: recommendedTreatments,
      organicAmendments: ['Apply Farm Yard Manure (FYM) @ 5 tonnes/acre', 'Incorporate green manure (Daincha / Sunnhemp) prior to main field plowing'],
      createdAt: testedAt,
    });
  }

  await prisma.soilTest.createMany({
    data: soilTests,
    skipDuplicates: true,
  });

  await prisma.soilAnalysis.createMany({
    data: soilAnalyses,
    skipDuplicates: true,
  });

  console.log(`   ├── ✅ Seeded ${soilTests.length} Soil Test records across demo farm plots`);
  console.log(`   └── ✅ Seeded ${soilAnalyses.length} Agronomic Soil Analyses with NPK & organic recommendations`);
  return { testCount: soilTests.length, analysisCount: soilAnalyses.length };
}
