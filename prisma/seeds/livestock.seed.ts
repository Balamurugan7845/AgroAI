import { PrismaClient } from '@prisma/client';
import { CORE_USERS } from './users.seed';

export const LIVESTOCK_REFERENCE_COSTS = {
  cow: {
    unitName: 'Crossbred Jersey / HF Cow',
    purchaseCostDefault: 45000,
    dailyGreenFodderKg: 25,
    greenFodderPricePerKg: 1.5,
    dailyDryFodderKg: 5,
    dryFodderPricePerKg: 4.0,
    dailyConcentrateFeedKg: 4,
    concentrateFeedPricePerKg: 24.0,
    monthlyVetAndMedicine: 450,
    monthlyVaccination: 100,
    monthlyLabourPerAnimal: 800,
    monthlyElectricityWater: 250,
    monthlyShedMaintenance: 200,
    annualInsurancePremium: 1800,
    dailyMilkYieldLitres: 12,
    milkSellingPricePerLitre: 38.0,
    lactationDaysPerYear: 305,
    monthlyManureIncome: 600,
  },
  goat: {
    unitName: 'Tellicherry / Kodi Adu Unit (10 Goats + 1 Buck)',
    purchaseCostDefault: 6500,
    dailyGreenFodderKgPerAnimal: 3.5,
    greenFodderPricePerKg: 1.5,
    dailyConcentrateGramsPerAnimal: 250,
    concentrateFeedPricePerKg: 26.0,
    monthlyGrazingChargesPerAnimal: 150,
    monthlyVetAndDewormingPerAnimal: 45,
    monthlyVaccinationPerAnimal: 20,
    monthlyLabourPerUnit: 1500,
    monthlyShelterMaintenancePerUnit: 350,
    annualInsurancePerAnimal: 250,
    kiddingFrequencyMonths: 8,
    averageKidsPerDoePerYear: 2.2,
    kidSalePriceAt6Months: 5500,
    monthlyManureIncomePerUnit: 800,
  },
  poultry: {
    unitName: 'Country Chicken / Aseel Backyard (100 Birds)',
    chickPurchaseCostDefault: 38,
    feedGramsPerBirdPerDay: 75,
    poultryFeedPricePerKg: 32.0,
    shedConstructionCostPerSqFt: 180,
    requiredSqFtPerBird: 1.8,
    feedersDrinkersCostPer100Birds: 3500,
    vaccinationMedicinePerBird: 12,
    monthlyElectricityWaterPer100Birds: 400,
    monthlyLabourPer100Birds: 800,
    monthlyBeddingSawdustPer100Birds: 300,
    mortalityAllowancePercent: 5.0,
    eggLayingRatePerHenPerYear: 120,
    eggSellingPriceDefault: 12.0,
    liveBirdSaleWeightKg: 1.75,
    liveBirdSalePricePerKg: 280.0,
  },
};

