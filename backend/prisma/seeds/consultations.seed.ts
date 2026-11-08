import { PrismaClient, RoleEnum } from '@prisma/client';
import { deterministicUUID, daysAgo } from './seed-utils';

export async function seedConsultations(prisma: PrismaClient) {
  console.log('🌱 Seeding Expert Consultations (~50 records)...');

  const expertProfiles = await prisma.expertProfile.findMany({
    select: { id: true, userId: true, specialization: true },
    orderBy: { id: 'asc' },
  });

  if (expertProfiles.length === 0) {
    throw new Error('Expert profiles must be seeded before consultations.');
  }

  const farmerUsers = await prisma.user.findMany({
    where: { role: RoleEnum.FARMER },
    select: { id: true, fullName: true },
    orderBy: { id: 'asc' },
  });

  if (farmerUsers.length === 0) {
    throw new Error('Farmer users must be seeded before consultations.');
  }

  const CONSULTATION_TOPICS = [
    {
      topic: 'Yellowing of Paddy Leaves in Tillering Stage',
      query: 'Observed yellow discoloration and stunted growth in Plot 1 Samba rice after continuous rain.',
      reply: 'Based on your soil report, this is iron/zinc deficiency exacerbated by waterlogging. Drain excess water for 48 hours and apply Zinc Sulphate 21% @ 10kg/acre with 1% Urea foliar spray.',
    },
    {
      topic: 'Whitefly Infestation in Hybrid Tomato Crop',
      query: 'Small white insects observed under leaves; curling of young tomato foliage starting.',
      reply: 'Immediate foliar spray of Neem oil 10,000 ppm (3ml/L) or Acetamiprid 20 SP (0.5g/L). Install yellow sticky traps @ 12 traps/acre to monitor adult whitefly population.',
    },
    {
      topic: 'Optimal Fertigation Schedule for Grand Naine Banana',
      query: 'Transitioning from flood to drip irrigation for 3-acre banana grove; need fertigation dosage.',
      reply: 'Follow the 4-split water soluble fertigation chart: 20-20-20 NPK during vegetative months, switching to 13-0-45 Potash dominant formulation during shooting and bunch filling.',
    },
    {
      topic: 'Pre-sowing Seed Treatment for Black Gram (VBN-8)',
      query: 'Cultivating rice-fallow black gram; want to maximize germination and nodulation.',
      reply: 'Treat seeds with Trichoderma viride @ 4g/kg seed followed by Rhizobium biofertilizer @ 200g/acre seed rate with cooled rice gruel before shadow drying.',
    },
    {
      topic: 'Soil Acidity Amendment Recommendation',
      query: 'Soil test pH is 5.4 in red loam soil; seeking agricultural lime dosage.',
      reply: 'Apply agricultural lime (calcium carbonate) @ 400kg/acre during land preparation at least 2 weeks before sowing to neutralize exchangeable acidity.',
    },
  ];

  const consultations: any[] = [];
  const targetCount = 50;

  for (let i = 0; i < targetCount; i++) {
    const farmer = farmerUsers[i % farmerUsers.length];
    const expert = expertProfiles[i % expertProfiles.length];
    const topicData = CONSULTATION_TOPICS[i % CONSULTATION_TOPICS.length];
    const consultationId = deterministicUUID(`consultation-${farmer.id}-${expert.id}-${i}`);

    const statuses = ['answered', 'answered', 'answered', 'pending'];
    const status = statuses[i % statuses.length];
    const createdAt = daysAgo(20 + (i % 60));

    consultations.push({
      id: consultationId,
      farmerId: farmer.id,
      expertId: expert.id,
      topic: topicData.topic,
      queryText: topicData.query,
      status,
      responseAdvice: status === 'answered' ? topicData.reply : null,
      scheduledTime: daysAgo(15 + (i % 40)),
      rating: status === 'answered' ? 5 : null,
      feedback: status === 'answered' ? 'Prompt, accurate, and extremely helpful agricultural guidance.' : null,
      createdAt,
      updatedAt: status === 'answered' ? new Date(createdAt.getTime() + 7200000) : createdAt,
    });
  }

  await prisma.consultation.createMany({
    data: consultations,
    skipDuplicates: true,
  });

  console.log(`   └── ✅ Seeded ${consultations.length} Consultations between farmers & agricultural scientists`);
  return consultations.length;
}
