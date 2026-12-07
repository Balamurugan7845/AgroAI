/**
 * Agricultural Data Normalization Service
 * Handles canonical entity mapping for Tamil Nadu & Indian agricultural datasets:
 * - 38 Tamil Nadu District name aliases (English & Tamil)
 * - Major AGMARKNET / Mandi commodity standardized keys & translations
 * - Unit conversions (Quintals <-> Tonnes <-> Kg, Acres <-> Hectares)
 * - Safe date string parsing across diverse government formats
 */

export const TN_CANONICAL_DISTRICTS: Record<string, { en: string; ta: string }> = {
  thanjavur: { en: 'Thanjavur', ta: 'தஞ்சாவூர்' },
  tanjore: { en: 'Thanjavur', ta: 'தஞ்சாவூர்' },
  tiruvarur: { en: 'Tiruvarur', ta: 'திருவாரூர்' },
  thiruvarur: { en: 'Tiruvarur', ta: 'திருவாரூர்' },
  nagapattinam: { en: 'Nagapattinam', ta: 'நாகப்பட்டினம்' },
  mayiladuthurai: { en: 'Mayiladuthurai', ta: 'மயிலாடுதுறை' },
  cuddalore: { en: 'Cuddalore', ta: 'கடலூர்' },
  madurai: { en: 'Madurai', ta: 'மதுரை' },
  coimbatore: { en: 'Coimbatore', ta: 'கோயம்புத்தூர்' },
  kovai: { en: 'Coimbatore', ta: 'கோயம்புத்தூர்' },
  erode: { en: 'Erode', ta: 'ஈரோடு' },
  salem: { en: 'Salem', ta: 'சேலம்' },
  trichy: { en: 'Tiruchirappalli', ta: 'திருச்சிராப்பள்ளி' },
  tiruchirappalli: { en: 'Tiruchirappalli', ta: 'திருச்சிராப்பள்ளி' },
  tirunelveli: { en: 'Tirunelveli', ta: 'திருநெல்வேலி' },
  nellai: { en: 'Tirunelveli', ta: 'திருநெல்வேலி' },
  dindigul: { en: 'Dindigul', ta: 'திண்டுக்கல்' },
  theni: { en: 'Theni', ta: 'தேனி' },
  dharmapuri: { en: 'Dharmapuri', ta: 'தருமபுரி' },
  krishnagiri: { en: 'Krishnagiri', ta: 'கிருஷ்ணகிரி' },
  pudukkottai: { en: 'Pudukkottai', ta: 'புதுக்கோட்டை' },
  ramanathapuram: { en: 'Ramanathapuram', ta: 'இராமநாதபுரம்' },
  sivaganga: { en: 'Sivaganga', ta: 'சிவகங்கை' },
  thoothukudi: { en: 'Thoothukudi', ta: 'தூத்துக்குடி' },
  tuticorin: { en: 'Thoothukudi', ta: 'தூத்துக்குடி' },
  virudhunagar: { en: 'Virudhunagar', ta: 'விருதுநகர்' },
  karur: { en: 'Karur', ta: 'கரூர்' },
  namakkal: { en: 'Namakkal', ta: 'நாமக்கல்' },
  tiruppur: { en: 'Tiruppur', ta: 'திருப்பூர்' },
  vellore: { en: 'Vellore', ta: 'வேலூர்' },
  tiruvannamalai: { en: 'Tiruvannamalai', ta: 'திருவண்ணாமலை' },
  villupuram: { en: 'Villupuram', ta: 'விழுப்புரம்' },
  kanchipuram: { en: 'Kanchipuram', ta: 'காஞ்சிபுரம்' },
  chengalpattu: { en: 'Chengalpattu', ta: 'செங்கல்பட்டு' },
  tiruvallur: { en: 'Tiruvallur', ta: 'திருவள்ளூர்' },
  chennai: { en: 'Chennai', ta: 'சென்னை' },
  nilgiris: { en: 'The Nilgiris', ta: 'நீலகிரி' },
  ooty: { en: 'The Nilgiris', ta: 'நீலகிரி' },
  tenkasi: { en: 'Tenkasi', ta: 'தென்காசி' },
  ranipet: { en: 'Ranipet', ta: 'ராணிப்பேட்டை' },
  tirupathur: { en: 'Tirupathur', ta: 'திருப்பத்தூர்' },
  kallakurichi: { en: 'Kallakurichi', ta: 'கள்ளக்குறிச்சி' },
  ariyalur: { en: 'Ariyalur', ta: 'அரியலூர்' },
  perambalur: { en: 'Perambalur', ta: 'பெரம்பலூர்' },
  kanyakumari: { en: 'Kanniyakumari', ta: 'கன்னியாகுமரி' },
};

