import { PrismaClient, RoleEnum } from '@prisma/client';
import { deterministicUUID } from './seed-utils';

export async function seedRoles(prisma: PrismaClient) {
  console.log('  ├── 🛡️  Seeding RBAC Roles...');

  const roles = [
    { name: RoleEnum.SUPER_ADMIN, description: 'Full platform administrative control and system governance' },
    { name: RoleEnum.ADMIN, description: 'Operational administration, farmer oversight and catalog management' },
    { name: RoleEnum.EXPERT, description: 'Verified agricultural scientist, agronomist and advisory provider' },
    { name: RoleEnum.CONTENT_MANAGER, description: 'Agricultural content, advisories and government scheme editor' },
    { name: RoleEnum.FARMER, description: 'Primary farmer cultivating agricultural land and managing crops' },
    { name: RoleEnum.SUPPORT_STAFF, description: 'Farmer customer support and field facilitation representative' },
  ];

  const roleMap: Record<string, string> = {};

  for (const r of roles) {
    const record = await prisma.role.upsert({
      where: { name: r.name },
      update: { description: r.description },
      create: {
        id: deterministicUUID(`role_${r.name}`),
        name: r.name,
        description: r.description,
      },
    });
    roleMap[r.name] = record.id;
  }

  return roleMap;
}

