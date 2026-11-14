export interface CommodityMeta {
  nameEn: string;
  nameTa: string;
  category: 'Cereal' | 'Pulse' | 'Commercial' | 'Vegetable' | 'Oilseed' | 'Spice' | 'Plantation' | 'Fruit';
  imageUrl: string;
  emoji: string;
  accentColor: string;
}

export const COMMODITY_CATALOG: Record<string, CommodityMeta> = {
  paddy: {
    nameEn: "Paddy (Dhan)",
    nameTa: "நெல்",
    category: "Cereal",
    imageUrl: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80",
    emoji: "🌾",
    accentColor: "from-amber-500/20 to-emerald-500/10 border-amber-500/30 text-amber-500",
  },
  rice: {
    nameEn: "Rice",
    nameTa: "அரிசி",
    category: "Cereal",
    imageUrl: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80",
    emoji: "🌾",
    accentColor: "from-amber-500/20 to-emerald-500/10 border-amber-500/30 text-amber-500",
  },
  cotton: {
    nameEn: "Cotton",
    nameTa: "பருத்தி",
    category: "Commercial",
    imageUrl: "https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=600&q=80",
    emoji: "☁️",
    accentColor: "from-sky-500/20 to-indigo-500/10 border-sky-500/30 text-sky-400",
  },
  maize: {
    nameEn: "Maize (Corn)",
    nameTa: "மக்காச்சோளம்",
    category: "Cereal",
    imageUrl: "https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=600&q=80",
    emoji: "🌽",
    accentColor: "from-yellow-500/20 to-amber-500/10 border-yellow-500/30 text-yellow-500",
  },
  sugarcane: {
    nameEn: "Sugarcane",
    nameTa: "கரும்பு",
    category: "Commercial",
    imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
    emoji: "🎋",
    accentColor: "from-emerald-500/20 to-lime-500/10 border-emerald-500/30 text-emerald-400",
  },
  tomato: {
    nameEn: "Tomato",
    nameTa: "தக்காளி",
    category: "Vegetable",
    imageUrl: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80",
    emoji: "🍅",
    accentColor: "from-rose-500/20 to-red-500/10 border-rose-500/30 text-rose-500",
  },
  onion: {
    nameEn: "Onion",
    nameTa: "வெங்காயம்",
    category: "Vegetable",
    imageUrl: "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=600&q=80",
    emoji: "🧅",
    accentColor: "from-purple-500/20 to-fuchsia-500/10 border-purple-500/30 text-purple-400",
  },
  potato: {
    nameEn: "Potato",
    nameTa: "உருளைக்கிழங்கு",
    category: "Vegetable",
    imageUrl: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80",
    emoji: "🥔",
    accentColor: "from-amber-600/20 to-orange-500/10 border-amber-600/30 text-amber-600",
  },
  turmeric: {
    nameEn: "Turmeric",
    nameTa: "மஞ்சள்",
    category: "Spice",
    imageUrl: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80",
    emoji: "🟡",
    accentColor: "from-amber-400/20 to-yellow-500/10 border-amber-400/30 text-amber-400",
  },
  banana: {
    nameEn: "Banana",
    nameTa: "வாழை",
    category: "Fruit",
    imageUrl: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=600&q=80",
    emoji: "🍌",
    accentColor: "from-yellow-400/20 to-emerald-500/10 border-yellow-400/30 text-yellow-400",
  },
  coconut: {
    nameEn: "Coconut",
    nameTa: "தேங்காய்",
    category: "Plantation",
    imageUrl: "https://images.unsplash.com/photo-1544376798-89aa6b82c6cd?auto=format&fit=crop&w=600&q=80",
    emoji: "🥥",
    accentColor: "from-emerald-600/20 to-stone-500/10 border-emerald-600/30 text-emerald-300",
  },
  groundnut: {
    nameEn: "Groundnut (Peanut)",
    nameTa: "நிலக்கடலை",
    category: "Oilseed",
    imageUrl: "https://images.unsplash.com/photo-1567894340315-735d7c361db0?auto=format&fit=crop&w=600&q=80",
    emoji: "🥜",
    accentColor: "from-amber-700/20 to-orange-600/10 border-amber-700/30 text-amber-500",
  },
  chilli: {
    nameEn: "Chilli (Green/Red)",
    nameTa: "மிளகாய்",
    category: "Spice",
    imageUrl: "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=600&q=80",
    emoji: "🌶️",
    accentColor: "from-red-600/20 to-rose-600/10 border-red-600/30 text-red-500",
  },
  blackgram: {
    nameEn: "Black Gram (Urad)",
    nameTa: "உளுந்து",
    category: "Pulse",
    imageUrl: "https://images.unsplash.com/photo-1585728748178-577c28384c32?auto=format&fit=crop&w=600&q=80",
    emoji: "🫘",
    accentColor: "from-slate-600/20 to-zinc-500/10 border-slate-600/30 text-slate-300",
  },
  greengram: {
    nameEn: "Green Gram (Moong)",
    nameTa: "பாசிப்பயறு",
    category: "Pulse",
    imageUrl: "https://images.unsplash.com/photo-1585728748178-577c28384c32?auto=format&fit=crop&w=600&q=80",
    emoji: "🫘",
    accentColor: "from-emerald-700/20 to-teal-600/10 border-emerald-700/30 text-emerald-400",
  },
  redgram: {
    nameEn: "Red Gram (Toor/Arhar)",
    nameTa: "துவரை",
    category: "Pulse",
    imageUrl: "https://images.unsplash.com/photo-1585728748178-577c28384c32?auto=format&fit=crop&w=600&q=80",
    emoji: "🫘",
    accentColor: "from-orange-500/20 to-amber-600/10 border-orange-500/30 text-orange-400",
  },
  brinjal: {
    nameEn: "Brinjal (Eggplant)",
    nameTa: "கத்தரிக்காய்",
    category: "Vegetable",
    imageUrl: "https://images.unsplash.com/photo-1528825871115-3581a5387919?auto=format&fit=crop&w=600&q=80",
    emoji: "🍆",
    accentColor: "from-purple-700/20 to-indigo-600/10 border-purple-700/30 text-purple-400",
  },
  bhendi: {
    nameEn: "Bhendi (Lady's Finger)",
    nameTa: "வெண்டைக்காய்",
    category: "Vegetable",
    imageUrl: "https://images.unsplash.com/photo-1425543103986-22abb7d7e8d2?auto=format&fit=crop&w=600&q=80",
    emoji: "🥬",
    accentColor: "from-green-600/20 to-emerald-500/10 border-green-600/30 text-green-400",
  },
  mango: {
    nameEn: "Mango",
    nameTa: "மாம்பழம்",
    category: "Fruit",
    imageUrl: "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=600&q=80",
    emoji: "🥭",
    accentColor: "from-amber-500/20 to-yellow-400/10 border-amber-500/30 text-amber-400",
  },
  ginger: {
    nameEn: "Ginger",
    nameTa: "இஞ்சி",
    category: "Spice",
    imageUrl: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80",
    emoji: "🫚",
    accentColor: "from-amber-600/20 to-orange-500/10 border-amber-600/30 text-amber-500",
  },
  garlic: {
    nameEn: "Garlic",
    nameTa: "பூண்டு",
    category: "Spice",
    imageUrl: "https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=600&q=80",
    emoji: "🧄",
    accentColor: "from-slate-400/20 to-zinc-300/10 border-slate-400/30 text-slate-300",
  },
  tapioca: {
    nameEn: "Tapioca (Cassava)",
    nameTa: "மரவள்ளிக்கிழங்கு",
    category: "Vegetable",
    imageUrl: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80",
    emoji: "🍠",
    accentColor: "from-stone-500/20 to-amber-700/10 border-stone-500/30 text-stone-300",
  },
};

export function getCommodityMeta(commodityName: string, commodityTa?: string | null): CommodityMeta {
  const norm = (commodityName || "").toLowerCase().trim();

  // 1. Direct key match
  if (COMMODITY_CATALOG[norm]) {
    const found = COMMODITY_CATALOG[norm];
    return commodityTa ? { ...found, nameTa: commodityTa } : found;
  }

  // 2. Keyword substring matching
  for (const [key, meta] of Object.entries(COMMODITY_CATALOG)) {
    if (norm.includes(key) || key.includes(norm)) {
      return commodityTa ? { ...meta, nameTa: commodityTa } : meta;
    }
  }

  // 3. Fallback generic representation
  return {
    nameEn: commodityName || "Agricultural Commodity",
    nameTa: commodityTa || "விவசாய விளைபொருள்",
    category: "Commercial",
    imageUrl: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=600&q=80",
    emoji: "🌱",
    accentColor: "from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-[#00F5A0]",
  };
}
