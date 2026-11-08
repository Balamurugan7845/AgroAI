import { PrismaClient } from '@prisma/client';
import { deterministicUUID, daysAgo } from './seed-utils';

export async function seedCommunity(prisma: PrismaClient) {
  console.log('🌱 Seeding Farmer Community Posts (~100 records)...');

  const users = await prisma.user.findMany({
    select: { id: true },
    orderBy: { createdAt: 'asc' },
  });

  if (users.length === 0) {
    throw new Error('Users must be seeded before community posts.');
  }

  const POST_TEMPLATES = [
    {
      title: 'Harvested 31 Quintals of CR 1009 Sub 1 Paddy per Acre in Thanjavur!',
      content: 'Using system of rice intensification (SRI) spacing and split fertigation, achieved record yield even after intermittent Delta submergence. Highly recommend soil testing before basal application.',
      cropTag: 'Paddy',
      districtTag: 'Thanjavur',
    },
    {
      title: 'Natural Pest Repellent Recipe: Five-Leaf Herbal Decoction (Ainthilai Kashayam)',
      content: 'Mix leaves of Neem, Pungam, Calotropis (Erukku), Adhatoda, and Castor. Boil in 10L water until reduced to half. Highly effective against sucking pests, aphids and leaf miners.',
      cropTag: 'Vegetable',
      districtTag: 'Madurai',
    },
    {
      title: 'Severe Fall Armyworm Alert for Maize Farmers in Salem / Erode Belt',
      content: 'Early whorl damage spotted across multiple plots in Perundurai taluk. Please inspect your crop within 25 days of sowing. Apply Bacillus thuringiensis or pheromone traps immediately.',
      cropTag: 'Maize',
      districtTag: 'Erode',
    },
    {
      title: 'Drip system clogging with hard borewell water — what is the best acid treatment?',
      content: 'My borewell water in Coimbatore has high calcium carbonates. The drip emitters are getting clogged within 3 months. Has anyone tried hydrochloric acid flush? What ratio do you recommend?',
      cropTag: 'Banana',
      districtTag: 'Coimbatore',
    },
    {
      title: 'Pros and Cons of direct seeded rice (DSR) vs traditional transplanting in Tamil Nadu',
      content: 'With labor charges rising to Rs. 500/day during peak transplanting season, I am evaluating DSR with laser land levelling. Looking for farmers with multi-season experience.',
      cropTag: 'Paddy',
      districtTag: 'Tiruvarur',
    },
    {
      title: 'Kisan Credit Card renewal experience at Cooperative Bank',
      content: 'Document verification was smooth with the newly introduced digitized land records portal. Received prompt repayment interest subvention credit within 5 working days.',
      cropTag: 'General',
      districtTag: 'Trichy',
    },
  ];

  const posts: any[] = [];
  const targetPostCount = 100;

  for (let i = 0; i < targetPostCount; i++) {
    const author = users[i % users.length];
    const tmpl = POST_TEMPLATES[i % POST_TEMPLATES.length];
    const postId = deterministicUUID(`comm-post-${i}`);
    const daysOffset = 1 + (i % 90);
    const createdAt = daysAgo(daysOffset);
    const upvotes = 5 + (i % 25);
    const answersCount = 2 + (i % 6);

    posts.push({
      id: postId,
      authorId: author.id,
      title: `${tmpl.title} #${i + 1}`,
      content: tmpl.content,
      cropTag: tmpl.cropTag,
      districtTag: tmpl.districtTag,
      upvotes,
      answersCount,
      isResolved: i % 2 === 0,
      createdAt,
    });
  }

  await prisma.communityPost.createMany({
    data: posts,
    skipDuplicates: true,
  });

  console.log(`   └── ✅ Seeded ${posts.length} Farmer Community Discussions & Tips`);
  return posts.length;
}
