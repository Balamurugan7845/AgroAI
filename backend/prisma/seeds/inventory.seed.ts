import { PrismaClient } from '@prisma/client';
import { deterministicUUID, DeterministicRandom } from './seed-utils';

export async function seedInventory(prisma: PrismaClient) {
  console.log('🌱 Seeding Farm Inventory (~250 records)...');
  const rng = new DeterministicRandom(1010);

  const farms = await prisma.farm.findMany({ select: { id: true, district: true }, orderBy: { id: 'asc' } });
  if (farms.length === 0) {
    throw new Error('Farms must be seeded before inventory.');
  }

  const ITEMS = [
    { cat: 'seeds', name: 'CR 1009 Sub 1 Certified Seeds', unit: 'Kg', qtyRange: [25, 100], cost: 42 },
    { cat: 'seeds', name: 'CO 51 Paddy Seeds (Class Foundation)', unit: 'Kg', qtyRange: [20, 80], cost: 48 },
    { cat: 'seeds', name: 'VBN 8 Black Gram Seeds', unit: 'Kg', qtyRange: [10, 40], cost: 95 },
    { cat: 'fertilizer', name: 'Neem Coated Urea (46% N)', unit: 'Bags (45kg)', qtyRange: [4, 25], cost: 266 },
    { cat: 'fertilizer', name: 'Di-Ammonium Phosphate (DAP 18:46:0)', unit: 'Bags (50kg)', qtyRange: [3, 20], cost: 1350 },
    { cat: 'fertilizer', name: 'Muriate of Potash (MOP 60% K2O)', unit: 'Bags (50kg)', qtyRange: [2, 15], cost: 1700 },
    { cat: 'pesticide', name: 'Neem Seed Kernel Extract 10000 ppm', unit: 'Litres', qtyRange: [2, 10], cost: 650 },
    { cat: 'pesticide', name: 'Trichoderma viride Bio-fungicide', unit: 'Kg', qtyRange: [5, 25], cost: 180 },
    { cat: 'equipment', name: 'Knapsack Battery Sprayer 16L', unit: 'Units', qtyRange: [1, 3], cost: 3200 },
    { cat: 'equipment', name: 'Drip Lateral Pipes 16mm (Class II)', unit: 'Rolls (100m)', qtyRange: [2, 10], cost: 1250 },
  ];

  const inventory: any[] = [];
  const targetCount = 250;

  for (let i = 0; i < targetCount; i++) {
    const farm = farms[i % farms.length];
    const itemConfig = ITEMS[i % ITEMS.length];
    const id = deterministicUUID(`inv-item-${farm.id}-${i}`);
    const quantity = Math.round(itemConfig.qtyRange[0] + rng.next() * (itemConfig.qtyRange[1] - itemConfig.qtyRange[0]));
    const reorderThreshold = Math.max(1, Math.round(quantity * 0.2));

    inventory.push({
      id,
      farmId: farm.id,
      name: itemConfig.name,
      category: itemConfig.cat,
      quantity: Number(quantity),
      unit: itemConfig.unit,
      reorderThreshold: Number(reorderThreshold),
      costPerUnitInr: itemConfig.cost,
      purchaseDate: new Date('2026-01-15T00:00:00Z'),
      expiryDate: new Date('2027-12-31T00:00:00Z'),
      notes: `Stored in Farm Tool Shed - Bay ${(i % 3) + 1}`,
      updatedAt: new Date(),
    });
  }

  await prisma.inventoryItem.createMany({
    data: inventory,
    skipDuplicates: true,
  });

  console.log(`   └── ✅ Seeded exactly ${inventory.length} Inventory Items across farms`);
  return inventory.length;
}
