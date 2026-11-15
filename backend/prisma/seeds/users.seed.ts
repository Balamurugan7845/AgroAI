import { PrismaClient, RoleEnum } from '@prisma/client';
import { deterministicUUID, hashSeedPassword, daysAgo, DeterministicRandom } from './seed-utils';

export interface SeededUser {
  id: string;
  email: string;
  fullName: string;
  role: RoleEnum;
  phoneNumber: string;
  preferredLanguage: string;
  isActive: boolean;
  createdAt: Date;
}

export const CORE_USERS = {
  superadmin: {
    id: deterministicUUID('usr_superadmin@agroai.org'),
    email: 'superadmin@agroai.org',
    name: 'AgroAI Root Super Administrator',
  },
  admin: {
    id: deterministicUUID('usr_admin@agroai.org'),
    email: 'admin@agroai.org',
    name: 'AgroAI Senior Administrator',
  },
  expert: {
    id: deterministicUUID('usr_expert@agroai.org'),
    email: 'expert@agroai.org',
    name: 'Dr. S. Meenakshi Sundaram',
  },
  content: {
    id: deterministicUUID('usr_content@agroai.org'),
    email: 'content@agroai.org',
    name: 'R. Kausalya (Editorial)',
  },
  support: {
    id: deterministicUUID('usr_support@agroai.org'),
    email: 'support@agroai.org',
    name: 'K. Senthil Kumar',
  },
  farmer: {
    id: deterministicUUID('usr_farmer@agroai.org'),
    email: 'farmer@agroai.org',
    name: 'Ramanathan',
  },
};

export const DEMO_EXPERTS = Array.from({ length: 5 }, (_, idx) => {
  const email = `expert0${idx + 1}@demo.agroai.local`;
  return {
    id: deterministicUUID(`usr_${email}`),
    email,
  };
});

export const DEMO_FARMERS = Array.from({ length: 88 }, (_, idx) => {
  const codeStr = String(idx + 1).padStart(3, '0');
  const email = `farmer${codeStr}@demo.agroai.local`;
  return {
    id: deterministicUUID(`usr_${email}`),
    email,
    name: `Demo Farmer ${codeStr}`,
  };
});

