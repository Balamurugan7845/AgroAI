import { PrismaClient, RoleEnum } from '@prisma/client';
import { deterministicUUID } from './seed-utils';

export async function seedPermissions(prisma: PrismaClient, roleMapInput?: Record<string, string>) {
  console.log('  ├── 🔑 Seeding Granular Permissions...');

  let roleMap = roleMapInput;
  if (!roleMap) {
    const roles = await prisma.role.findMany();
    roleMap = Object.fromEntries(roles.map((r) => [r.name, r.id]));
  }

  const rolePermissions: Record<RoleEnum, string[]> = {
    [RoleEnum.SUPER_ADMIN]: [
      'admin:all', 'users:manage', 'roles:manage', 'audit:view', 'system:settings',
      'crops:manage', 'schemes:manage', 'experts:verify', 'market:sync', 'ml:manage'
    ],
    [RoleEnum.ADMIN]: [
      'users:read', 'users:verify', 'crops:manage', 'schemes:manage',
      'experts:verify', 'documents:verify', 'notifications:broadcast', 'market:manage'
    ],
    [RoleEnum.EXPERT]: [
      'consultation:answer', 'diagnosis:review', 'advisory:publish', 'crops:read'
    ],
    [RoleEnum.CONTENT_MANAGER]: [
      'schemes:create', 'schemes:update', 'articles:manage', 'cms:manage', 'crops:update'
    ],
    [RoleEnum.FARMER]: [
      'farms:manage', 'plots:manage', 'crops:plan', 'weather:view', 'market:view',
      'disease:scan', 'diary:log', 'expenses:track', 'schemes:view', 'consultation:request'
    ],
    [RoleEnum.SUPPORT_STAFF]: [
      'users:read', 'consultation:triage', 'tickets:resolve', 'notifications:send'
    ],
  };

  let count = 0;
  for (const [roleName, permissions] of Object.entries(rolePermissions)) {
    const roleId = roleMap[roleName];
    if (!roleId) continue;

    for (const action of permissions) {
      await prisma.permission.upsert({
        where: {
          roleId_action: { roleId, action },
        },
        update: {
          description: `Permission to execute ${action} by ${roleName}`,
        },
        create: {
          id: deterministicUUID(`perm_${roleId}_${action}`),
          roleId,
          action,
          description: `Permission to execute ${action} by ${roleName}`,
        },
      });
      count++;
    }
  }

  console.log(`  └── ✅ Seeded ${count} Granular Permissions mapped across 6 RBAC Roles`);
  return count;
}
