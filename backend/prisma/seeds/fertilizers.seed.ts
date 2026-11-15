import { PrismaClient } from '@prisma/client';
import { deterministicUUID, DeterministicRandom } from './seed-utils';

/**
 * 28 Official Agronomic Master Fertilizers with verified N-P-K percentages,
 * packaging, and Tamil Nadu market rates.
 */
export const MASTER_FERTILIZERS = [
  // --- 1. CHEMICAL FERTILIZERS ---
  {
    name: 'Urea (46-0-0)',
    category: 'CHEMICAL',
    nitrogenPercent: 46.0,
    phosphorusPercent: 0.0,
    potassiumPercent: 0.0,
    manufacturer: 'SPIC / IFFCO',
    packageSizeKg: 45.0,
    defaultPriceInr: 266.5,
    pricePerKgInr: 5.92,
    applicationMethod: 'TOP_DRESSING',
    guidelines: 'Primary nitrogenous source. Apply in splits (Basal, Active Tillering, Panicle Initiation). Avoid excess application to prevent leaf blast and pest infestation.',
  },
  {
    name: 'Di-Ammonium Phosphate - DAP (18-46-0)',
    category: 'CHEMICAL',
    nitrogenPercent: 18.0,
    phosphorusPercent: 46.0,
    potassiumPercent: 0.0,
    manufacturer: 'IFFCO / Coromandel',
    packageSizeKg: 50.0,
    defaultPriceInr: 1350.0,
    pricePerKgInr: 27.0,
    applicationMethod: 'BASAL',
    guidelines: 'Crucial for root proliferation and early seedling vigor. Apply 100% as basal dose before last puddling/transplanting.',
  },
  {
    name: 'Muriate of Potash - MOP (0-0-60)',
    category: 'CHEMICAL',
    nitrogenPercent: 0.0,
    phosphorusPercent: 0.0,
    potassiumPercent: 60.0,
    manufacturer: 'IPL / Coromandel',
    packageSizeKg: 50.0,
    defaultPriceInr: 1650.0,
    pricePerKgInr: 33.0,
    applicationMethod: 'BASAL',
    guidelines: 'Imparts pest/disease resistance, drought resilience, and grain filling. Split application (50% basal, 50% at panicle initiation) recommended in sandy and alluvial soils.',
  },
  {
    name: 'Complex NPK (20-20-0-13S)',
    category: 'CHEMICAL',
    nitrogenPercent: 20.0,
    phosphorusPercent: 20.0,
    potassiumPercent: 0.0,
    secondaryNutrients: { sulphur: 13.0 },
    manufacturer: 'FACT / SPIC',
    packageSizeKg: 50.0,
    defaultPriceInr: 1250.0,
    pricePerKgInr: 25.0,
    applicationMethod: 'BASAL',
    guidelines: 'High-sulphur complex for oilseeds, pulses, and paddy in sulphur-deficient Cauvery delta soils.',
  },
  {
    name: 'Complex NPK 10-26-26 (Suphala)',
    category: 'CHEMICAL',
    nitrogenPercent: 10.0,
    phosphorusPercent: 26.0,
    potassiumPercent: 26.0,
    manufacturer: 'RCF / Coromandel',
    packageSizeKg: 50.0,
    defaultPriceInr: 1470.0,
    pricePerKgInr: 29.4,
    applicationMethod: 'BASAL',
    guidelines: 'Balanced high-PK complex ideal for sugarcane, banana, vegetables, and fruit orchards.',
  },
  {
    name: 'Complex NPK 17-17-17 (Mahafeed)',
    category: 'CHEMICAL',
    nitrogenPercent: 17.0,
    phosphorusPercent: 17.0,
    potassiumPercent: 17.0,
    manufacturer: 'Coromandel / Madras Fertilizers',
    packageSizeKg: 50.0,
    defaultPriceInr: 1400.0,
    pricePerKgInr: 28.0,
    applicationMethod: 'BASAL',
    guidelines: 'Equally balanced 1:1:1 complex suitable for cotton, groundnut, and long-duration crops.',
  },
  {
    name: 'Single Super Phosphate - SSP (0-16-0)',
    category: 'CHEMICAL',
    nitrogenPercent: 0.0,
    phosphorusPercent: 16.0,
    potassiumPercent: 0.0,
    secondaryNutrients: { sulphur: 11.0, calcium: 19.0 },
    manufacturer: 'Khaitan / Coromandel',
    packageSizeKg: 50.0,
    defaultPriceInr: 450.0,
    pricePerKgInr: 9.0,
    applicationMethod: 'BASAL',
    guidelines: 'Economical source of water-soluble phosphorus, sulphur, and calcium for pulses, groundnut, and oilseeds.',
  },
  {
    name: 'Ammonium Sulphate (20.5-0-0-24S)',
    category: 'CHEMICAL',
    nitrogenPercent: 20.5,
    phosphorusPercent: 0.0,
    potassiumPercent: 0.0,
    secondaryNutrients: { sulphur: 24.0 },
    manufacturer: 'GSFC / FACT',
    packageSizeKg: 50.0,
    defaultPriceInr: 950.0,
    pricePerKgInr: 19.0,
    applicationMethod: 'TOP_DRESSING',
    guidelines: 'Ideal nitrogen and sulphur source for tea plantations, paddy nurseries, and alkaline soils.',
  },
  {
    name: 'Calcium Nitrate (15.5-0-0 + 18.8% Ca)',
    category: 'CHEMICAL',
    nitrogenPercent: 15.5,
    phosphorusPercent: 0.0,
    potassiumPercent: 0.0,
    secondaryNutrients: { calcium: 18.8 },
    manufacturer: 'YaraMila / Mahadhan',
    packageSizeKg: 25.0,
    defaultPriceInr: 1250.0,
    pricePerKgInr: 50.0,
    applicationMethod: 'FERTIGATION',
    guidelines: '100% water-soluble nitrate nitrogen and calcium. Prevents blossom end rot in tomatoes and improves fruit firmness.',
  },
  {
    name: '19-19-19 100% Water Soluble NPK (Fertigation)',
    category: 'CHEMICAL',
    nitrogenPercent: 19.0,
    phosphorusPercent: 19.0,
    potassiumPercent: 19.0,
    manufacturer: 'IFFCO / Coromandel',
    packageSizeKg: 25.0,
    defaultPriceInr: 2250.0,
    pricePerKgInr: 90.0,
    applicationMethod: 'FERTIGATION',
    guidelines: 'Complete balanced nutrient grade for drip fertigation and foliar spray during vegetative growth.',
  },
  {
    name: '13-0-45 Potassium Nitrate (KNO3 Foliar)',
    category: 'CHEMICAL',
    nitrogenPercent: 13.0,
    phosphorusPercent: 0.0,
    potassiumPercent: 45.0,
    manufacturer: 'Haifa / Coromandel',
    packageSizeKg: 25.0,
    defaultPriceInr: 2800.0,
    pricePerKgInr: 112.0,
    applicationMethod: 'FOLIAR',
    guidelines: 'High-potash foliar booster. Enhances fruit color, brix sugar content, and grain weight during reproductive stage.',
  },
  {
    name: '0-52-34 Mono Potassium Phosphate - MKP',
    category: 'CHEMICAL',
    nitrogenPercent: 0.0,
    phosphorusPercent: 52.0,
    potassiumPercent: 34.0,
    manufacturer: 'Coromandel / Haifa',
    packageSizeKg: 25.0,
    defaultPriceInr: 3500.0,
    pricePerKgInr: 140.0,
    applicationMethod: 'FERTIGATION',
    guidelines: 'Nitrogen-free high-phosphorus and potash fertilizer. Stimulates flower induction and prevents bud drop.',
  },

  // --- 2. ORGANIC MANURES & BIO-STIMULANTS ---
  {
    name: 'Neem Cake Powder (De-oiled Organic)',
    category: 'ORGANIC',
    nitrogenPercent: 5.0,
    phosphorusPercent: 1.0,
    potassiumPercent: 1.5,
    secondaryNutrients: { azadirachtinPpm: 1000 },
    manufacturer: 'EID Parry / TNAU Organic',
    packageSizeKg: 40.0,
    defaultPriceInr: 800.0,
    pricePerKgInr: 20.0,
    applicationMethod: 'BASAL',
    guidelines: 'Natural nitrification inhibitor and root nematode repellant. Mix with Urea (1:5 ratio) to increase nitrogen-use efficiency.',
  },
  {
    name: 'Farm Yard Manure - FYM (Enriched)',
    category: 'ORGANIC',
    nitrogenPercent: 0.5,
    phosphorusPercent: 0.25,
    potassiumPercent: 0.5,
    secondaryNutrients: { organicCarbon: 18.0 },
    manufacturer: 'Cauvery Organic Farms',
    packageSizeKg: 1000.0,
    defaultPriceInr: 3000.0,
    pricePerKgInr: 3.0,
    applicationMethod: 'BASAL',
    guidelines: 'Apply 5 tonnes/acre during field preparation to build soil humus, water retention, and microbial biodiversity.',
  },
  {
    name: 'Panchagavya Organic Liquid Growth Booster',
    category: 'ORGANIC',
    nitrogenPercent: 1.2,
    phosphorusPercent: 0.8,
    potassiumPercent: 1.0,
    secondaryNutrients: { iaa: 8.5, ga: 3.2 },
    manufacturer: 'TNAU Organic Centre',
    packageSizeKg: 5.0,
    defaultPriceInr: 350.0,
    pricePerKgInr: 70.0,
    applicationMethod: 'FOLIAR',
    guidelines: 'Fermented blend of five cow products. Dilute 30ml per litre of water. Spray at 15-day intervals for immunity and branching.',
  },
  {
    name: 'Jeevamrutha Concentrated Bio-Solution',
    category: 'ORGANIC',
    nitrogenPercent: 0.8,
    phosphorusPercent: 0.4,
    potassiumPercent: 0.6,
    manufacturer: 'Tamil Nadu Natural Farming Trust',
    packageSizeKg: 20.0,
    defaultPriceInr: 400.0,
    pricePerKgInr: 20.0,
    applicationMethod: 'SOIL_APPLICATION',
    guidelines: 'Indigenous liquid microbial inoculant. Apply 200 litres per acre through irrigation water once a month.',
  },
  {
    name: 'Seaweed Extract Liquid Fertilizer',
    category: 'ORGANIC',
    nitrogenPercent: 1.0,
    phosphorusPercent: 0.5,
    potassiumPercent: 2.0,
    secondaryNutrients: { cytokinins: 12.0, auxins: 6.0 },
    manufacturer: 'AquaAgri Coastal TN',
    packageSizeKg: 1.0,
    defaultPriceInr: 450.0,
    pricePerKgInr: 450.0,
    applicationMethod: 'FOLIAR',
    guidelines: 'Ascophyllum nodosum marine algae extract. Alleviates heat/cold abiotic stress and triggers vigorous flowering.',
  },
  {
    name: 'Castor Cake Organic Manure',
    category: 'ORGANIC',
    nitrogenPercent: 4.5,
    phosphorusPercent: 1.8,
    potassiumPercent: 1.0,
    manufacturer: 'Kaveri Bio Organics',
    packageSizeKg: 50.0,
    defaultPriceInr: 900.0,
    pricePerKgInr: 18.0,
    applicationMethod: 'BASAL',
    guidelines: 'Slow-release organic manure with residual pest-deterrent properties. Excellent for banana and betelvine.',
  },

  // --- 3. BIOFERTILIZERS ---
  {
    name: 'Azospirillum Biofertilizer (Paddy / Millets)',
    category: 'BIOFERTILIZER',
    nitrogenPercent: 0.0,
    phosphorusPercent: 0.0,
    potassiumPercent: 0.0,
    manufacturer: 'Dept of Agriculture TN',
    packageSizeKg: 2.0,
    defaultPriceInr: 60.0,
    pricePerKgInr: 30.0,
    applicationMethod: 'SOIL_APPLICATION',
    guidelines: 'Fixes atmospheric nitrogen (20-25 kg N/ha equivalent). Inoculate seedling roots or broadcast 10 packets (2kg) in FYM per acre.',
  },
  {
    name: 'Phosphobacteria Biofertilizer (PSB)',
    category: 'BIOFERTILIZER',
    nitrogenPercent: 0.0,
    phosphorusPercent: 0.0,
    potassiumPercent: 0.0,
    manufacturer: 'Dept of Agriculture TN',
    packageSizeKg: 2.0,
    defaultPriceInr: 60.0,
    pricePerKgInr: 30.0,
    applicationMethod: 'SOIL_APPLICATION',
    guidelines: 'Secretes organic acids to solubilize insoluble native soil phosphates. Saves 25% of synthetic phosphate fertilizers.',
  },
  {
    name: 'Potash Mobilizing Bacteria - KMB',
    category: 'BIOFERTILIZER',
    nitrogenPercent: 0.0,
    phosphorusPercent: 0.0,
    potassiumPercent: 0.0,
    manufacturer: 'TNAU Bio-lab',
    packageSizeKg: 1.0,
    defaultPriceInr: 180.0,
    pricePerKgInr: 180.0,
    applicationMethod: 'FERTIGATION',
    guidelines: 'Frateuria aurantia strain mobilizes non-exchangeable soil potash. Enhances root proliferation and drought resistance.',
  },
  {
    name: 'VAM (Vesicular Arbuscular Mycorrhiza)',
    category: 'BIOFERTILIZER',
    nitrogenPercent: 0.0,
    phosphorusPercent: 0.0,
    potassiumPercent: 0.0,
    manufacturer: 'Agri-Bio TN',
    packageSizeKg: 1.0,
    defaultPriceInr: 120.0,
    pricePerKgInr: 120.0,
    applicationMethod: 'SOIL_APPLICATION',
    guidelines: 'Symbiotic mycorrhizal fungus that expands effective root absorptive surface area tenfold.',
  },
  {
    name: 'Rhizobium Biofertilizer (Pulses & Groundnut)',
    category: 'BIOFERTILIZER',
    nitrogenPercent: 0.0,
    phosphorusPercent: 0.0,
    potassiumPercent: 0.0,
    manufacturer: 'Dept of Agriculture TN',
    packageSizeKg: 2.0,
    defaultPriceInr: 60.0,
    pricePerKgInr: 30.0,
    applicationMethod: 'SOIL_APPLICATION',
    guidelines: 'Specific symbiotic nodulation strain for blackgram, greengram, redgram, and groundnut.',
  },
  {
    name: 'Trichoderma Viride Bio-fungicide & Root Colonizer',
    category: 'BIOFERTILIZER',
    nitrogenPercent: 0.0,
    phosphorusPercent: 0.0,
    potassiumPercent: 0.0,
    manufacturer: 'TNAU Formulation',
    packageSizeKg: 1.0,
    defaultPriceInr: 150.0,
    pricePerKgInr: 150.0,
    applicationMethod: 'SOIL_APPLICATION',
    guidelines: 'Antagonistic biological fungus that suppresses Pythium, Rhizoctonia, and Fusarium root rot while conditioning soil.',
  },

  // --- 4. MICRONUTRIENTS ---
  {
    name: 'Zinc Sulphate Heptahydrate (Zn 21%)',
    category: 'MICRONUTRIENT',
    nitrogenPercent: 0.0,
    phosphorusPercent: 0.0,
    potassiumPercent: 0.0,
    secondaryNutrients: { zinc: 21.0, sulphur: 10.0 },
    manufacturer: 'TNAU Formulation',
    packageSizeKg: 25.0,
    defaultPriceInr: 1100.0,
    pricePerKgInr: 44.0,
    applicationMethod: 'SOIL_APPLICATION',
    guidelines: 'Remedies Khaira disease / zinc chlorosis in paddy. Apply 25 kg/ha as basal. Do NOT mix directly with DAP.',
  },
  {
    name: 'Borax / Solubor (Boron 20%)',
    category: 'MICRONUTRIENT',
    nitrogenPercent: 0.0,
    phosphorusPercent: 0.0,
    potassiumPercent: 0.0,
    secondaryNutrients: { boron: 20.0 },
    manufacturer: 'Coromandel / Borax Morarji',
    packageSizeKg: 1.0,
    defaultPriceInr: 220.0,
    pricePerKgInr: 220.0,
    applicationMethod: 'FOLIAR',
    guidelines: 'Essential for pollen viability, flower retention, and grain setting. Spray 1g per litre during pre-flowering stage.',
  },
  {
    name: 'Ferrous Sulphate Heptahydrate (Fe 19%)',
    category: 'MICRONUTRIENT',
    nitrogenPercent: 0.0,
    phosphorusPercent: 0.0,
    potassiumPercent: 0.0,
    secondaryNutrients: { iron: 19.0, sulphur: 10.5 },
    manufacturer: 'FACT / TNAU',
    packageSizeKg: 25.0,
    defaultPriceInr: 650.0,
    pricePerKgInr: 26.0,
    applicationMethod: 'FOLIAR',
    guidelines: 'Corrects iron chlorosis in calcareous and high-pH delta soils. Spray 0.5% with citric acid buffer.',
  },
  {
    name: 'Magnesium Sulphate (Epsom Salt - Mg 9.6%, S 12%)',
    category: 'MICRONUTRIENT',
    nitrogenPercent: 0.0,
    phosphorusPercent: 0.0,
    potassiumPercent: 0.0,
    secondaryNutrients: { magnesium: 9.6, sulphur: 12.0 },
    manufacturer: 'SPIC / Yara',
    packageSizeKg: 25.0,
    defaultPriceInr: 750.0,
    pricePerKgInr: 30.0,
    applicationMethod: 'SOIL_APPLICATION',
    guidelines: 'Central atom of chlorophyll molecule. Prevents interveinal chlorosis and boosts vegetative photosynthesis.',
  },

  // --- 5. VERMICOMPOST & SOIL CONDITIONERS ---
  {
    name: 'Vermicompost (Enriched Eudrilus eugeniae)',
    category: 'VERMICOMPOST',
    nitrogenPercent: 1.8,
    phosphorusPercent: 1.2,
    potassiumPercent: 1.5,
    secondaryNutrients: { organicMatter: 48.0 },
    manufacturer: 'TNAU Organic Centre',
    packageSizeKg: 40.0,
    defaultPriceInr: 320.0,
    pricePerKgInr: 8.0,
    applicationMethod: 'BASAL',
    guidelines: 'Worm-castings rich in beneficial enzymes, humic acids, and microbial flora. Apply 2 tonnes/acre for sustainable soil health.',
  },
  {
    name: 'City Compost (Solid Waste Enriched)',
    category: 'VERMICOMPOST',
    nitrogenPercent: 1.0,
    phosphorusPercent: 0.8,
    potassiumPercent: 1.0,
    secondaryNutrients: { organicCarbon: 16.0 },
    manufacturer: 'Swachh Bharat Tamil Nadu',
    packageSizeKg: 50.0,
    defaultPriceInr: 200.0,
    pricePerKgInr: 4.0,
    applicationMethod: 'BASAL',
    guidelines: 'Government subsidized aerobic compost from municipal organic wet waste. Ideal for long-term carbon sequestration.',
  },
];

