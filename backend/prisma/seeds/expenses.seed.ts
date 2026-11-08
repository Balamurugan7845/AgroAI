import { PrismaClient } from '@prisma/client';
import { deterministicUUID, DeterministicRandom, daysAgo } from './seed-utils';

export async function seedExpenses(prisma: PrismaClient) {
  console.log('🌱 Seeding Farm Expenses (~500 records)...');
  const rng = new DeterministicRandom(909);

  const farms = await prisma.farm.findMany({ select: { id: true, district: true }, orderBy: { id: 'asc' } });
  if (farms.length === 0) {
    throw new Error('Farms must be seeded before expenses.');
  }

  const categories = [
    { cat: 'seeds', desc: 'Certified seed purchase', range: [1200, 4500] },
    { cat: 'fertilizers', desc: 'Urea, DAP and MOP bags', range: [2500, 8500] },
    { cat: 'pesticides', desc: 'Bio-pesticide and neem spray', range: [900, 3200] },
    { cat: 'labour', desc: 'Transplanting & weeding wages', range: [3000, 9500] },
    { cat: 'machinery', desc: 'Tractor rental for plowing', range: [2000, 6000] },
    { cat: 'transport', desc: 'Trailer freight to mandi', range: [1000, 3500] },
    { cat: 'water', desc: 'Drip maintenance and canal cess', range: [500, 2200] },
  ];

  const paymentModes = ['cash', 'upi', 'bank_transfer', 'kcc_card'];
  const expenses: any[] = [];
  const targetCount = 500;

  for (let i = 0; i < targetCount; i++) {
    const farm = farms[i % farms.length];
    const cat = categories[i % categories.length];
    const id = deterministicUUID(`expense-${farm.id}-${i}`);
    const amountInr = Math.round(cat.range[0] + rng.next() * (cat.range[1] - cat.range[0]));
    const expenseDate = daysAgo(5 + (i % 120));
    const paymentMode = paymentModes[i % paymentModes.length];

    expenses.push({
      id,
      farmId: farm.id,
      expenseDate,
      category: cat.cat,
      amountInr: Number(amountInr),
      paymentMode,
      vendorName: `Pacs Agro Cooperative - ${farm.district}`,
      notes: `${cat.desc} (Batch #${(i % 20) + 1})`,
      createdAt: expenseDate,
    });
  }

  for (let i = 0; i < expenses.length; i += 250) {
    const chunk = expenses.slice(i, i + 250);
    await prisma.expense.createMany({
      data: chunk,
      skipDuplicates: true,
    });
  }

  console.log(`   └── ✅ Seeded exactly ${expenses.length} Farm Expenses across categories`);
  return expenses.length;
}
