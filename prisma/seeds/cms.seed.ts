import { PrismaClient } from '@prisma/client';
import { deterministicUUID } from './seed-utils';

export const CMS_SETTINGS = [
  {
    key: 'cms_homepage_hero',
    value: {
      headlineEn: 'Intelligent AI-Powered Agriculture for Tamil Nadu Farmers',
      headlineTa: 'தமிழ்நாடு விவசாயிகளுக்கான அறிவார்ந்த AI வேளாண் வழிகாட்டி',
      subheadlineEn: 'Real-time hyper-local weather, instant disease diagnostics, predictive market intelligence, and customized government scheme discovery.',
      subheadlineTa: 'உடனடி பயிர் நோய் கண்டறிதல், வானிலை எச்சரிக்கை, சந்தை விலை முன்னறிவிப்பு மற்றும் அரசு மானிய வழிகாட்டி.',
      ctaPrimaryText: 'Explore Crop Advisory',
      ctaPrimaryLink: '/crops',
      ctaSecondaryText: 'Check Market Prices',
      ctaSecondaryLink: '/market',
      heroImageUrl: '/images/hero-farming-tn.jpg',
    },
  },
  {
    key: 'cms_site_announcement',
    value: {
      isActive: true,
      severity: 'INFO',
      messageEn: '🌾 Samba harvest mandi prices are updated live. Check the new Market Intelligence page for daily trends!',
      messageTa: '🌾 சம்பா அறுவடை சந்தை விலைகள் புதுப்பிக்கப்பட்டுள்ளன. தினசரி விலை நிலவரங்களை சந்தை பக்கத்தில் காணவும்!',
      actionUrl: '/market',
    },
  },
  {
    key: 'cms_about_content',
    value: {
      mission: 'To empower 5 million smallholder and progressive farmers across South India with actionable, hyper-local, and climate-resilient agricultural AI tools.',
      partners: [
        'Tamil Nadu Agricultural University (TNAU)',
        'Indian Council of Agricultural Research (ICAR)',
        'Krishi Vigyan Kendras (KVK Network)',
        'Agricultural Engineering Department, GoTN',
      ],
      aiCapabilities: [
        'Computer Vision Leaf Diagnostics (96.8% field accuracy)',
        'Multi-district Agronomic Crop Recommendation Engine',
        'Time-series Mandi Price Elasticity & Forecasting',
        'Real-time Satellite NDVI & Soil Moisture Telemetry',
      ],
    },
  },
  {
    key: 'cms_contact_info',
    value: {
      tollFreeHelpline: '1800-425-AGRO (Toll Free 6:00 AM - 9:00 PM IST)',
      supportEmail: 'support@agroai.org',
      headquartersAddress: 'AgroAI Innovation Center, TNAU Technology Business Incubator, Lawley Road, Coimbatore, Tamil Nadu - 641003',
      regionalCentres: [
        { city: 'Thanjavur', phone: '+91 4362 270110' },
        { city: 'Madurai', phone: '+91 452 2420220' },
        { city: 'Salem', phone: '+91 427 2315050' },
      ],
    },
  },
  {
    key: 'cms_faqs',
    value: [
      {
        question: 'How do I take a leaf photo for accurate disease detection?',
        answer: 'Hold the camera 15-20cm away from the affected leaf in bright natural daylight. Avoid extreme shadows or direct flashlight glare. Ensure both healthy tissue and the disease spot are clearly focused.',
      },
      {
        question: 'Are market prices on AgroAI collected from authentic mandis?',
        answer: 'Yes. Market price data is synchronized daily from the Agmarknet agricultural marketing network and verified regulated market committee (RMC) reports across Tamil Nadu.',
      },
      {
        question: 'Can I apply for government subsidies directly through AgroAI?',
        answer: 'AgroAI performs real-time eligibility screening and provides direct links, verified document checklists, and application guidelines for central and state agriculture portals like PM-KISAN, PMFBY, and Uzhavan App.',
      },
      {
        question: 'How does the crop recommendation system decide which crop is best for my soil?',
        answer: 'Our agronomic recommendation model evaluates your soil NPK test results, pH, regional water availability, historical rainfall patterns, and current market demand to suggest the top 3 highest-yielding and economically viable crops.',
      },
    ],
  },
  {
    key: 'cms_terms_of_service',
    value: {
      version: 'v2.1',
      lastUpdated: '2026-01-01',
      content: 'AgroAI provides agronomic recommendations, market prices, and disease diagnostics for educational and decision-support purposes. Actual field results depend on local soil, climatic, and pest conditions. Consult a qualified agronomist or extension officer before making substantial commercial decisions.',
    },
  },
  {
    key: 'cms_privacy_policy',
    value: {
      version: 'v2.1',
      lastUpdated: '2026-01-01',
      content: 'Farmer farm boundaries, survey numbers, and financial data are strictly protected under enterprise-grade encryption. AgroAI never sells or shares individual farmer data with unauthorized third parties or commercial entities.',
    },
  },
  {
    key: 'system_maintenance_mode',
    value: {
      enabled: false,
      scheduledWindow: null,
      message: 'AgroAI platform is undergoing scheduled agronomic database maintenance. Services will resume shortly.',
    },
  },
];

export async function seedCMS(prisma: PrismaClient) {
  console.log('🌱 Seeding CMS Settings, Announcements, FAQs & Platform Config...');
  let count = 0;

  for (const s of CMS_SETTINGS) {
    const id = deterministicUUID(`setting-${s.key}`);
    await prisma.systemSetting.upsert({
      where: { key: s.key },
      update: {
        value: s.value,
      },
      create: {
        id,
        key: s.key,
        value: s.value,
      },
    });
    count++;
  }

  console.log(`   └── ✅ Seeded ${count} CMS Configuration Records into SystemSetting`);
  return count;
}
