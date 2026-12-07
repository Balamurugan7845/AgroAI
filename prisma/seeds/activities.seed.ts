import { PrismaClient, ActivityStatus } from '@prisma/client';
import { deterministicUUID, DeterministicRandom, daysAgo } from './seed-utils';

export async function seedFarmActivities(prisma: PrismaClient) {
  console.log('🌱 Seeding Farm Diary Activities (~500), Harvests, Irrigation & Fertilizer Records...');
  const rng = new DeterministicRandom(1111);

  const plots = await prisma.farmPlot.findMany({
    select: { id: true, farmId: true, areaAcre: true },
    orderBy: { id: 'asc' },
  });

  const crops = await prisma.crop.findMany({ select: { id: true, nameEn: true, averageYieldPerAcreKg: true }, orderBy: { id: 'asc' } });

  // 1. FarmActivity (~500)
  const activityTemplates = [
    { type: 'plowing', title: 'Summer Deep Plowing', desc: 'Deep moldboard plowing for subsoil moisture retention and weed root destruction' },
    { type: 'sowing', title: 'Seed Drilling & Inoculation', desc: 'Direct seeding using tractor multi-crop seed drill with Rhizobium culture' },
    { type: 'irrigation', title: 'Scheduled Drip Fertigation', desc: 'Pressure regulated drip irrigation with water-soluble 19:19:19' },
    { type: 'fertilizer', title: 'Basal Granular Fertilizer Application', desc: 'Manual broadcast application of Urea and Di-Ammonium Phosphate' },
    { type: 'pesticide', title: 'Prophylactic Bio-Pesticide Spray', desc: 'Knapsack battery spray with Neem Azadirachtin (10,000 ppm) for leaf folder control' },
    { type: 'weeding', title: 'Manual Cono-Weeding & Aeration', desc: 'Inter-row rotary cono-weeder operation for weed trampling and root aeration' },
    { type: 'harvest', title: 'Combine Harvester Crop Reaping', desc: 'Multi-crop combine harvester reaping and grain bagging at 14% moisture' },
  ];

  const activities: any[] = [];
  const targetCount = 500;

  for (let i = 0; i < targetCount; i++) {
    const plot = plots[i % plots.length];
    const tmpl = activityTemplates[i % activityTemplates.length];
    const id = deterministicUUID(`activity-${plot.id}-${i}`);
    const daysOffset = 2 + (i % 120);
    const activityDate = daysAgo(daysOffset);
    const status: ActivityStatus = i % 10 === 0 ? 'PENDING' : 'COMPLETED';

    activities.push({
      id,
      farmId: plot.farmId,
      plotId: plot.id,
      activityDate,
      activityType: tmpl.type,
      title: tmpl.title,
      description: tmpl.desc,
      labourHours: 6.0,
      costInr: 1200.0,
      status,
      completedAt: status === 'COMPLETED' ? activityDate : null,
      images: i % 5 === 0 ? [`/demo/activities/field_action_${(i % 4) + 1}.jpg`] : [],
      createdAt: activityDate,
    });
  }

  for (let i = 0; i < activities.length; i += 250) {
    const chunk = activities.slice(i, i + 250);
    await prisma.farmActivity.createMany({
      data: chunk,
      skipDuplicates: true,
    });
  }

  // 2. Harvest Records (~100)
  const harvestRecords: any[] = [];
  for (let i = 0; i < 100; i++) {
    const plot = plots[i % plots.length];
    const crop = crops[i % crops.length];
    const id = deterministicUUID(`harvest-${plot.id}-${i}`);
    const harvestDate = daysAgo(10 + (i % 90));
    const yieldKg = Math.round(plot.areaAcre * (crop.averageYieldPerAcreKg || 2500) * (0.9 + rng.next() * 0.2));
    const marketPricePerKg = 24.5;
    const totalRevenueInr = Math.round(yieldKg * marketPricePerKg);

    harvestRecords.push({
      id,
      farmId: plot.farmId,
      harvestDate,
      cropName: crop.nameEn,
      yieldKg: Number(yieldKg),
      marketPricePerKg,
      totalRevenueInr: Number(totalRevenueInr),
      qualityGrade: i % 3 === 0 ? 'Grade A (Premium)' : 'Grade B (Standard)',
      buyerName: 'Cooperative Agricultural Marketing Society',
      createdAt: harvestDate,
    });
  }

  await prisma.harvestRecord.createMany({
    data: harvestRecords,
    skipDuplicates: true,
  });

  // 3. Irrigation Records (~150)
  const irrigationRecords: any[] = [];
  for (let i = 0; i < 150; i++) {
    const plot = plots[i % plots.length];
    const id = deterministicUUID(`irrig-rec-${plot.id}-${i}`);
    const irrigationDate = daysAgo(1 + (i % 60));
    const durationHours = 2.5;
    const waterVolumeLitres = Math.round(durationHours * 60 * 45);

    irrigationRecords.push({
      id,
      farmId: plot.farmId,
      irrigationDate,
      waterVolumeLitres: Number(waterVolumeLitres),
      durationHours,
      method: i % 2 === 0 ? 'Drip Fertigation' : 'Sprinkler Irrigation',
      soilMoistureBefore: 16.5,
      soilMoistureAfter: 28.0,
      notes: 'Automated pressure-regulated drip cycle completed',
    });
  }

  await prisma.irrigationRecord.createMany({
    data: irrigationRecords,
    skipDuplicates: true,
  });

  // 4. Fertilizer Records (~150)
  const fertilizerRecords: any[] = [];
  for (let i = 0; i < 150; i++) {
    const plot = plots[i % plots.length];
    const crop = crops[i % crops.length];
    const id = deterministicUUID(`fert-rec-${plot.id}-${i}`);
    const appliedDate = daysAgo(5 + (i % 75));
    const quantityKg = Math.round(plot.areaAcre * 45);

    fertilizerRecords.push({
      id,
      farmId: plot.farmId,
      appliedDate,
      fertilizerName: i % 2 === 0 ? 'Neem Coated Urea (46% N)' : 'Di-Ammonium Phosphate (DAP)',
      quantityKg: Number(quantityKg),
      targetCrop: crop.nameEn,
      costInr: Number(quantityKg * 14),
      notes: 'Applied during early vegetative tillering stage',
    });
  }

  await prisma.fertilizerRecord.createMany({
    data: fertilizerRecords,
    skipDuplicates: true,
  });

  // 5. Crop Calendars
  for (let i = 0; i < Math.min(20, plots.length); i++) {
    const plot = plots[i];
    const crop = crops[i % crops.length];
    const calId = deterministicUUID(`crop-cal-${plot.farmId}-${i}`);

    await prisma.cropCalendar.upsert({
      where: { id: calId },
      update: {},
      create: {
        id: calId,
        farmId: plot.farmId,
        cropName: crop.nameEn,
        sowingWindow: 'August 15 - September 15',
        irrigationSchedule: [
          { day: 1, action: 'Initial flooding / wetting' },
          { day: 25, action: 'Vegetative irrigation' },
          { day: 65, action: 'Panicle emergence irrigation' },
        ],
        fertilizerSchedule: [
          { day: 1, fert: 'Basal DAP 50kg + MOP 25kg' },
          { day: 30, fert: 'Top dressing Neem Urea 35kg' },
        ],
        harvestExpected: daysAgo(-45),
        notes: 'Standard Samba delta package of practices',
      },
    });
  }

  console.log(`   ├── ✅ Seeded ${activities.length} Farm Activities`);
  console.log(`   ├── ✅ Seeded ${harvestRecords.length} Harvest Records`);
  console.log(`   ├── ✅ Seeded ${irrigationRecords.length} Irrigation Records`);
  console.log(`   └── ✅ Seeded ${fertilizerRecords.length} Fertilizer Records`);
  return {
    activityCount: activities.length,
    harvestCount: harvestRecords.length,
    irrigationCount: irrigationRecords.length,
    fertilizerCount: fertilizerRecords.length,
  };
}