export const CANONICAL_COMMODITIES: Record<string, { en: string; ta: string }> = {
  paddy: { en: 'Paddy (Dhan)', ta: 'நெல் (சம்பா/குறுவை)' },
  rice: { en: 'Paddy (Dhan)', ta: 'நெல்' },
  cotton: { en: 'Cotton (Kapas)', ta: 'பருத்தி' },
  sugarcane: { en: 'Sugarcane', ta: 'கரும்பு' },
  banana: { en: 'Banana (Poovan/Robusta)', ta: 'வாழைப்பழம்' },
  maize: { en: 'Maize (Corn)', ta: 'மக்காச்சோளம்' },
  groundnut: { en: 'Groundnut (Peanut)', ta: 'வேர்க்கடலை' },
  blackgram: { en: 'Black Gram (Urad)', ta: 'உளுந்து' },
  greengram: { en: 'Green Gram (Moong)', ta: 'பாசிப்பயறு' },
  redgram: { en: 'Red Gram (Tur / Arhar)', ta: 'துவரை' },
  turmeric: { en: 'Turmeric (Raw & Finger)', ta: 'மஞ்சள்' },
  chilli: { en: 'Dry Red Chilli', ta: 'மிளகாய்' },
  onion: { en: 'Onion (Bellary / Small)', ta: 'வெங்காயம்' },
  tomato: { en: 'Tomato (Hybrid)', ta: 'தக்காளி' },
  coconut: { en: 'Coconut (De-husked)', ta: 'தேங்காய்' },
};

export class DataNormalizationService {
  /**
   * Resolve any district alias to canonical English and Tamil names
   */
  static normalizeDistrict(rawDistrict: string): { districtEn: string; districtTa: string } {
    if (!rawDistrict) {
      return { districtEn: 'Thanjavur', districtTa: 'தஞ்சாவூர்' };
    }
    const cleanKey = rawDistrict.toLowerCase().replace(/[^a-z]/g, '').trim();
    const match = TN_CANONICAL_DISTRICTS[cleanKey];
    if (match) {
      return { districtEn: match.en, districtTa: match.ta };
    }
    // Capitalize fallback
    const titleCase = rawDistrict.charAt(0).toUpperCase() + rawDistrict.slice(1).trim();
    return { districtEn: titleCase, districtTa: titleCase };
  }

  /**
   * Convenience helper returning solely the canonical English district name
   */
  static normalizeDistrictName(rawDistrict: string): string {
    return this.normalizeDistrict(rawDistrict).districtEn;
  }

  /**
   * Normalize commodity names to standard display and Tamil equivalents
   */
  static normalizeCommodity(rawCommodity: string): { commodityEn: string; commodityTa: string } {
    if (!rawCommodity) {
      return { commodityEn: 'Paddy (Dhan)', commodityTa: 'நெல்' };
    }
    const cleanKey = rawCommodity.toLowerCase().replace(/[^a-z]/g, '').trim();
    for (const [key, mapping] of Object.entries(CANONICAL_COMMODITIES)) {
      if (cleanKey.includes(key)) {
        return { commodityEn: mapping.en, commodityTa: mapping.ta };
      }
    }
    const titleCase = rawCommodity.charAt(0).toUpperCase() + rawCommodity.slice(1).trim();
    return { commodityEn: titleCase, commodityTa: titleCase };
  }

  /**
   * Normalize flexible dates (DD/MM/YYYY, DD-MM-YYYY, YYYY-MM-DD, or ISO strings)
   */
  static normalizeDate(rawDate: unknown): Date {
    if (rawDate instanceof Date && !isNaN(rawDate.getTime())) {
      return rawDate;
    }
    if (typeof rawDate === 'number') {
      return new Date(rawDate);
    }
    if (typeof rawDate === 'string') {
      const trimmed = rawDate.trim();
      // Match DD/MM/YYYY or DD-MM-YYYY
      const ddmmyyyy = trimmed.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
      if (ddmmyyyy) {
        const [, day, month, year] = ddmmyyyy;
        return new Date(Number(year), Number(month) - 1, Number(day));
      }
      const parsed = new Date(trimmed);
      if (!isNaN(parsed.getTime())) {
        return parsed;
      }
    }
    return new Date();
  }

  /**
   * Convert area units to standard Hectares
   */
  static toHectares(value: number, unit: 'acre' | 'hectare' | 'cents' | 'sqft'): number {
    switch (unit) {
      case 'acre':
        return Math.round(value * 0.404686 * 100) / 100;
      case 'cents':
        return Math.round(value * 0.00404686 * 1000) / 1000;
      case 'sqft':
        return Math.round(value * 0.0000092903 * 10000) / 10000;
      case 'hectare':
      default:
        return value;
    }
  }

  /**
   * Convert price units to standard INR per Quintal
   */
  static toPricePerQuintal(value: number, unit: 'kg' | 'quintal' | 'tonne'): number {
    switch (unit) {
      case 'kg':
        return Math.round(value * 100);
      case 'tonne':
        return Math.round(value / 10);
      case 'quintal':
      default:
        return Math.round(value);
    }
  }

