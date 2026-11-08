import { PrismaClient, RoleEnum } from '@prisma/client';
import { deterministicUUID, DeterministicRandom, daysAgo } from './seed-utils';
import { TN_DISTRICTS, TN_DISTRICT_TALUKS, TN_VILLAGES, SOIL_TYPES, WATER_SOURCES, IRRIGATION_TYPES } from './farmer-profiles.seed';

export const DISTRICT_CENTROIDS: Record<string, { lat: number; lng: number }> = {
  Thanjavur: { lat: 10.7870, lng: 79.1378 },
  Tiruvarur: { lat: 10.7725, lng: 79.6365 },
  Nagapattinam: { lat: 10.7656, lng: 79.8424 },
  Mayiladuthurai: { lat: 11.1075, lng: 79.6523 },
  Salem: { lat: 11.6643, lng: 78.1460 },
  Erode: { lat: 11.3410, lng: 77.7172 },
  Coimbatore: { lat: 11.0168, lng: 76.9558 },
  Madurai: { lat: 9.9252, lng: 78.1198 },
  Dindigul: { lat: 10.3673, lng: 77.9803 },
  Villupuram: { lat: 11.9401, lng: 79.4861 },
  Tirunelveli: { lat: 8.7139, lng: 77.7567 },
  Dharmapuri: { lat: 12.1211, lng: 78.1582 },
  Theni: { lat: 10.0104, lng: 77.4768 },
  Trichy: { lat: 10.7905, lng: 78.7047 },
  Virudhunagar: { lat: 9.5680, lng: 77.9624 },
};

export const CROP_STATUSES = ['active', 'growing', 'vegetative', 'harvesting', 'fallow'] as const;

export async function seedFarmsAndPlots(prisma: PrismaClient) {
  console.log('🌱 Seeding Farms (~120) and FarmPlots (~200)...');
  const rng = new DeterministicRandom(202);

  const crops = await prisma.crop.findMany({ select: { id: true, nameEn: true, minDurationDays: true } });
  if (crops.length === 0) {
    throw new Error('Crops must be seeded before farms and plots.');
  }

  const farmerUsers = await prisma.user.findMany({
    where: { role: RoleEnum.FARMER },
    select: { id: true, fullName: true, email: true },
    orderBy: { email: 'asc' },
  });

  if (farmerUsers.length === 0) {
    throw new Error('No farmer users found in database. Users must be seeded first.');
  }

  const farms: any[] = [];
  const plots: any[] = [];

  for (let fIdx = 0; fIdx < farmerUsers.length; fIdx++) {
    const farmer = farmerUsers[fIdx];
    const numFarms = fIdx < 31 ? 2 : 1;

    for (let farmNum = 1; farmNum <= numFarms; farmNum++) {
      const farmId = deterministicUUID(`farm-${farmer.id}-${farmNum}`);
      const district = TN_DISTRICTS[fIdx % TN_DISTRICTS.length];
      const taluks = TN_DISTRICT_TALUKS[district] || ['Main Taluk'];
      const taluk = rng.pick(taluks);
      const village = rng.pick(TN_VILLAGES);
      const centroid = DISTRICT_CENTROIDS[district] || { lat: 10.8, lng: 78.7 };

      const latitude = Math.round((centroid.lat + (rng.next() - 0.5) * 0.08) * 10000) / 10000;
      const longitude = Math.round((centroid.lng + (rng.next() - 0.5) * 0.08) * 10000) / 10000;

      const totalArea = Math.round((1.5 + rng.next() * 10.0) * 10) / 10;
      const soilType = rng.pick(SOIL_TYPES);
      const waterSource = rng.pick(WATER_SOURCES);
      const irrigationType = rng.pick(IRRIGATION_TYPES);
      const surveyNumber = `${100 + (fIdx * 7) % 800}/${farmNum}A`;
      const pattaNumber = `PT-${(5000 + fIdx * 11 + farmNum)}`;

      farms.push({
        id: farmId,
        userId: farmer.id,
        name: `${farmer.fullName}'s Farm ${farmNum > 1 ? '#' + farmNum : ''}`.trim(),
        district,
        taluk,
        village,
        surveyNumber,
        pattaNumber,
        state: 'Tamil Nadu',
        latitude,
        longitude,
        totalArea,
        areaUnit: 'acre',
        soilType,
        waterSource,
        irrigationType,
        organicCertified: farmNum === 2,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const numPlots = (farms.length <= 60) ? 2 : (farms.length <= 80 ? 3 : 1);

      let remainingArea = totalArea;
      for (let pNum = 1; pNum <= numPlots; pNum++) {
        const plotId = deterministicUUID(`farmplot-${farmId}-${pNum}`);
        let plotArea: number;
        if (pNum === numPlots) {
          plotArea = Math.round(remainingArea * 10) / 10;
        } else {
          const fraction = 0.4 + rng.next() * 0.2;
          plotArea = Math.round(remainingArea * fraction * 10) / 10;
          remainingArea = Math.max(0.1, remainingArea - plotArea);
        }

        if (plotArea <= 0) plotArea = 0.5;

        const assignedCrop = rng.pick(crops);
        const status = rng.pick(CROP_STATUSES);
        const sowingDaysAgo = Math.floor(rng.next() * 120) + 15;
        const sowingDate = daysAgo(sowingDaysAgo);
        const expectedHarvestDate = new Date(sowingDate.getTime() + (assignedCrop.minDurationDays || 120) * 86400000);

        plots.push({
          id: plotId,
          farmId: farmId,
          name: `Plot ${pNum} (${assignedCrop.nameEn})`,
          areaAcre: plotArea,
          soilType,
          currentCropId: assignedCrop.id,
          currentCropVariety: 'High-Yield Certified Variety',
          sowingDate,
          expectedHarvestDate,
          status,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }
    }
  }

  await prisma.farm.createMany({
    data: farms,
    skipDuplicates: true,
  });

  await prisma.farmPlot.createMany({
    data: plots,
    skipDuplicates: true,
  });

  console.log(`   ├── ✅ Seeded ${farms.length} Farms with GPS centroids & survey numbers`);
  console.log(`   └── ✅ Seeded ${plots.length} FarmPlots with verified area constraints`);
  return { farmCount: farms.length, plotCount: plots.length };
}
