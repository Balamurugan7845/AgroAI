import { PrismaClient, RoleEnum } from '@prisma/client';
import { deterministicUUID } from './seed-utils';

export const EXPERT_DETAILS = [
  {
    qualification: 'Ph.D. in Agronomy & Soil Science (TNAU Coimbatore)',
    specialization: 'Crop Health, Integrated Pest Management (IPM), Soil Regeneration',
    organization: 'Tamil Nadu Agricultural University (TNAU)',
    licenseNumber: 'TNAU-AGRI-EXP-0881',
    rating: 4.9,
    consultationFeeInr: 0.0,
    availableLanguages: ['Tamil', 'English'],
    bio: 'Senior Agronomist with 18+ years of field research in Cauvery Delta paddy cropping systems and sustainable soil biology.',
  },
  {
    qualification: 'Ph.D. Plant Pathology (ICAR-SBI)',
    specialization: 'Fungal & Bacterial Diseases in Rice, Sugarcane & Banana',
    organization: 'ICAR - Sugarcane Breeding Institute, Coimbatore',
    licenseNumber: 'ICAR-PATH-2014-042',
    rating: 4.8,
    consultationFeeInr: 0.0,
    availableLanguages: ['Tamil', 'English'],
    bio: 'Specialist in rapid viral/fungal pathogen diagnosis, systemic bactericides, and eco-friendly bio-control agents.',
  },
  {
    qualification: 'M.Tech Agricultural Engineering (Water & Soil)',
    specialization: 'Precision Drip Irrigation, Fertigation & Greenhouse Tech',
    organization: 'National Institute of Agricultural Extension Management',
    licenseNumber: 'AED-TN-ENG-1109',
    rating: 4.7,
    consultationFeeInr: 0.0,
    availableLanguages: ['Tamil', 'English'],
    bio: 'Water resources engineer specializing in micro-irrigation system design, venturi fertigation automation, and farm pond optimization.',
  },
  {
    qualification: 'Ph.D. Horticulture & Post-Harvest Tech',
    specialization: 'Vegetable Crops, Organic Farming & Post-Harvest Storage',
    organization: 'Horticultural College & Research Institute, Periyakulam',
    licenseNumber: 'HCRI-HORT-2016-09',
    rating: 4.9,
    consultationFeeInr: 0.0,
    availableLanguages: ['Tamil', 'English'],
    bio: 'Horticulture specialist focusing on high-density fruit orchards, protected polyhouse cultivation, and cold storage longevity.',
  },
  {
    qualification: 'Ph.D. Entomology & Bio-Pesticides',
    specialization: 'Bio-control of Fall Armyworm, Stem Borer & Sucking Pests',
    organization: 'Krishi Vigyan Kendra (KVK), Vridhachalam',
    licenseNumber: 'KVK-ENTO-2018-77',
    rating: 4.6,
    consultationFeeInr: 0.0,
    availableLanguages: ['Tamil', 'English'],
    bio: 'Agricultural entomologist championing parasitoid release, light traps, and botanical extracts for residue-free crop protection.',
  },
  {
    qualification: 'M.Sc. Agricultural Economics & Farm Management',
    specialization: 'Crop Budgeting, Market Forecasting & Crop Insurance Claims',
    organization: 'Centre for Agricultural and Rural Development Studies (CARDS)',
    licenseNumber: 'CARDS-ECON-2012-33',
    rating: 4.85,
    consultationFeeInr: 0.0,
    availableLanguages: ['Tamil', 'English'],
    bio: 'Farm business analyst advising on cost of cultivation reduction, forward pricing strategies, and PMFBY claim settlements.',
  },
];

export async function seedExpertProfiles(prisma: PrismaClient) {
  console.log('🌱 Seeding Expert Profiles...');

  // Fetch actual expert users from DB
  const expertUsers = await prisma.user.findMany({
    where: { role: RoleEnum.EXPERT },
    select: { id: true, fullName: true, email: true },
    orderBy: { email: 'asc' },
  });

  if (expertUsers.length === 0) {
    throw new Error('No expert users found in database. Users must be seeded first.');
  }

  let count = 0;
  for (let i = 0; i < expertUsers.length; i++) {
    const user = expertUsers[i];
    const exp = EXPERT_DETAILS[i % EXPERT_DETAILS.length];
    const expertId = deterministicUUID(`expert-profile-${user.id}`);

    await prisma.expertProfile.upsert({
      where: { userId: user.id },
      update: {
        specialization: exp.specialization,
        qualification: exp.qualification,
        organization: exp.organization,
        licenseNumber: exp.licenseNumber,
        isVerified: true,
        rating: exp.rating,
        consultationFeeInr: exp.consultationFeeInr,
        availableLanguages: exp.availableLanguages,
        bio: exp.bio,
      },
      create: {
        id: expertId,
        userId: user.id,
        specialization: exp.specialization,
        qualification: exp.qualification,
        organization: exp.organization,
        licenseNumber: exp.licenseNumber,
        isVerified: true,
        rating: exp.rating,
        consultationFeeInr: exp.consultationFeeInr,
        availableLanguages: exp.availableLanguages,
        bio: exp.bio,
      },
    });
    count++;
  }

  console.log(`   └── ✅ Seeded ${count} Expert Profiles with credentials`);
  return count;
}
