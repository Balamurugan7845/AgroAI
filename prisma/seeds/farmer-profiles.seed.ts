import { PrismaClient, RoleEnum } from '@prisma/client';
import { deterministicUUID, DeterministicRandom } from './seed-utils';

export const TN_DISTRICTS = [
  'Thanjavur', 'Tiruvarur', 'Nagapattinam', 'Mayiladuthurai', 'Salem',
  'Erode', 'Coimbatore', 'Madurai', 'Dindigul', 'Villupuram',
  'Tirunelveli', 'Dharmapuri', 'Theni', 'Trichy', 'Virudhunagar',
] as const;

export const TN_DISTRICT_TALUKS: Record<string, string[]> = {
  Thanjavur: ['Thanjavur', 'Kumbakonam', 'Papanasam', 'Pattukkottai', 'Orathanadu'],
  Tiruvarur: ['Tiruvarur', 'Mannargudi', 'Needamangalam', 'Nannilam', 'Valangaiman'],
  Nagapattinam: ['Nagapattinam', 'Kilvelur', 'Vedaranyam', 'Thirukkuvalai'],
  Mayiladuthurai: ['Mayiladuthurai', 'Sirkazhi', 'Tharangambadi', 'Kuthalam'],
  Salem: ['Salem', 'Attur', 'Mettur', 'Omalur', 'Sankari'],
  Erode: ['Erode', 'Gobichettipalayam', 'Bhavani', 'Perundurai', 'Sathyamangalam'],
  Coimbatore: ['Coimbatore North', 'Pollachi', 'Sulur', 'Mettupalayam', 'Anaimalai'],
  Madurai: ['Madurai North', 'Melur', 'Vadipatti', 'Thirumangalam', 'Usilampatti'],
  Dindigul: ['Dindigul', 'Palani', 'Oddanchatram', 'Natham', 'Kodaikanal'],
  Villupuram: ['Villupuram', 'Tindivanam', 'Gingee', 'Vanur', 'Vikravandi'],
  Tirunelveli: ['Tirunelveli', 'Ambasamudram', 'Nanguneri', 'Cheranmahadevi'],
  Dharmapuri: ['Dharmapuri', 'Palacode', 'Pennagaram', 'Harur', 'Pappireddipatti'],
  Theni: ['Theni', 'Periyakulam', 'Bodinayakanur', 'Uthamapalayam', 'Andipatti'],
  Trichy: ['Tiruchirappalli', 'Srirangam', 'Lalgudi', 'Musiri', 'Manapparai'],
  Virudhunagar: ['Virudhunagar', 'Sivakasi', 'Aruppukkottai', 'Rajapalayam', 'Srivilliputhur'],
};

export const TN_VILLAGES = [
  'Alangudi', 'Ammapettai', 'Annamangalam', 'Budalur', 'Cholapuram',
  'Gandharvakottai', 'Iluppur', 'Kallakurichi', 'Kandiyur', 'Kodavasal',
  'Kollidam', 'Koranattukaruppur', 'Madukkur', 'Melattur', 'Nachiyarkoil',
  'Papanasam Mel', 'Pattukottai West', 'Poonthottam', 'Saliamangalam', 'Sundaraperumalkoil',
  'Thirubuvanam', 'Thirukattupalli', 'Thirunageswaram', 'Thiruvaiyaru', 'Valangaiman East'
];

export const SOIL_TYPES = ['Red Loam', 'Clay Loam', 'Black Cotton', 'Sandy Loam', 'Alluvial'];
export const WATER_SOURCES = ['Borewell', 'Open Well', 'Canal (Cauvery/Vaigai)', 'Rainfed Tank', 'Drip Farm Pond'];
export const IRRIGATION_TYPES = ['Drip Irrigation', 'Sprinkler System', 'Furrow & Flood', 'Rainfed'];

export async function seedFarmerProfiles(prisma: PrismaClient) {
  console.log('🌱 Seeding Farmer Profiles & Documents...');
  const rng = new DeterministicRandom(101);

  const farmerUsers = await prisma.user.findMany({
    where: { role: RoleEnum.FARMER },
    select: { id: true, fullName: true, email: true },
    orderBy: { email: 'asc' },
  });

  if (farmerUsers.length === 0) {
    throw new Error('No farmer users found in database. Users must be seeded first.');
  }

  const profiles: any[] = [];
  const documents: any[] = [];

  for (let i = 0; i < farmerUsers.length; i++) {
    const farmer = farmerUsers[i];
    const profileId = deterministicUUID(`farmer-profile-${farmer.id}`);
    const district = TN_DISTRICTS[i % TN_DISTRICTS.length];
    const taluks = TN_DISTRICT_TALUKS[district] || ['Main Taluk'];
    const taluk = rng.pick(taluks);
    const village = rng.pick(TN_VILLAGES);
    const totalLandAreaAcre = Math.round((0.5 + rng.next() * 12.0) * 10) / 10;
    const primarySoilType = rng.pick(SOIL_TYPES);
    const primaryWaterSource = rng.pick(WATER_SOURCES);
    const primaryIrrigationMethod = rng.pick(IRRIGATION_TYPES);
    const pmKisanRegistered = i % 5 !== 0;

    const last4 = (1000 + (i * 37) % 9000).toString();
    const aadhaarNumberMasked = `XXXX-XXXX-${last4}`;
    const farmerIdCardNumber = `TN-UZHAVAN-${district.slice(0, 3).toUpperCase()}-${(20000 + i)}`;

    profiles.push({
      id: profileId,
      userId: farmer.id,
      primaryState: 'Tamil Nadu',
      primaryDistrict: district,
      primaryTaluk: taluk,
      primaryVillage: village,
      totalLandAreaAcre,
      primarySoilType,
      primaryWaterSource,
      primaryIrrigationMethod,
      aadhaarNumberMasked,
      farmerIdCardNumber,
      pmKisanRegistered,
      onboardingCompleted: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const docTypes = [
      { category: 'patta_chitta', title: 'Land Ownership Patta & Chitta', ext: 'pdf', mime: 'application/pdf' },
      { category: 'soil_health_card', title: 'District Soil Health Card', ext: 'pdf', mime: 'application/pdf' },
      { category: 'aadhaar', title: 'Aadhaar Identification Card (Masked)', ext: 'pdf', mime: 'application/pdf' },
    ];

    for (const doc of docTypes) {
      const docId = deterministicUUID(`farmer-doc-${farmer.id}-${doc.category}`);
      documents.push({
        id: docId,
        userId: farmer.id,
        title: doc.title,
        category: doc.category,
        fileKey: `documents/${farmer.id}/${doc.category}.${doc.ext}`,
        fileUrl: `/demo/documents/${farmer.id}/${doc.category}.${doc.ext}`,
        mimeType: doc.mime,
        fileSizeBytes: 245000,
        isVerified: true,
        verifiedAt: new Date('2026-01-15T00:00:00Z'),
        createdAt: new Date(),
      });
    }
  }

  await prisma.farmerProfile.createMany({
    data: profiles,
    skipDuplicates: true,
  });

  await prisma.farmerDocument.createMany({
    data: documents,
    skipDuplicates: true,
  });

  console.log(`   ├── ✅ Seeded ${profiles.length} Farmer Profiles across 15 TN districts`);
  console.log(`   └── ✅ Seeded ${documents.length} Synthetic KYC Farmer Documents`);
  return { profileCount: profiles.length, documentCount: documents.length };
}