export async function seedLivestock(prisma: PrismaClient) {
  console.log('🌱 Seeding Livestock Animals, Reference Benchmarks, Shed Plans & Applications...');

  const farmerId = CORE_USERS.farmer.id;

  // 1. Demo Farmer Animal Herd Profiles
  const demoAnimals = [
    {
      id: 'ani-cow-1',
      tagId: 'TN-142-9841',
      name: 'Lakshmi',
      category: 'cow',
      breed: 'Crossbred Jersey',
      gender: 'Female',
      ageMonths: 38,
      dailyMilkLitres: 14.5,
      purchaseCost: 48000,
      vaccinationStatus: 'UP_TO_DATE',
      nextVaccinationDate: '2026-11-28',
      nextVaccineName: 'Foot and Mouth Disease (FMD) Booster',
      insurancePolicy: 'TNLDA-INS-9841',
      healthStatus: 'HEALTHY',
      registeredAt: new Date('2025-06-12T00:00:00Z').toISOString(),
    },
    {
      id: 'ani-cow-2',
      tagId: 'TN-142-9842',
      name: 'Kamadhenu',
      category: 'cow',
      breed: 'Holstein Friesian Cross',
      gender: 'Female',
      ageMonths: 44,
      dailyMilkLitres: 16.0,
      purchaseCost: 52000,
      vaccinationStatus: 'DUE_SOON',
      nextVaccinationDate: '2026-11-20',
      nextVaccineName: 'Haemorrhagic Septicaemia (HS)',
      insurancePolicy: 'TNLDA-INS-9842',
      healthStatus: 'HEALTHY',
      registeredAt: new Date('2025-04-18T00:00:00Z').toISOString(),
    },
    {
      id: 'ani-goat-lot-1',
      tagId: 'TN-GOAT-B10',
      name: 'Tellicherry Breeding Flock',
      category: 'goat',
      breed: 'Pure Tellicherry',
      gender: 'Flock (10F + 1M)',
      count: 11,
      ageMonths: 18,
      dailyMilkLitres: 0,
      purchaseCost: 65000,
      vaccinationStatus: 'UP_TO_DATE',
      nextVaccinationDate: '2026-12-05',
      nextVaccineName: 'Peste des Petits Ruminants (PPR)',
      insurancePolicy: 'UIIC-SHEEP-LOT-11',
      healthStatus: 'HEALTHY',
      registeredAt: new Date('2025-08-01T00:00:00Z').toISOString(),
    },
    {
      id: 'ani-poultry-lot-1',
      tagId: 'TN-POULTRY-B150',
      name: 'Native Aseel Country Chicken Lot',
      category: 'poultry',
      breed: 'Aseel Cross Country Hen',
      gender: 'Flock',
      count: 150,
      ageMonths: 7,
      dailyEggsCollected: 78,
      purchaseCost: 6000,
      vaccinationStatus: 'UP_TO_DATE',
      nextVaccinationDate: '2026-11-25',
      nextVaccineName: 'Ranikhet Disease (Lasota & R2B)',
      healthStatus: 'HEALTHY',
      registeredAt: new Date('2026-02-15T00:00:00Z').toISOString(),
    },
  ];

  // Store in SystemSetting for farmerId, default, and guest-farmer
  const targetKeys = [
    `livestock_animals_${farmerId}`,
    'livestock_animals_default',
    'livestock_animals_guest-farmer',
  ];

  for (const key of targetKeys) {
    await prisma.systemSetting.upsert({
      where: { key },
      update: { value: demoAnimals },
      create: { key, value: demoAnimals },
    });
  }

  // 2. Livestock Scientific Maintenance Benchmark Costs
  await prisma.systemSetting.upsert({
    where: { key: 'livestock_reference_benchmarks' },
    update: { value: LIVESTOCK_REFERENCE_COSTS },
    create: { key: 'livestock_reference_benchmarks', value: LIVESTOCK_REFERENCE_COSTS },
  });

  // 3. Livestock Shed Construction Standards
  const shedStandards = {
    cow: {
      coveredSqFtPerAnimal: 45,
      openPaddockSqFtPerAnimal: 80,
      baseConstructionRatePerSqFt: 260,
      mgnregsSubsidyCeiling: 70000,
      norms: 'TANUVAS Bureau of Indian Standards (IS 12237)',
    },
    goat: {
      coveredSqFtPerAnimal: 14,
      openPaddockSqFtPerAnimal: 20,
      baseConstructionRatePerSqFt: 210,
      mgnregsSubsidyCeiling: 45000,
      norms: 'Elevated Slatted Wooden Flooring Standard (TNAHD)',
    },
    poultry: {
      coveredSqFtPerBird: 1.8,
      baseConstructionRatePerSqFt: 190,
      subsidyCeiling: 165000,
      norms: 'Deep Litter Bio-security Standard for Native Fowl',
    },
  };

  await prisma.systemSetting.upsert({
    where: { key: 'livestock_shed_standards' },
    update: { value: shedStandards },
    create: { key: 'livestock_shed_standards', value: shedStandards },
  });

  // 4. Sample Farmer Scheme Applications Ledger
  const sampleApplications = [
    {
      id: 'app-tn-cow-001',
      userId: farmerId,
      schemeId: 'sch-tn-free-cow',
      schemeCode: 'TN-FREE-COW',
      applicantName: 'Balamurugan Ramanathan',
      mobileNumber: '9443187210',
      district: 'Thanjavur',
      animalCount: 1,
      notes: 'Applying under small-marginal agriculturalist quota. VAO certificate attached.',
      submittedAt: new Date('2026-10-10T10:30:00Z').toISOString(),
      status: 'VERIFIED_BY_VILLAGE_VAO',
      trackingNumber: 'AGRO-TN-984102',
    },
    {
      id: 'app-mgnregs-shed-002',
      userId: farmerId,
      schemeId: 'sch-mgnregs-cattle-shed',
      schemeCode: 'MGNREGS-SHED',
      applicantName: 'Balamurugan Ramanathan',
      mobileNumber: '9443187210',
      district: 'Thanjavur',
      animalCount: 2,
      notes: '100-Day Job card # TN-TJ-04-012-9842 verified. Site earmarked near borewell.',
      submittedAt: new Date('2026-10-22T14:15:00Z').toISOString(),
      status: 'SITE_INSPECTION_SCHEDULED',
      trackingNumber: 'AGRO-TN-984103',
    },
    {
      id: 'app-tn-poultry-003',
      userId: farmerId,
      schemeId: 'sch-tn-poultry-subsidy',
      schemeCode: 'TN-POULTRY-SUBSIDY',
      applicantName: 'R. Kausalya',
      mobileNumber: '9842109841',
      district: 'Kumbakonam',
      animalCount: 250,
      notes: 'Women SHG member applying for 250-bird country chicken unit subsidy.',
      submittedAt: new Date('2026-11-02T09:45:00Z').toISOString(),
      status: 'SANCTION_ORDER_PENDING',
      trackingNumber: 'AGRO-TN-584912',
    },
  ];

  await prisma.systemSetting.upsert({
    where: { key: `livestock_applications_${farmerId}` },
    update: { value: sampleApplications },
    create: { key: `livestock_applications_${farmerId}`, value: sampleApplications },
  });

  await prisma.systemSetting.upsert({
    where: { key: 'livestock_admin_applications' },
    update: { value: sampleApplications },
    create: { key: 'livestock_admin_applications', value: sampleApplications },
  });

  // 5. Land Records & Cadastral Verification for Demo Farmer
  const demoFarm = await prisma.farm.findFirst({
    where: { userId: farmerId },
    include: { plots: true },
  });

  if (demoFarm) {
    await prisma.farm.update({
      where: { id: demoFarm.id },
      data: {
        surveyNumber: '142/3B',
        pattaNumber: '2841',
        taluk: 'Kumbakonam',
        village: 'Thirunageswaram',
        district: 'Thanjavur',
        latitude: 10.9602,
        longitude: 79.3864,
        totalArea: 2.10,
        soilType: 'Clay Loam (Wetland / Irrigated)',
      },
    });

    if (demoFarm.plots && demoFarm.plots.length > 0) {
      const plot1Coords = [
        [10.9604, 79.3842],
        [10.9618, 79.3871],
        [10.9610, 79.3880],
        [10.9598, 79.3850],
      ];
      await prisma.farmPlot.update({
        where: { id: demoFarm.plots[0].id },
        data: {
          polygonCoordinates: plot1Coords,
          areaAcre: 1.25,
          soilType: 'Clay Loam (Wetland)',
          currentCropVariety: 'CO-51 Samba Paddy',
        },
      });
    }

    // Provision Patta & FMB Documents in FarmerDocument
    await prisma.farmerDocument.upsert({
      where: { id: `doc-patta-${farmerId}` },
      update: {
        title: 'Tamil Nadu e-Patta Extract (Survey #142/3B)',
        category: 'patta_chitta',
        isVerified: true,
        verifiedAt: new Date(),
        ocrExtractedData: {
          ownerName: 'Balamurugan Ramanathan (கே. பாலமுருகன்)',
          district: 'Thanjavur (தஞ்சாவூர்)',
          taluk: 'Kumbakonam (கும்பகோணம்)',
          village: 'Thirunageswaram (திருநாகேஸ்வரம்)',
          surveyNumber: '142',
          subdivision: '3B',
          pattaNumber: '2841',
          landClassification: 'நஞ்சை (Wetland / Irrigated)',
          recordedArea: '0.850 Hectare (2.10 Acres / 210 Cents)',
          extractedConfidence: 0.984,
          isConfirmedByFarmer: true,
        },
      },
      create: {
        id: `doc-patta-${farmerId}`,
        userId: farmerId,
        title: 'Tamil Nadu e-Patta Extract (Survey #142/3B)',
        category: 'patta_chitta',
        fileKey: `vault/land-records/${farmerId}/patta_142_3b.pdf`,
        mimeType: 'application/pdf',
        fileSizeBytes: 485000,
        isVerified: true,
        verifiedAt: new Date(),
        ocrExtractedData: {
          ownerName: 'Balamurugan Ramanathan (கே. பாலமுருகன்)',
          district: 'Thanjavur (தஞ்சாவூர்)',
          taluk: 'Kumbakonam (கும்பகோணம்)',
          village: 'Thirunageswaram (திருநாகேஸ்வரம்)',
          surveyNumber: '142',
          subdivision: '3B',
          pattaNumber: '2841',
          landClassification: 'நஞ்சை (Wetland / Irrigated)',
          recordedArea: '0.850 Hectare (2.10 Acres / 210 Cents)',
          extractedConfidence: 0.984,
          isConfirmedByFarmer: true,
        },
      },
    });

    await prisma.farmerDocument.upsert({
      where: { id: `doc-fmb-${farmerId}` },
      update: {
        title: 'Field Measurement Book (FMB) Cadastral Sketch - #142/3B',
        category: 'fmb_sketch',
        isVerified: true,
        verifiedAt: new Date(),
        ocrExtractedData: {
          ladderMeasurements: [
            { station: 'A-B', baselineLengthMeters: 142.5, offsetMeters: 0, label: 'North Boundary / Canal' },
            { station: 'B-C', baselineLengthMeters: 88.0, offsetMeters: 34.2, label: 'East Irrigation Trench' },
            { station: 'C-D', baselineLengthMeters: 139.8, offsetMeters: 0, label: 'South Cart Track #144' },
            { station: 'D-A', baselineLengthMeters: 92.4, offsetMeters: 28.5, label: 'West Sub-division 3A' },
          ],
          cornerPoints: [
            { code: 'A', lat: 10.9604, lng: 79.3842, label: 'NW Survey Stone' },
            { code: 'B', lat: 10.9618, lng: 79.3871, label: 'NE Survey Stone' },
            { code: 'C', lat: 10.9601, lng: 79.3888, label: 'SE Survey Stone' },
            { code: 'D', lat: 10.9587, lng: 79.3855, label: 'SW Survey Stone' },
          ],
          digitizationStatus: 'SURVEY_VERIFIED',
        },
      },
      create: {
        id: `doc-fmb-${farmerId}`,
        userId: farmerId,
        title: 'Field Measurement Book (FMB) Cadastral Sketch - #142/3B',
        category: 'fmb_sketch',
        fileKey: `vault/land-records/${farmerId}/fmb_142_3b.jpg`,
        mimeType: 'image/jpeg',
        fileSizeBytes: 1240000,
        isVerified: true,
        verifiedAt: new Date(),
        ocrExtractedData: {
          ladderMeasurements: [
            { station: 'A-B', baselineLengthMeters: 142.5, offsetMeters: 0, label: 'North Boundary / Canal' },
            { station: 'B-C', baselineLengthMeters: 88.0, offsetMeters: 34.2, label: 'East Irrigation Trench' },
            { station: 'C-D', baselineLengthMeters: 139.8, offsetMeters: 0, label: 'South Cart Track #144' },
            { station: 'D-A', baselineLengthMeters: 92.4, offsetMeters: 28.5, label: 'West Sub-division 3A' },
          ],
          cornerPoints: [
            { code: 'A', lat: 10.9604, lng: 79.3842, label: 'NW Survey Stone' },
            { code: 'B', lat: 10.9618, lng: 79.3871, label: 'NE Survey Stone' },
            { code: 'C', lat: 10.9601, lng: 79.3888, label: 'SE Survey Stone' },
            { code: 'D', lat: 10.9587, lng: 79.3855, label: 'SW Survey Stone' },
          ],
          digitizationStatus: 'SURVEY_VERIFIED',
        },
      },
    });
  }

  console.log(`   ├── ✅ Seeded ${demoAnimals.length} Livestock Animals & Health Records into PostgreSQL`);
  console.log(`   ├── ✅ Seeded TANUVAS Maintenance Benchmarks & Shed Construction Standards`);
  console.log(`   ├── ✅ Seeded ${sampleApplications.length} Farmer Scheme Applications & Tracking IDs`);
  console.log(`   └── ✅ Seeded Cadastral Land & FMB Survey Records for Demo Farmer Profile`);

  return { animalCount: demoAnimals.length, applicationCount: sampleApplications.length };
}