export async function seedUsers(
  prisma: PrismaClient,
  roleMapInput?: Record<string, string>
): Promise<{ demoUsers: SeededUser[]; allUsers: SeededUser[] }> {
  console.log('🌱 Provisioning Exactly 100 Demo Accounts + 6 Core Profiles...');

  let roleMap = roleMapInput;
  if (!roleMap) {
    const roles = await prisma.role.findMany();
    roleMap = Object.fromEntries(roles.map((r) => [r.name, r.id]));
  }

  const defaultPassword = process.env.SEED_DEFAULT_PASSWORD || 'DemoFarmer123!';
  const passwordHash = await hashSeedPassword(defaultPassword);
  const prng = new DeterministicRandom(1001);

  // 1. Core Platform Development Accounts (6 accounts)
  const coreAccounts = [
    {
      email: 'superadmin@agroai.org',
      fullName: 'AgroAI Root Super Administrator',
      role: RoleEnum.SUPER_ADMIN,
      phoneNumber: '+91 98401 00000',
      preferredLanguage: 'en',
    },
    {
      email: 'admin@agroai.org',
      fullName: 'AgroAI Senior Administrator',
      role: RoleEnum.ADMIN,
      phoneNumber: '+91 98401 00001',
      preferredLanguage: 'en',
    },
    {
      email: 'expert@agroai.org',
      fullName: 'Dr. S. Meenakshi Sundaram',
      role: RoleEnum.EXPERT,
      phoneNumber: '+91 98401 00002',
      preferredLanguage: 'ta',
    },
    {
      email: 'content@agroai.org',
      fullName: 'R. Kausalya (Editorial)',
      role: RoleEnum.CONTENT_MANAGER,
      phoneNumber: '+91 98401 00003',
      preferredLanguage: 'en',
    },
    {
      email: 'support@agroai.org',
      fullName: 'K. Senthil Kumar',
      role: RoleEnum.SUPPORT_STAFF,
      phoneNumber: '+91 98401 00004',
      preferredLanguage: 'ta',
    },
    {
      email: 'farmer@agroai.org',
      fullName: 'Balamurugan Ramanathan',
      role: RoleEnum.FARMER,
      phoneNumber: '+91 98401 23456',
      preferredLanguage: 'ta',
    },
  ];

  // 2. Exactly 100 Demo Accounts (1 Super Admin, 2 Admins, 5 Experts, 2 Content Managers, 2 Support Staff, 88 Farmers)
  const demoAccountsData: Array<{
    email: string;
    fullName: string;
    role: RoleEnum;
    phoneNumber: string;
    preferredLanguage: string;
    daysAgoRegistered: number;
    isActive: boolean;
  }> = [];

  // 1 Super Admin
  demoAccountsData.push({
    email: 'superadmin@demo.agroai.local',
    fullName: 'Thiru. R. Venkatesh IAS (Dev SuperAdmin)',
    role: RoleEnum.SUPER_ADMIN,
    phoneNumber: '+91 98400 90001',
    preferredLanguage: 'en',
    daysAgoRegistered: 180,
    isActive: true,
  });

  // 2 Admins
  demoAccountsData.push(
    {
      email: 'admin01@demo.agroai.local',
      fullName: 'Dr. M. Soundararajan (Joint Director)',
      role: RoleEnum.ADMIN,
      phoneNumber: '+91 98400 90002',
      preferredLanguage: 'en',
      daysAgoRegistered: 160,
      isActive: true,
    },
    {
      email: 'admin02@demo.agroai.local',
      fullName: 'Smt. P. Dhanalakshmi (Agricultural Officer)',
      role: RoleEnum.ADMIN,
      phoneNumber: '+91 98400 90003',
      preferredLanguage: 'ta',
      daysAgoRegistered: 150,
      isActive: true,
    }
  );

  // 5 Experts
  const expertNames = [
    { name: 'Dr. K. Ramasamy Ph.D. (Plant Pathology)', lang: 'ta' },
    { name: 'Dr. S. Meenakshi Sundaram (Soil Scientist)', lang: 'ta' },
    { name: 'Er. P. Vignesh M.Tech (Drip Irrigation Engr)', lang: 'en' },
    { name: 'Dr. A. Jayakumar (Entomology Specialist)', lang: 'ta' },
    { name: 'Dr. N. Hemalatha (Horticulture & TNAU Consultant)', lang: 'en' },
  ];
  for (let i = 1; i <= 5; i++) {
    demoAccountsData.push({
      email: `expert0${i}@demo.agroai.local`,
      fullName: expertNames[i - 1].name,
      role: RoleEnum.EXPERT,
      phoneNumber: `+91 98400 9001${i}`,
      preferredLanguage: expertNames[i - 1].lang,
      daysAgoRegistered: 140 - i * 10,
      isActive: true,
    });
  }

  // 2 Content Managers
  demoAccountsData.push(
    {
      email: 'content01@demo.agroai.local',
      fullName: 'R. Kausalya (Editorial & Agri-Circulars)',
      role: RoleEnum.CONTENT_MANAGER,
      phoneNumber: '+91 98400 90021',
      preferredLanguage: 'en',
      daysAgoRegistered: 120,
      isActive: true,
    },
    {
      email: 'content02@demo.agroai.local',
      fullName: 'S. Ilavazhagan (Uzhavan Content Lead)',
      role: RoleEnum.CONTENT_MANAGER,
      phoneNumber: '+91 98400 90022',
      preferredLanguage: 'ta',
      daysAgoRegistered: 110,
      isActive: true,
    }
  );

  // 2 Support Staff
  demoAccountsData.push(
    {
      email: 'support01@demo.agroai.local',
      fullName: 'K. Senthil Kumar (Delta Helpdesk Officer)',
      role: RoleEnum.SUPPORT_STAFF,
      phoneNumber: '+91 98400 90031',
      preferredLanguage: 'ta',
      daysAgoRegistered: 90,
      isActive: true,
    },
    {
      email: 'support02@demo.agroai.local',
      fullName: 'M. Kavitha (Kisan Call Desk Lead)',
      role: RoleEnum.SUPPORT_STAFF,
      phoneNumber: '+91 98400 90032',
      preferredLanguage: 'en',
      daysAgoRegistered: 85,
      isActive: true,
    }
  );

  // 88 Farmers
  const firstNames = [
    'Balamurugan', 'Muthukumar', 'Senthil', 'Murugan', 'Palanisamy', 'Shanmugam',
    'Arumugam', 'Kandasamy', 'Velusamy', 'Govindaraj', 'Duraisamy', 'Kaliappan',
    'Ponnusamy', 'Chinnasamy', 'Marimuthu', 'Veerappan', 'Anbarasan', 'Thangavel',
    'Vaithilingam', 'Chellappa', 'Alagappan', 'Ganesan', 'Subramanian', 'Rajendran',
    'Soundararajan', 'Manikandan', 'Saravanan', 'Jayaraman', 'Dhanasekaran', 'Natarajan',
    'Ilango', 'Karuppasamy', 'Venkatesan', 'Narayanasamy', 'Ramanathan', 'Sivakumar'
  ];
  const lastNames = [
    'Ramanathan', 'Palanisamy', 'Gounder', 'Nadar', 'Thevar', 'Pillai',
    'Naidu', 'Chettiar', 'Udayar', 'Goundan', 'Servai', 'Moopanar',
    'Reddiar', 'Kallar', 'Kavundar', 'Sengunthar', 'Asari', 'Maravar'
  ];
  const femaleNames = [
    'Selvi', 'Karpagam', 'Revathi', 'Sangeetha', 'Vijayalakshmi', 'Deepa',
    'Kavitha', 'Banumathi', 'Meenakshi', 'Padmavathi', 'Vasanthi', 'Anandhi',
    'Saranya', 'Gomathi', 'Kalaiselvi', 'Sasikala', 'Kokila', 'Bhuvaneswari'
  ];

  for (let i = 1; i <= 88; i++) {
    const isFemale = i % 4 === 0;
    const fn = isFemale
      ? femaleNames[(i - 1) % femaleNames.length]
      : firstNames[(i - 1) % firstNames.length];
    const ln = lastNames[(i * 3) % lastNames.length];
    const fullName = `${fn} ${ln}`;
    const codeStr = String(i).padStart(3, '0');
    const email = `farmer${codeStr}@demo.agroai.local`;
    const phone = `+91 94420 ${String(10000 + i)}`;
    const prefLang = i % 3 === 0 ? 'en' : 'ta';
    const daysAgoRegistered = Math.floor(prng.range(5, 175));
    const isActive = i !== 77 && i !== 83;

    demoAccountsData.push({
      email,
      fullName,
      role: RoleEnum.FARMER,
      phoneNumber: phone,
      preferredLanguage: prefLang,
      daysAgoRegistered,
      isActive,
    });
  }

  const allAccountsToSeed = [
    ...coreAccounts.map((c) => ({ ...c, daysAgoRegistered: 180, isActive: true })),
    ...demoAccountsData,
  ];

  const seededList: SeededUser[] = [];
  const demoSeededList: SeededUser[] = [];

  for (const acc of allAccountsToSeed) {
    const id = deterministicUUID(`usr_${acc.email}`);
    const regDate = daysAgo(acc.daysAgoRegistered);

    const user = await prisma.user.upsert({
      where: { email: acc.email },
      update: {
        fullName: acc.fullName,
        role: acc.role,
        passwordHash,
        phoneNumber: acc.phoneNumber,
        preferredLanguage: acc.preferredLanguage,
        isActive: acc.isActive,
        isEmailVerified: true,
      },
      create: {
        id,
        email: acc.email,
        fullName: acc.fullName,
        role: acc.role,
        passwordHash,
        phoneNumber: acc.phoneNumber,
        preferredLanguage: acc.preferredLanguage,
        isActive: acc.isActive,
        isEmailVerified: true,
        createdAt: regDate,
      },
    });

    const roleId = roleMap[acc.role];
    if (roleId) {
      await prisma.userRole.upsert({
        where: {
          userId_roleId: { userId: user.id, roleId },
        },
        update: {},
        create: {
          id: deterministicUUID(`ur_${user.id}_${roleId}`),
          userId: user.id,
          roleId,
        },
      });
    }

    await prisma.userPreference.upsert({
      where: { userId: user.id },
      update: {
        language: acc.preferredLanguage,
      },
      create: {
        id: deterministicUUID(`pref_${user.id}`),
        userId: user.id,
        theme: 'dark',
        accentColor: 'forest',
        layoutDensity: 'comfortable',
        language: acc.preferredLanguage,
        timezone: 'Asia/Kolkata',
        currency: 'INR',
        landUnit: 'acre',
      },
    });

    // Initialize 2FA as disabled by default (enabled only if the user manually sets up Authenticator App)
    await prisma.userSecuritySettings.upsert({
      where: { userId: user.id },
      update: {
        twoFactorEnabled: false,
        twoFactorMethod: 'NONE',
      },
      create: {
        id: deterministicUUID(`sec_${user.id}`),
        userId: user.id,
        twoFactorEnabled: false,
        twoFactorMethod: 'NONE',
        requireMfaForSensitiveActions: false,
        loginNotificationEmail: true,
      },
    });

    const userRecord: SeededUser = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      phoneNumber: user.phoneNumber || '',
      preferredLanguage: user.preferredLanguage,
      isActive: user.isActive,
      createdAt: user.createdAt,
    };

    seededList.push(userRecord);
    if (acc.email.endsWith('@demo.agroai.local')) {
      demoSeededList.push(userRecord);
    }
  }

  console.log(`   ├── ✅ Seeded ${coreAccounts.length} Core Platform Development Accounts`);
  console.log(`   └── ✅ Seeded exactly ${demoAccountsData.length} Demo Accounts across all 6 roles`);
  return { demoUsers: demoSeededList, allUsers: seededList };
}
