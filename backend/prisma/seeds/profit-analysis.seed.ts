import { PrismaClient } from '@prisma/client';
import { deterministicUUID, DeterministicRandom } from './seed-utils';
import { TN_DISTRICTS } from './farmer-profiles.seed';

export async function seedProfitAnalysis(prisma: PrismaClient) {
  console.log('🌱 Seeding Crop Profitability Benchmarks (~150 mathematically consistent records)...');
  const rng = new DeterministicRandom(707);

  const CROPS_CONFIG = [
    { key: 'paddy_samba', nameEn: 'Paddy (Samba)', nameTa: 'நெல் (சம்பா)', cat: 'cereal', duration: 140, baseYield: 26, modalPrice: 2350, baseCost: 28500 },
    { key: 'cotton_mcu5', nameEn: 'Cotton (MCU-5)', nameTa: 'பருத்தி', cat: 'commercial', duration: 165, baseYield: 11, modalPrice: 7200, baseCost: 32000 },
    { key: 'sugarcane_co86032', nameEn: 'Sugarcane (Co 86032)', nameTa: 'கரும்பு', cat: 'commercial', duration: 360, baseYield: 48, modalPrice: 3100, baseCost: 65000 },
    { key: 'maize_hybrid', nameEn: 'Maize (Hybrid)', nameTa: 'மக்காச்சோளம்', cat: 'cereal', duration: 105, baseYield: 32, modalPrice: 2200, baseCost: 24000 },
    { key: 'groundnut_tmv13', nameEn: 'Groundnut (TMV-13)', nameTa: 'வேர்க்கடலை', cat: 'oilseed', duration: 110, baseYield: 13, modalPrice: 7100, baseCost: 31000 },
    { key: 'ragi_gpu28', nameEn: 'Ragi (Finger Millet)', nameTa: 'கேழ்வரகு', cat: 'cereal', duration: 100, baseYield: 15, modalPrice: 3800, baseCost: 19500 },
    { key: 'turmeric_erode', nameEn: 'Turmeric (Erode Local)', nameTa: 'மஞ்சள்', cat: 'commercial', duration: 270, baseYield: 24, modalPrice: 14200, baseCost: 95000 },
    { key: 'urad_vbn8', nameEn: 'Black Gram (VBN-8)', nameTa: 'உளுந்து', cat: 'pulse', duration: 70, baseYield: 5.2, modalPrice: 8700, baseCost: 16000 },
    { key: 'banana_g9', nameEn: 'Banana (Grand Naine)', nameTa: 'வாழை', cat: 'horticulture', duration: 330, baseYield: 32, modalPrice: 3100, baseCost: 78000 },
    { key: 'tomato_hybrid', nameEn: 'Tomato (Shivam F1)', nameTa: 'தக்காளி', cat: 'horticulture', duration: 120, baseYield: 22, modalPrice: 2600, baseCost: 42000 },
  ];

  // 150 scenario simulations across 10 crops and 15 districts
  const analyses: any[] = [];
  for (let cIdx = 0; cIdx < CROPS_CONFIG.length; cIdx++) {
    const crop = CROPS_CONFIG[cIdx];
    for (let dIdx = 0; dIdx < TN_DISTRICTS.length; dIdx++) {
      const district = TN_DISTRICTS[dIdx];
      const acres = 1.0 + Math.round(rng.next() * 4 * 10) / 10;
      const yieldPerAcre = Math.round((crop.baseYield * (0.9 + rng.next() * 0.25)) * 10) / 10;
      const totalYieldQuintals = Math.round(yieldPerAcre * acres * 10) / 10;
      const pricePerQtl = Math.round(crop.modalPrice * (0.95 + rng.next() * 0.15));

      const costSeeds = Math.round(crop.baseCost * 0.12 * acres);
      const costFertilizers = Math.round(crop.baseCost * 0.22 * acres);
      const costLabour = Math.round(crop.baseCost * 0.28 * acres);
      const costMachinery = Math.round(crop.baseCost * 0.16 * acres);
      const costIrrigation = Math.round(crop.baseCost * 0.10 * acres);
      const costPestManagement = Math.round(crop.baseCost * 0.08 * acres);
      const costHarvesting = Math.round(crop.baseCost * 0.12 * acres);
      const costStorage = Math.round(crop.baseCost * 0.04 * acres);
      const costOther = Math.round(crop.baseCost * 0.03 * acres);

      const subtotal = costSeeds + costFertilizers + costLabour + costMachinery + costIrrigation + costPestManagement + costHarvesting + costStorage + costOther;

      const distanceKm = 15;
      const transportCost = Math.round(totalYieldQuintals * distanceKm * 2.8);
      const grossRevenue = Math.round(totalYieldQuintals * pricePerQtl);
      const mandiFee = Math.round(grossRevenue * 0.01);

      // Strict mathematical consistency:
      const totalCost = subtotal + transportCost + mandiFee;
      const netProfit = grossRevenue - totalCost;
      const profitPerAcre = Math.round(netProfit / acres);
      const roiPercent = Math.round((netProfit / Math.max(1, totalCost)) * 1000) / 10;
      const breakEvenPrice = Math.round(totalCost / Math.max(0.1, totalYieldQuintals));
      const breakEvenYield = Math.round((totalCost / Math.max(1, pricePerQtl)) / acres * 10) / 10;

      analyses.push({
        id: `profit-analysis-${crop.key}-${district.toLowerCase()}`,
        cropKey: crop.key,
        cropName: crop.nameEn,
        cropNameTa: crop.nameTa,
        category: crop.cat,
        district,
        acres,
        yieldPerAcreQuintals: yieldPerAcre,
        totalYieldQuintals,
        pricePerQuintal: pricePerQtl,
        grossRevenue,
        totalCost,
        netProfit,
        profitPerAcre,
        breakEvenPricePerQuintal: breakEvenPrice,
        breakEvenYieldPerAcre: breakEvenYield,
        roiPercent,
        costBreakdown: {
          seeds: costSeeds,
          fertilizers: costFertilizers,
          labour: costLabour,
          machinery: costMachinery,
          irrigation: costIrrigation,
          pestManagement: costPestManagement,
          harvesting: costHarvesting,
          transport: transportCost,
          mandiFees: mandiFee,
          storageAndOther: costStorage + costOther,
        },
        calculatedAt: new Date().toISOString(),
      });
    }
  }

  const id = deterministicUUID('setting-crop_profit_analyses');
  await prisma.systemSetting.upsert({
    where: { key: 'crop_profit_analyses' },
    update: {
      value: analyses,
    },
    create: {
      id,
      key: 'crop_profit_analyses',
      value: analyses,
    },
  });

  console.log(`   └── ✅ Seeded exactly ${analyses.length} mathematically consistent Crop Profitability Benchmarks into SystemSetting`);
  return analyses.length;
}
