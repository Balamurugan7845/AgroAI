import { PrismaClient } from '@prisma/client';
import { deterministicUUID, DeterministicRandom, daysAgo } from './seed-utils';

export interface MarketCommodityConfig {
  commodity: string;
  commodityTa: string;
  variety: string;
  baseModalPrice: number; // in Rs/Quintal
  spreadPercent: number;
}

export const TN_MARKET_COMMODITIES: MarketCommodityConfig[] = [
  { commodity: 'Paddy (Dhan)', commodityTa: 'நெல்', variety: 'Common / Samba', baseModalPrice: 2350, spreadPercent: 0.08 },
  { commodity: 'Banana', commodityTa: 'வாழை', variety: 'Poovan / G9', baseModalPrice: 3200, spreadPercent: 0.15 },
  { commodity: 'Tomato', commodityTa: 'தக்காளி', variety: 'Hybrid Local', baseModalPrice: 2800, spreadPercent: 0.30 },
  { commodity: 'Onion (Shallot)', commodityTa: 'சின்ன வெங்காயம்', variety: 'Bellary / Small Onion', baseModalPrice: 4200, spreadPercent: 0.25 },
  { commodity: 'Brinjal', commodityTa: 'கத்திரிக்காய்', variety: 'Green Round', baseModalPrice: 2400, spreadPercent: 0.18 },
  { commodity: 'Chilli (Green)', commodityTa: 'மிளகாய்', variety: 'G4 Hot', baseModalPrice: 6500, spreadPercent: 0.20 },
  { commodity: 'Groundnut (Pods)', commodityTa: 'வேர்க்கடலை', variety: 'Bold / Pods', baseModalPrice: 7200, spreadPercent: 0.10 },
  { commodity: 'Maize', commodityTa: 'மக்காச்சோளம்', variety: 'Yellow Hybrid', baseModalPrice: 2250, spreadPercent: 0.07 },
  { commodity: 'Turmeric', commodityTa: 'மஞ்சள்', variety: 'Finger Unpolished', baseModalPrice: 14500, spreadPercent: 0.12 },
  { commodity: 'Black Gram (Urad)', commodityTa: 'உளுந்து', variety: 'FAQ Polished', baseModalPrice: 8800, spreadPercent: 0.09 },
];

export const TN_MARKETS = [
  { market: 'Koyambedu Wholesale Market', district: 'Chennai' },
  { market: 'Madurai Mattuthavani Central Market', district: 'Madurai' },
  { market: 'Thanjavur Kamaraj Market', district: 'Thanjavur' },
  { market: 'Erode Regulated Market Committee', district: 'Erode' },
  { market: 'Gandhi Market Tiruchirappalli', district: 'Trichy' },
  { market: 'Salem Anna Fruit & Vegetable Market', district: 'Salem' },
  { market: 'Tirunelveli Nainarkulam Market', district: 'Tirunelveli' },
  { market: 'Coimbatore MGR Wholesale Market', district: 'Coimbatore' },
  { market: 'Oddanchatram Vegetable Market', district: 'Dindigul' },
  { market: 'Villupuram Regulated Market', district: 'Villupuram' },
];

export async function seedMarketPrices(prisma: PrismaClient) {
  console.log('🌱 Seeding Synthetic Historical Market Prices (~2,000 records)...');
  const rng = new DeterministicRandom(404);

  // 10 markets x 10 commodities x 20 sampling dates = 2,000 records
  const records: any[] = [];
  const numDates = 20;

  for (let dIdx = 0; dIdx < numDates; dIdx++) {
    const dayOffset = dIdx * 6;
    const marketDate = daysAgo(dayOffset);
    marketDate.setUTCHours(6, 0, 0, 0);
    const dateStr = marketDate.toISOString().slice(0, 10);

    for (const mkt of TN_MARKETS) {
      for (const com of TN_MARKET_COMMODITIES) {
        const id = deterministicUUID(`market-price-${mkt.market}-${com.commodity}-${dateStr}`);
        
        const seasonalFactor = 1.0 + Math.sin((dIdx / numDates) * Math.PI * 2) * 0.12;
        const randomJitter = 1.0 + (rng.next() - 0.5) * com.spreadPercent;
        const modalPrice = Math.round(com.baseModalPrice * seasonalFactor * randomJitter);
        const minPrice = Math.round(modalPrice * (1.0 - (0.05 + rng.next() * 0.05)));
        const maxPrice = Math.round(modalPrice * (1.0 + (0.05 + rng.next() * 0.08)));
        const arrivalTons = Math.round((15 + rng.next() * 85) * 10) / 10;
        const priceTrend = randomJitter > 1.05 ? 'up' : (randomJitter < 0.95 ? 'down' : 'stable');

        records.push({
          id,
          commodity: com.commodity,
          commodityTa: com.commodityTa,
          variety: com.variety,
          district: mkt.district,
          market: mkt.market,
          state: 'Tamil Nadu',
          minPricePerQuintal: Number(minPrice),
          maxPricePerQuintal: Number(maxPrice),
          modalPricePerQuintal: Number(modalPrice),
          arrivalTons: Number(arrivalTons),
          marketDate,
          priceTrend,
          source: 'AGMARKNET (DEMO SYNTHETIC)',
          lastUpdated: marketDate,
        });
      }
    }
  }

  const chunkSize = 500;
  for (let i = 0; i < records.length; i += chunkSize) {
    const chunk = records.slice(i, i + chunkSize);
    await prisma.marketPrice.createMany({
      data: chunk,
      skipDuplicates: true,
    });
  }

  console.log(`   └── ✅ Seeded exactly ${records.length} Market Price records across 10 Mandis & 10 Commodities`);
  return records.length;
}