  /**
   * Translate agromet weather condition into English & Tamil
   */
  static normalizeWeatherCondition(rawCondition: string): { conditionEn: string; conditionTa: string } {
    const text = (rawCondition || '').toLowerCase();
    if (text.includes('sunny') || text.includes('clear')) {
      return { conditionEn: 'Clear Sky / Sunny', conditionTa: 'தெளிவான வானம்' };
    }
    if (text.includes('partly cloudy')) {
      return { conditionEn: 'Partly Cloudy', conditionTa: 'பகுதி மேகமூட்டம்' };
    }
    if (text.includes('cloudy') || text.includes('overcast')) {
      return { conditionEn: 'Overcast Sky', conditionTa: 'முழு மேகமூட்டம்' };
    }
    if (text.includes('heavy rain')) {
      return { conditionEn: 'Heavy Rain Alert', conditionTa: 'கனமழை எச்சரிக்கை' };
    }
    if (text.includes('thunder') || text.includes('storm')) {
      return { conditionEn: 'Thunderstorms with Rain', conditionTa: 'இடியுடன் கூடிய மழை' };
    }
    if (text.includes('rain') || text.includes('drizzle') || text.includes('shower')) {
      return { conditionEn: 'Light to Moderate Showers', conditionTa: 'மிதமான மழைப்பொழிவு' };
    }
    return { conditionEn: 'Partly Cloudy', conditionTa: 'பகுதி மேகமூட்டம்' };
  }

  static mapWeatherCondition(rawCondition: string): { en: string; ta: string } {
    const norm = this.normalizeWeatherCondition(rawCondition);
    return { en: norm.conditionEn, ta: norm.conditionTa };
  }

  /**
   * Normalize raw Mandi arrival/price record
   */
  static normalizeMandiRecord(raw: any): {
    commodity: string;
    commodityTa?: string;
    market: string;
    district: string;
    state: string;
    minPricePerQuintal: number;
    maxPricePerQuintal: number;
    modalPricePerQuintal: number;
    arrivalTons: number;
    marketDate: Date;
    variety: string;
  } {
    const commodityInfo = this.normalizeCommodity(raw.commodity || raw.commodity_name || 'Paddy (Dhan)');
    const districtInfo = this.normalizeDistrict(raw.district || raw.district_name || 'Thanjavur');
    const market = String(raw.market || raw.market_name || `${districtInfo.districtEn} Regulated Market`).trim();
    const date = this.normalizeDate(raw.arrival_date || raw.market_date || raw.date);

    const min = Number(raw.min_price || raw.minPrice || raw.minPricePerQuintal || 0);
    const max = Number(raw.max_price || raw.maxPrice || raw.maxPricePerQuintal || 0);
    const modal = Number(raw.modal_price || raw.modalPrice || raw.modalPricePerQuintal || (min + max) / 2 || 2000);
    const arrivals = Number(raw.arrival_tons || raw.arrivalTons || raw.arrivals || 0);

    return {
      commodity: commodityInfo.commodityEn,
      commodityTa: commodityInfo.commodityTa,
      market,
      district: districtInfo.districtEn,
      state: raw.state || 'Tamil Nadu',
      minPricePerQuintal: min,
      maxPricePerQuintal: max,
      modalPricePerQuintal: modal,
      arrivalTons: arrivals,
      marketDate: date,
      variety: String(raw.variety || 'Standard FAQ').trim(),
    };
  }

  /**
   * Normalize raw APY Crop Statistic record
   */
  static normalizeCropStatistic(raw: any): {
    state: string;
    district: string;
    crop: string;
    cropTa?: string;
    cropYear: number;
    season: string;
    areaHectares: number;
    productionTonnes: number | null;
    yieldKgPerHectare: number | null;
    source: string;
  } {
    const districtInfo = this.normalizeDistrict(raw.district || raw.district_name || 'Thanjavur');
    const commodityInfo = this.normalizeCommodity(raw.crop || raw.crop_name || 'Rice');
    const year = Number(raw.crop_year || raw.cropYear || raw.year || new Date().getFullYear());
    const season = String(raw.season || 'Whole Year').trim();

    let area = Number(raw.area || raw.areaHectares || 0);
    let prod = raw.production !== undefined && raw.production !== null ? Number(raw.production || raw.productionTonnes) : null;
    let yld = raw.yield !== undefined && raw.yield !== null ? Number(raw.yield || raw.yieldKgPerHectare) : null;

    if (yld === null && prod !== null && area > 0) {
      // Production is in Tonnes, Yield is in kg/ha: (Tonnes * 1000) / Hectares
      yld = Math.round((prod * 1000) / area);
    }

    return {
      state: raw.state || 'Tamil Nadu',
      district: districtInfo.districtEn,
      crop: commodityInfo.commodityEn,
      cropTa: commodityInfo.commodityTa,
      cropYear: year,
      season,
      areaHectares: area,
      productionTonnes: prod,
      yieldKgPerHectare: yld,
      source: String(raw.source || 'Directorate of Economics and Statistics (DES)').trim(),
    };
  }
}
