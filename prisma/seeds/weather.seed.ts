import { PrismaClient } from '@prisma/client';
import { deterministicUUID, DeterministicRandom, daysAgo } from './seed-utils';

export async function seedWeatherData(prisma: PrismaClient) {
  console.log('🌱 Seeding Weather Records (~365 records across farms)...');
  const rng = new DeterministicRandom(808);

  const farms = await prisma.farm.findMany({ select: { id: true, district: true }, orderBy: { id: 'asc' }, take: 10 });
  if (farms.length === 0) {
    throw new Error('Farms must be seeded before weather records.');
  }

  // 365 records: across 10 farms, ~37 days each
  const records: any[] = [];
  const days = 37;

  for (let d = 0; d < days; d++) {
    const recordedDate = daysAgo(d);
    recordedDate.setUTCHours(12, 0, 0, 0);
    const dateStr = recordedDate.toISOString().slice(0, 10);

    for (const farm of farms) {
      const id = deterministicUUID(`weather-record-${farm.id}-${dateStr}`);
      const baseTemp = 28 + Math.sin((d / 37) * Math.PI) * 4;
      const temperatureC = Math.round((baseTemp + (rng.next() - 0.5) * 3) * 10) / 10;
      const humidityPercent = Math.round((55 + rng.next() * 35) * 10) / 10;
      const rainfallMm = rng.next() > 0.75 ? Math.round(rng.next() * 30 * 10) / 10 : 0.0;
      const windSpeedKmh = Math.round((8 + rng.next() * 14) * 10) / 10;
      const weatherCondition = rainfallMm > 15 ? 'Heavy Rain' : (rainfallMm > 0 ? 'Light Showers' : (humidityPercent > 75 ? 'Partly Cloudy' : 'Sunny / Clear'));

      records.push({
        id,
        farmId: farm.id,
        recordedDate,
        temperatureC,
        humidityPercent,
        rainfallMm,
        windSpeedKmh,
        weatherCondition,
        source: 'IMD Agromet Service (DEMO)',
      });
    }
  }

  const chunkSize = 500;
  for (let i = 0; i < records.length; i += chunkSize) {
    const chunk = records.slice(i, i + chunkSize);
    await prisma.weatherRecord.createMany({
      data: chunk,
      skipDuplicates: true,
    });
  }

  console.log(`   └── ✅ Seeded exactly ${records.length} Weather Records for farm locations`);
  return records.length;
}
