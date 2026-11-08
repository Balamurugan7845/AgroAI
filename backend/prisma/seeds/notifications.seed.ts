import { PrismaClient, PriorityLevel, RoleEnum } from '@prisma/client';
import { deterministicUUID, daysAgo } from './seed-utils';

export async function seedNotifications(prisma: PrismaClient) {
  console.log('🌱 Seeding User Notifications (~300 records)...');

  const farmerUsers = await prisma.user.findMany({
    where: { role: RoleEnum.FARMER },
    select: { id: true },
    orderBy: { id: 'asc' },
  });

  if (farmerUsers.length === 0) {
    throw new Error('No farmer users found for notifications.');
  }

  const NOTIFICATION_TEMPLATES: { type: string; title: string; message: string; priority: PriorityLevel; linkUrl: string }[] = [
    {
      type: 'weather_risk',
      title: 'Heavy Rainfall Warning for Delta Region',
      message: 'IMD forecasts heavy to very heavy rainfall over the next 48 hours. Ensure field drainage to protect young crops.',
      priority: 'HIGH',
      linkUrl: '/weather',
    },
    {
      type: 'disease_alert',
      title: 'Stem Borer Alert in Samba Paddy',
      message: 'Favorable humidity for yellow stem borer in your district. Monitor light traps and apply recommended bio-pesticide.',
      priority: 'HIGH',
      linkUrl: '/disease',
    },
    {
      type: 'scheme_deadline',
      title: 'PMFBY Kharif Enrollment Deadline Approaching',
      message: 'Cutoff date for PMFBY paddy crop insurance is in 10 days. Ensure payment at your PACS or CSC centre.',
      priority: 'MEDIUM',
      linkUrl: '/schemes',
    },
    {
      type: 'market_update',
      title: 'Mandi Price Rally: Tomato prices up 14%',
      message: 'Koyambedu wholesale market reports tomato rates increased to Rs. 2,800/Qtl due to lower southern arrivals.',
      priority: 'LOW',
      linkUrl: '/market',
    },
    {
      type: 'consultation',
      title: 'Expert Consultation Reply Received',
      message: 'Dr. R. Soundararajan has reviewed your soil test report and replied to your consultation inquiry.',
      priority: 'MEDIUM',
      linkUrl: '/consultations',
    },
    {
      type: 'irrigation_reminder',
      title: 'Scheduled Drip Fertigation Window Today',
      message: 'Optimal time for vegetative micro-irrigation cycle between 6:30 AM and 9:00 AM.',
      priority: 'MEDIUM',
      linkUrl: '/farms',
    },
  ];

  const notifications: any[] = [];
  const targetCount = 300;

  for (let i = 0; i < targetCount; i++) {
    const farmer = farmerUsers[i % farmerUsers.length];
    const tmpl = NOTIFICATION_TEMPLATES[i % NOTIFICATION_TEMPLATES.length];
    const id = deterministicUUID(`notification-${farmer.id}-${i}`);
    const isRead = i % 3 === 0;
    const createdAt = daysAgo(1 + (i % 30));

    notifications.push({
      id,
      userId: farmer.id,
      type: tmpl.type,
      title: tmpl.title,
      message: tmpl.message,
      priority: tmpl.priority,
      isRead,
      linkUrl: tmpl.linkUrl,
      createdAt,
    });
  }

  for (let i = 0; i < notifications.length; i += 200) {
    const chunk = notifications.slice(i, i + 200);
    await prisma.notification.createMany({
      data: chunk,
      skipDuplicates: true,
    });
  }

  console.log(`   └── ✅ Seeded exactly ${notifications.length} contextual Notifications across demo farmers`);
  return notifications.length;
}
