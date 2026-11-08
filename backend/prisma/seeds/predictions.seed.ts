import { PrismaClient } from '@prisma/client';
import { deterministicUUID, DeterministicRandom, daysAgo } from './seed-utils';

export async function seedPredictions(prisma: PrismaClient) {
  console.log('🌱 Seeding ML Predictions (250 Crop Recommendations, 200 Yield Predictions, 100 Disease Detections)...');
  const rng = new DeterministicRandom(606);

  const farms = await prisma.farm.findMany({
    select: { id: true, district: true, totalArea: true },
    orderBy: { id: 'asc' },
  });

  const crops = await prisma.crop.findMany({
    select: { id: true, nameEn: true, nameTa: true, averageYieldPerAcreKg: true },
    orderBy: { id: 'asc' },
  });

  // 1. Crop Recommendations (~250)
  const recommendations: any[] = [];
  for (let i = 0; i < 250; i++) {
    const farm = farms[i % farms.length];
    const crop = crops[i % crops.length];
    const recId = deterministicUUID(`crop-rec-${farm.id}-${i}`);
    const createdAt = daysAgo(5 + (i % 90));

    const rankedCrops = [
      { name: crop.nameEn, score: 0.94, suitability: 'Highly Suitable' },
      { name: crops[(i + 1) % crops.length].nameEn, score: 0.88, suitability: 'Suitable' },
      { name: crops[(i + 2) % crops.length].nameEn, score: 0.79, suitability: 'Moderately Suitable' },
    ];

    recommendations.push({
      id: recId,
      farmId: farm.id,
      nitrogen: 210,
      phosphorus: 18,
      potassium: 220,
      ph: 6.8,
      temperature: 29.5,
      humidity: 68.0,
      rainfall: 850.0,
      locationDistrict: farm.district,
      recommendedCrops: rankedCrops,
      algorithmUsed: 'Random Forest + XGBoost Ensemble',
      modelVersion: 'v2.4',
      createdAt,
    });
  }

  await prisma.cropRecommendation.createMany({
    data: recommendations,
    skipDuplicates: true,
  });

  // 2. Yield Predictions (~200)
  const predictions: any[] = [];
  for (let i = 0; i < 200; i++) {
    const farm = farms[i % farms.length];
    const crop = crops[i % crops.length];
    const predId = deterministicUUID(`yield-pred-${farm.id}-${i}`);
    const areaAcre = Math.round((1.0 + rng.next() * 4.0) * 10) / 10;
    const baseYieldPerAcre = crop.averageYieldPerAcreKg || 2500;
    const predictedYieldKg = Math.round(baseYieldPerAcre * areaAcre * (0.92 + rng.next() * 0.16));
    const lowerBoundKg = Math.round(predictedYieldKg * 0.9);
    const upperBoundKg = Math.round(predictedYieldKg * 1.1);
    const productionQuintals = Math.round((predictedYieldKg / 100) * 10) / 10;
    const confidenceScore = Math.round((0.84 + rng.next() * 0.14) * 100) / 100;
    const createdAt = daysAgo(15 + (i % 80));

    predictions.push({
      id: predId,
      farmId: farm.id,
      cropName: crop.nameEn,
      district: farm.district,
      season: 'Samba / Kharif',
      areaAcre,
      predictedYieldKg,
      lowerBoundKg,
      upperBoundKg,
      productionQuintals,
      keyInfluencingFactors: {
        ndviVegetationIndex: 0.72,
        soilNutrientIndex: 0.81,
        rainfallAdequacyPercent: 94,
      },
      confidenceScore,
      modelVersion: 'XGBoost-Yield-TN-v1.8',
      createdAt,
    });
  }

  await prisma.yieldPrediction.createMany({
    data: predictions,
    skipDuplicates: true,
  });

  // 3. Disease Detections (~100)
  const DISEASES = [
    {
      disease: 'Rice Blast (Magnaporthe oryzae)',
      diseaseTa: 'நெல் குலை நோய்',
      crop: 'Paddy',
      symptoms: ['Spindle-shaped lesions with grey/white centres', 'Neck rot at flowering stage', 'Panicle breaking'],
      preventive: ['Avoid excessive nitrogen application', 'Maintain field sanitation', 'Treat seed with Pseudomonas @ 10g/kg'],
      chemical: ['Tricyclazole 75% WP @ 120g/acre', 'Azoxystrobin 18.2% + Difenoconazole 11.4% SC @ 200ml/acre'],
      organic: ['Neem oil 3% spray (30ml/L)', 'Panchagavya foliar spray @ 30ml/L'],
    },
    {
      disease: 'Tomato Early Blight (Alternaria solani)',
      diseaseTa: 'தக்காளி இலை கருகல் நோய்',
      crop: 'Tomato',
      symptoms: ['Concentric rings (target board pattern) on older leaves', 'Stem cankers', 'Fruit rot near calyx'],
      preventive: ['Proper staking and aeration', 'Crop rotation with non-solanaceous crops', 'Drip irrigation instead of overhead'],
      chemical: ['Chlorothalonil 75% WP @ 400g/acre', 'Mancozeb 75% WP @ 500g/acre'],
      organic: ['Trichoderma viride foliar spray @ 5g/L', 'Garlic extract spray @ 5%'],
    },
    {
      disease: 'Yellow Vein Mosaic Virus (YVMV)',
      diseaseTa: 'வெண்டை மஞ்சள் நரம்பு தேமல் நோய்',
      crop: 'Bhendi (Okra)',
      symptoms: ['Alternating yellow and green vein network', 'Stunted plant growth', 'Small chlorotic pods'],
      preventive: ['Install yellow sticky traps @ 12/acre', 'Use YVMV resistant varieties (Arka Anamika)', 'Remove collaterals'],
      chemical: ['Imidacloprid 17.8% SL @ 60ml/acre', 'Thiamethoxam 25% WG @ 40g/acre'],
      organic: ['Neem seed kernel extract (NSKE) 5% spray', 'Ginger-garlic-chilli paste spray'],
    },
    {
      disease: 'Tikka Leaf Spot (Cercospora)',
      diseaseTa: 'வேர்க்கடலை டிக்கா இலைப்புள்ளி நோய்',
      crop: 'Groundnut',
      symptoms: ['Dark brown necrotic spots surrounded by yellow halos', 'Premature defoliation', 'Reduced pod weight'],
      preventive: ['Deep summer plowing', 'Timely weeding and drainage', 'Intercropping with pearl millet'],
      chemical: ['Carbendazim 12% + Mancozeb 63% WP @ 300g/acre', 'Hexaconazole 5% EC @ 200ml/acre'],
      organic: ['Pseudomonas fluorescens 0.2% spray', 'Fermented buttermilk solution 10%'],
    },
    {
      disease: 'Banana Sigatoka Leaf Spot',
      diseaseTa: 'வாழை சிகடோகா இலைப்புள்ளி நோய்',
      crop: 'Banana',
      symptoms: ['Linear reddish-brown streaks parallel to leaf veins', 'Premature leaf drying', 'Improper bunch filling'],
      preventive: ['De-suckering and weed eradication', 'Adequate potassium nutrition', 'Drain waterlogged trenches'],
      chemical: ['Propiconazole 25% EC @ 200ml/acre with mineral oil', 'Carbendazim 50% WP @ 200g/acre'],
      organic: ['Cow urine foliar spray @ 10%', 'Neem cake application @ 250g/plant'],
    },
  ];

  const detections: any[] = [];
  for (let i = 0; i < 100; i++) {
    const farm = farms[i % farms.length];
    const diseaseTemplate = DISEASES[i % DISEASES.length];
    const diseaseId = deterministicUUID(`disease-det-${farm.id}-${i}`);
    const confidence = Math.round((0.86 + rng.next() * 0.12) * 100) / 100;
    const severities = ['mild', 'moderate', 'severe'];
    const severity = severities[i % severities.length];
    const createdAt = daysAgo(2 + (i % 60));

    detections.push({
      id: diseaseId,
      farmId: farm.id,
      imageUrl: `/demo/diseases/${diseaseTemplate.crop.toLowerCase()}_sample_${(i % 5) + 1}.jpg`,
      detectedDisease: diseaseTemplate.disease,
      detectedDiseaseTa: diseaseTemplate.diseaseTa,
      crop: diseaseTemplate.crop,
      confidence,
      severity,
      symptoms: diseaseTemplate.symptoms,
      preventiveGuidance: diseaseTemplate.preventive,
      recommendedChemicalTreatment: diseaseTemplate.chemical,
      recommendedOrganicTreatment: diseaseTemplate.organic,
      requiresExpertConsultation: severity === 'severe',
      expertReviewed: severity === 'severe',
      expertNotes: severity === 'severe' ? 'Confirmed by Dr. R. Soundararajan. Apply systemic fungicide immediately.' : null,
      createdAt,
    });
  }

  await prisma.diseaseDetection.createMany({
    data: detections,
    skipDuplicates: true,
  });

  console.log(`   ├── ✅ Seeded ${recommendations.length} Crop Recommendations`);
  console.log(`   ├── ✅ Seeded ${predictions.length} Yield Predictions`);
  console.log(`   └── ✅ Seeded ${detections.length} Disease Detections`);
  return { recCount: recommendations.length, yieldCount: predictions.length, diseaseCount: detections.length };
}