/**
 * Seed master fertilizer catalogue, crop cycles, inventory records, and application logs
 */
export async function seedFertilizerManagement(prisma: PrismaClient) {
  console.log('🌾 Seeding Fertilizer Management & Tracking Cockpit Data...');
  const rng = new DeterministicRandom(777);

  // 1. Seed Master Catalogue
  console.log('   ├── [1/4] Seeding 28 Master Fertilizer Products (Catalogue)...');
  const seededProducts: any[] = [];
  for (const prod of MASTER_FERTILIZERS) {
    const item = await prisma.fertilizerProduct.upsert({
      where: { name: prod.name },
      update: {
        category: prod.category,
        nitrogenPercent: prod.nitrogenPercent,
        phosphorusPercent: prod.phosphorusPercent,
        potassiumPercent: prod.potassiumPercent,
        secondaryNutrients: (prod.secondaryNutrients as any) ?? undefined,
        manufacturer: prod.manufacturer,
        packageSizeKg: prod.packageSizeKg,
        defaultPriceInr: prod.defaultPriceInr,
        pricePerKgInr: prod.pricePerKgInr,
        applicationMethod: prod.applicationMethod,
        guidelines: prod.guidelines,
        isActive: true,
      },
      create: {
        id: deterministicUUID(`fert-prod-${prod.name}`),
        name: prod.name,
        category: prod.category,
        nitrogenPercent: prod.nitrogenPercent,
        phosphorusPercent: prod.phosphorusPercent,
        potassiumPercent: prod.potassiumPercent,
        secondaryNutrients: (prod.secondaryNutrients as any) ?? undefined,
        manufacturer: prod.manufacturer,
        packageSizeKg: prod.packageSizeKg,
        defaultPriceInr: prod.defaultPriceInr,
        pricePerKgInr: prod.pricePerKgInr,
        applicationMethod: prod.applicationMethod,
        guidelines: prod.guidelines,
        isActive: true,
      },
    });
    seededProducts.push(item);
  }

  // 2. Locate Demo Farms and Farm Plots
  const farms = await prisma.farm.findMany({
    include: { plots: true, user: true },
    take: 20,
    orderBy: { createdAt: 'asc' },
  });

  if (farms.length === 0) {
    console.warn('   ⚠️ No farms found in database to attach fertilizer inventory and crop cycles.');
    return;
  }

  // Find farmer@agroai.org farm specifically for spotlight demo experience
  const farmerUser = await prisma.user.findFirst({
    where: { email: 'farmer@agroai.org' },
    include: { farms: { include: { plots: true } } },
  });

  const spotlightFarms = [...farms];
  if (farmerUser?.farms && farmerUser.farms.length > 0) {
    for (const f of farmerUser.farms) {
      if (!spotlightFarms.find((sf) => sf.id === f.id)) {
        spotlightFarms.unshift(f as any);
      }
    }
  }

  // 3. Seed Crop Cycles
  console.log('   ├── [2/4] Seeding Active & Historical Crop Cycles...');
  const seededCycles: any[] = [];

  const cropCyclePresets = [
    {
      cropName: 'Paddy (CO-51)',
      variety: 'CO-51 (Sub-1 Flood Tolerant)',
      season: 'Kuruvai',
      cropYear: '2026',
      daysAgo: 45,
      harvestInDays: 60,
      stage: 'Panicle Initiation',
      status: 'ACTIVE',
      targetYieldKg: 4800,
      plannedBudgetInr: 32000,
    },
    {
      cropName: 'Paddy (ADT-45)',
      variety: 'ADT-45 Medium Fine',
      season: 'Samba',
      cropYear: '2025-2026',
      daysAgo: 160,
      harvestInDays: -15,
      stage: 'Harvested / Completed',
      status: 'COMPLETED',
      targetYieldKg: 5200,
      actualYieldKg: 5450,
      plannedBudgetInr: 36000,
      actualSpentInr: 34800,
      grossRevenueInr: 125000,
      netProfitInr: 90200,
    },
    {
      cropName: 'Cotton (MCU-5)',
      variety: 'MCU-5 Extra Long Staple',
      season: 'Summer',
      cropYear: '2026',
      daysAgo: 30,
      harvestInDays: 110,
      stage: 'Vegetative & Square Formation',
      status: 'ACTIVE',
      targetYieldKg: 1800,
      plannedBudgetInr: 28000,
    },
    {
      cropName: 'Black Gram (VBN-8)',
      variety: 'VBN-8 (MYMV Resistant)',
      season: 'Rice Fallow',
      cropYear: '2026',
      daysAgo: 20,
      harvestInDays: 50,
      stage: 'Flowering & Pod Initiation',
      status: 'ACTIVE',
      targetYieldKg: 850,
      plannedBudgetInr: 14000,
    },
  ];

  for (let fIdx = 0; fIdx < Math.min(spotlightFarms.length, 12); fIdx++) {
    const farm = spotlightFarms[fIdx];
    const plots = farm.plots;
    if (!plots || plots.length === 0) continue;

    for (let cIdx = 0; cIdx < cropCyclePresets.length; cIdx++) {
      const preset = cropCyclePresets[cIdx];
      const plot = plots[cIdx % plots.length];
      const cycleId = deterministicUUID(`cropcycle-${farm.id}-${cIdx}`);
      const sowingDate = new Date(Date.now() - preset.daysAgo * 86400000);
      const expectedHarvest = new Date(Date.now() + preset.harvestInDays * 86400000);

      const cycle = await prisma.cropCycle.upsert({
        where: { id: cycleId },
        update: {
          cropName: preset.cropName,
          cropVariety: preset.variety,
          season: preset.season,
          cropYear: preset.cropYear,
          status: preset.status,
          currentGrowthStage: preset.stage,
          plannedBudgetInr: preset.plannedBudgetInr,
          actualSpentInr: preset.actualSpentInr || 14200,
          targetYieldKg: preset.targetYieldKg,
          actualYieldKg: preset.actualYieldKg,
          grossRevenueInr: preset.grossRevenueInr || 0,
          netProfitInr: preset.netProfitInr || 0,
        },
        create: {
          id: cycleId,
          farmId: farm.id,
          plotId: plot.id,
          cropName: preset.cropName,
          cropVariety: preset.variety,
          season: preset.season,
          cropYear: preset.cropYear,
          sowingDate,
          expectedHarvestDate: expectedHarvest,
          actualHarvestDate: preset.status === 'COMPLETED' ? expectedHarvest : null,
          cultivatedArea: plot.areaAcre || 2.5,
          areaUnit: 'acre',
          normalizedAreaAcre: plot.areaAcre || 2.5,
          status: preset.status,
          currentGrowthStage: preset.stage,
          plannedBudgetInr: preset.plannedBudgetInr,
          actualSpentInr: preset.actualSpentInr || 14200,
          targetYieldKg: preset.targetYieldKg,
          actualYieldKg: preset.actualYieldKg,
          grossRevenueInr: preset.grossRevenueInr || 0,
          netProfitInr: preset.netProfitInr || 0,
          notes: `Agronomic cycle managed under TNAU package of practices. Soil moisture and fertility tracked via AgroAI.`,
        },
      });
      seededCycles.push(cycle);
    }
  }

  // 4. Seed Farm Fertilizer Inventories (with realistic stock statuses)
  console.log('   ├── [3/4] Seeding Farm Fertilizer Inventories & Stock Statuses...');
  const inventoryItems: any[] = [];

  const inventoryStockTemplates = [
    {
      productName: 'Urea (46-0-0)',
      category: 'CHEMICAL',
      purchased: 450,
      available: 350,
      reorder: 50,
      costPerKg: 5.92,
      supplier: 'PACCS Primary Agri Co-op Thanjavur',
      location: 'Main Fertilizer Shed (Pallet A)',
      batchOffset: 25,
      expiryMonths: 24,
    },
    {
      productName: 'Di-Ammonium Phosphate - DAP (18-46-0)',
      category: 'CHEMICAL',
      purchased: 200,
      available: 25, // LOW_STOCK alert trigger!
      reorder: 50,
      costPerKg: 27.0,
      supplier: 'SPIC Agro Service Centre Kumbakonam',
      location: 'Main Fertilizer Shed (Pallet B)',
      batchOffset: 40,
      expiryMonths: 36,
    },
    {
      productName: 'Muriate of Potash - MOP (0-0-60)',
      category: 'CHEMICAL',
      purchased: 150,
      available: 100,
      reorder: 30,
      costPerKg: 33.0,
      supplier: 'Coromandel Direct Dealer Tiruvarur',
      location: 'North Barn Secure Store',
      batchOffset: 35,
      expiryMonths: 36,
    },
    {
      productName: 'Complex NPK (20-20-0-13S)',
      category: 'CHEMICAL',
      purchased: 100,
      available: 0, // OUT_OF_STOCK alert trigger!
      reorder: 25,
      costPerKg: 25.0,
      supplier: 'FACT Fertilizer Depot Nagapattinam',
      location: 'Main Fertilizer Shed',
      batchOffset: 90,
      expiryMonths: 24,
    },
    {
      productName: '19-19-19 100% Water Soluble NPK (Fertigation)',
      category: 'CHEMICAL',
      purchased: 75,
      available: 55,
      reorder: 20,
      costPerKg: 90.0,
      supplier: 'IFFCO Kisan Seva Kendra',
      location: 'Drip Irrigation Fertigation Cabin',
      batchOffset: 15,
      expiryMonths: 18,
    },
    {
      productName: 'Vermicompost (Enriched Eudrilus eugeniae)',
      category: 'VERMICOMPOST',
      purchased: 1200,
      available: 800,
      reorder: 200,
      costPerKg: 8.0,
      supplier: 'TNAU Bio-resource Centre Aduthurai',
      location: 'Compost Yard Covered Bay',
      batchOffset: 20,
      expiryMonths: 12,
    },
    {
      productName: 'Neem Cake Powder (De-oiled Organic)',
      category: 'ORGANIC',
      purchased: 200,
      available: 160,
      reorder: 40,
      costPerKg: 20.0,
      supplier: 'EID Parry Bio-Products Trichy',
      location: 'Main Fertilizer Shed (Pallet C)',
      batchOffset: 30,
      expiryMonths: 18,
    },
    {
      productName: 'Zinc Sulphate Heptahydrate (Zn 21%)',
      category: 'MICRONUTRIENT',
      purchased: 50,
      available: 10, // LOW_STOCK alert trigger!
      reorder: 15,
      costPerKg: 44.0,
      supplier: 'TNAU Agri-Micronutrient Centre',
      location: 'Chemical Locker 1',
      batchOffset: 45,
      expiryMonths: 24,
    },
    {
      productName: 'Azospirillum Biofertilizer (Paddy / Millets)',
      category: 'BIOFERTILIZER',
      purchased: 20,
      available: 16,
      reorder: 4,
      costPerKg: 30.0,
      supplier: 'Assistant Director of Agriculture (ADA) Office',
      location: 'Cool Dry Bio-Inoculant Storage',
      batchOffset: 12,
      expiryMonths: 6,
    },
    {
      productName: 'Phosphobacteria Biofertilizer (PSB)',
      category: 'BIOFERTILIZER',
      purchased: 20,
      available: 16,
      reorder: 4,
      costPerKg: 30.0,
      supplier: 'Assistant Director of Agriculture (ADA) Office',
      location: 'Cool Dry Bio-Inoculant Storage',
      batchOffset: 12,
      expiryMonths: 6,
    },
    {
      productName: 'Rhizobium Biofertilizer (Pulses & Groundnut)',
      category: 'BIOFERTILIZER',
      purchased: 6,
      available: 6, // EXPIRED alert trigger!
      reorder: 2,
      costPerKg: 30.0,
      supplier: 'Government Agri Extension Centre',
      location: 'Cold Storage Room',
      batchOffset: 240, // 8 months old
      expiryMonths: 4,  // expired 4 months ago!
    },
  ];

  for (let fIdx = 0; fIdx < Math.min(spotlightFarms.length, 12); fIdx++) {
    const farm = spotlightFarms[fIdx];

    for (let tIdx = 0; tIdx < inventoryStockTemplates.length; tIdx++) {
      const tmpl = inventoryStockTemplates[tIdx];
      const invId = deterministicUUID(`fertinv-${farm.id}-${tIdx}`);
      const matchingProduct = seededProducts.find((p) => p.name === tmpl.productName);

      const purchaseDate = new Date(Date.now() - tmpl.batchOffset * 86400000);
      const expiryDate = new Date(purchaseDate.getTime() + tmpl.expiryMonths * 30 * 86400000);

      let status = 'IN_STOCK';
      if (tmpl.available <= 0) {
        status = 'OUT_OF_STOCK';
      } else if (expiryDate < new Date()) {
        status = 'EXPIRED';
      } else if (tmpl.available <= tmpl.reorder) {
        status = 'LOW_STOCK';
      }

      const totalCost = Number((tmpl.purchased * tmpl.costPerKg).toFixed(2));

      const inv = await prisma.fertilizerInventory.upsert({
        where: { id: invId },
        update: {
          fertilizerProductId: matchingProduct?.id,
          fertilizerName: tmpl.productName,
          category: tmpl.category,
          batchNumber: `BATCH-TN-${2026 - (tmpl.batchOffset > 100 ? 1 : 0)}-${1000 + tIdx * 17}`,
          supplier: tmpl.supplier,
          purchaseDate,
          expiryDate,
          quantityPurchasedKg: tmpl.purchased,
          availableStockKg: tmpl.available,
          unitCostInrPerKg: tmpl.costPerKg,
          totalCostInr: totalCost,
          storageLocation: tmpl.location,
          reorderThresholdKg: tmpl.reorder,
          status,
        },
        create: {
          id: invId,
          farmId: farm.id,
          fertilizerProductId: matchingProduct?.id,
          fertilizerName: tmpl.productName,
          category: tmpl.category,
          batchNumber: `BATCH-TN-${2026 - (tmpl.batchOffset > 100 ? 1 : 0)}-${1000 + tIdx * 17}`,
          supplier: tmpl.supplier,
          purchaseDate,
          expiryDate,
          quantityPurchasedKg: tmpl.purchased,
          availableStockKg: tmpl.available,
          unitCostInrPerKg: tmpl.costPerKg,
          totalCostInr: totalCost,
          storageLocation: tmpl.location,
          reorderThresholdKg: tmpl.reorder,
          status,
          notes: 'Standard certified agricultural input verified with bill.',
        },
      });
      inventoryItems.push(inv);
    }
  }

  // 5. Seed Fertilizer Applications for Crop Cycles
  console.log('   └── [4/4] Seeding Split Fertilizer Applications with Nutrient Delivery...');
  let appCount = 0;

  for (const cycle of seededCycles) {
    const farmInventory = inventoryItems.filter((i) => i.farmId === cycle.farmId);
    if (farmInventory.length === 0) continue;

    // Define realistic split dose schedule
    const schedule = [
      {
        fertName: 'Di-Ammonium Phosphate - DAP (18-46-0)',
        method: 'BASAL',
        stage: 'BASAL',
        qty: 50.0,
        daysAgo: 40,
        cost: 1350.0,
        appliedBy: 'Farm Manager & Tractor Operator',
        notes: 'Applied 100% as basal dose during final soil preparation before transplanting.',
      },
      {
        fertName: 'Muriate of Potash - MOP (0-0-60)',
        method: 'BASAL',
        stage: 'BASAL',
        qty: 25.0,
        daysAgo: 40,
        cost: 825.0,
        appliedBy: 'Farm Field Worker',
        notes: '50% basal potash application incorporated into wet puddle.',
      },
      {
        fertName: 'Zinc Sulphate Heptahydrate (Zn 21%)',
        method: 'SOIL_APPLICATION',
        stage: 'BASAL',
        qty: 12.5,
        daysAgo: 38,
        cost: 550.0,
        appliedBy: 'Trained Agronomist',
        notes: 'Broadcasted across soil surface 48 hours after DAP application to prevent chemical precipitation.',
      },
      {
        fertName: 'Vermicompost (Enriched Eudrilus eugeniae)',
        method: 'BASAL',
        stage: 'BASAL',
        qty: 200.0,
        daysAgo: 42,
        cost: 1600.0,
        appliedBy: 'Organic Field Hand',
        notes: 'Enriched vermicompost blended with neem cake for sustained humus nourishment.',
      },
      {
        fertName: 'Urea (46-0-0)',
        method: 'TOP_DRESSING',
        stage: 'TILLERING',
        qty: 35.0,
        daysAgo: 22,
        cost: 207.2,
        appliedBy: 'Field Labourer',
        notes: 'First top-dressing at active tillering stage. Surface water drained 24 hours prior to broadcast.',
      },
      {
        fertName: 'Azospirillum Biofertilizer (Paddy / Millets)',
        method: 'SOIL_APPLICATION',
        stage: 'TILLERING',
        qty: 4.0,
        daysAgo: 22,
        cost: 120.0,
        appliedBy: 'Field Labourer',
        notes: 'Mixed with 50kg moist FYM and applied along with nitrogen dose.',
      },
      {
        fertName: 'Urea (46-0-0)',
        method: 'TOP_DRESSING',
        stage: 'PANICLE_INITIATION',
        qty: 25.0,
        daysAgo: 6,
        cost: 148.0,
        appliedBy: 'Field Labourer',
        notes: 'Second top dressing at panicle initiation for grain primordial development.',
      },
      {
        fertName: 'Muriate of Potash - MOP (0-0-60)',
        method: 'TOP_DRESSING',
        stage: 'PANICLE_INITIATION',
        qty: 15.0,
        daysAgo: 6,
        cost: 495.0,
        appliedBy: 'Field Labourer',
        notes: 'Remaining 50% potash dose applied to boost grain filling percentage and reduce chaffy grains.',
      },
      {
        fertName: '19-19-19 100% Water Soluble NPK (Fertigation)',
        method: 'FOLIAR',
        stage: 'FLOWERING',
        qty: 5.0,
        daysAgo: 2,
        cost: 450.0,
        appliedBy: 'Knapsack Sprayer Operator',
        notes: 'Foliar nutrition spray (1% concentration) delivered during early morning hours.',
      },
    ];

    for (let sIdx = 0; sIdx < schedule.length; sIdx++) {
      const sch = schedule[sIdx];
      const appId = deterministicUUID(`fertapp-${cycle.id}-${sIdx}`);
      const matchingProduct = seededProducts.find((p) => p.name === sch.fertName);
      const matchingInv = farmInventory.find((i) => i.fertilizerName === sch.fertName);

      const nPct = matchingProduct ? matchingProduct.nitrogenPercent : 0.0;
      const pPct = matchingProduct ? matchingProduct.phosphorusPercent : 0.0;
      const kPct = matchingProduct ? matchingProduct.potassiumPercent : 0.0;

      const nApplied = Number(((sch.qty * nPct) / 100).toFixed(2));
      const pApplied = Number(((sch.qty * pPct) / 100).toFixed(2));
      const kApplied = Number(((sch.qty * kPct) / 100).toFixed(2));

      const appDate = new Date(Date.now() - sch.daysAgo * 86400000);

      await prisma.fertilizerApplication.upsert({
        where: { id: appId },
        update: {
          fertilizerInventoryId: matchingInv?.id,
          fertilizerProductId: matchingProduct?.id,
          fertilizerName: sch.fertName,
          applicationDate: appDate,
          applicationMethod: sch.method,
          growthStage: sch.stage,
          quantityAppliedKg: sch.qty,
          unit: 'kg',
          costInr: sch.cost,
          nitrogenAppliedKg: nApplied,
          phosphorusAppliedKg: pApplied,
          potassiumAppliedKg: kApplied,
          isDeductedFromInventory: true,
          notes: sch.notes,
          appliedBy: sch.appliedBy,
        },
        create: {
          id: appId,
          cropCycleId: cycle.id,
          plotId: cycle.plotId,
          fertilizerInventoryId: matchingInv?.id,
          fertilizerProductId: matchingProduct?.id,
          fertilizerName: sch.fertName,
          applicationDate: appDate,
          applicationMethod: sch.method,
          growthStage: sch.stage,
          quantityAppliedKg: sch.qty,
          unit: 'kg',
          costInr: sch.cost,
          nitrogenAppliedKg: nApplied,
          phosphorusAppliedKg: pApplied,
          potassiumAppliedKg: kApplied,
          isDeductedFromInventory: true,
          notes: sch.notes,
          appliedBy: sch.appliedBy,
        },
      });
      appCount++;
    }
  }

  console.log(`   ├── ✅ Seeded ${seededProducts.length} Official Fertilizers in Master Catalogue`);
  console.log(`   ├── ✅ Seeded ${seededCycles.length} Crop Cycles with Growth Stages`);
  console.log(`   ├── ✅ Seeded ${inventoryItems.length} Fertilizer Inventory Items (with LOW_STOCK & EXPIRED triggers)`);
  console.log(`   └── ✅ Seeded ${appCount} Historical Split Fertilizer Applications with N-P-K analytics`);

  return {
    catalogueCount: seededProducts.length,
    cropCycleCount: seededCycles.length,
    inventoryCount: inventoryItems.length,
    applicationCount: appCount,
  };
}
