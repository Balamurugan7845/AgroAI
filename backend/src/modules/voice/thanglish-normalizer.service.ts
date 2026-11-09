/**
 * Thanglish (Romanized Tamil) Speech Normalizer
 *
 * Converts Romanized Tamil words in AI responses into natural Tamil script
 * for ElevenLabs Multilingual speech synthesis, while preserving technical
 * and agricultural English terms so the voice pronounces them accurately.
 */

// Comprehensive English agricultural, chemical, scientific, and technical terms to keep in English
const PRESERVED_ENGLISH_TERMS = new Set([
  'tomato', 'tomatoes', 'plant', 'plants', 'crop', 'crops', 'soil', 'water',
  'irrigation', 'drip', 'sprinkler', 'leaf', 'leaves', 'stem', 'root', 'roots',
  'flower', 'flowering', 'fruit', 'fruits', 'seed', 'seeds', 'seedling', 'seedlings',
  'fertilizer', 'fertilizers', 'urea', 'potash', 'dap', 'npk', 'mop', 'ssp',
  'zinc', 'boron', 'calcium', 'nitrogen', 'phosphorus', 'potassium', 'micronutrient',
  'micronutrients', 'magnesium', 'sulfur', 'sulphur', 'iron',
  'ph', 'moisture', 'ec', 'tds', 'salinity',
  'pest', 'pests', 'fungus', 'fungi', 'fungicide', 'pesticide', 'insecticide',
  'spray', 'spraying', 'dose', 'dosage', 'volume', 'liters', 'litres', 'liter', 'litre',
  'ml', 'kg', 'grams', 'gram', 'ton', 'tons', 'ppm', 'acre', 'acres', 'hectare', 'hectares',
  'check', 'test', 'level', 'apply', 'maintain', 'control', 'drain', 'prune', 'pump', 'tank',
  'filter', 'pipe', 'valve', 'nozzle', 'pressure', 'flow',
  'blight', 'wilt', 'rot', 'canker', 'mildew', 'borer', 'aphid', 'aphids',
  'whitefly', 'whiteflies', 'thrips', 'mite', 'mites', 'caterpillar', 'virus',
  'weather', 'temperature', 'humidity', 'celsius', 'rain', 'rainfall', 'monsoon',
  'yield', 'market', 'price', 'mandi', 'quintal', 'scheme', 'subsidy', 'kcc',
  'pm-kisan', 'tnau', 'icar', 'organic', 'manure', 'compost', 'vermicompost',
  'neem', 'cake', 'oil', 'pseudomonas', 'trichoderma', 'azospirillum', 'phosphobacteria',
  'nursery', 'field', 'plot', 'farm', 'stage', 'growth', 'harvest', 'harvesting',
  'post-harvest', 'storage', 'disease', 'symptoms', 'deficiency', 'solution', 'treatment',
  'hours', 'minutes', 'schedule', 'am', 'pm', 'morning', 'evening',
]);

// Tamil case postpositions / clitics attached to English loanwords
// e.g. "tomato-ku" -> "tomato-க்கு", "leaf-la" -> "leaf-ல"
const SUFFIX_MAPPING: Record<string, string> = {
  'ku': '-க்கு',
  'kku': '-க்கு',
  'ukku': '-உக்கு',
  'la': '-ல',
  'le': '-ல',
  'oda': '-ஓட',
  'lerndhu': '-லிருந்து',
  'ulerndhu': '-லிருந்து',
  'il': '-இல்',
  'a': '-ஆ',
  'aa': '-ஆ',
  'um': '-உம்',
};

// Rich Thanglish -> Tamil Script Dictionary with spelling variations
const THANGLISH_DICTIONARY: Record<string, string> = {
  // Question words
  enna: 'என்ன',
  ena: 'என்ன',
  enathu: 'என்னது',
  ethu: 'எது',
  edhu: 'எது',
  eppadi: 'எப்படி',
  epdi: 'எப்படி',
  yeppadi: 'எப்படி',
  yepdi: 'எப்படி',
  engu: 'எங்கு',
  enga: 'எங்க',
  yen: 'ஏன்',
  yaen: 'ஏன்',
  ethukku: 'எதுக்கு',
  edhukku: 'எதுக்கு',
  evlo: 'எவ்வளவு',
  evalo: 'எவ்வளவு',
  yevlo: 'எவ்வளவு',
  yevalo: 'எவ்வளவு',
  yevvalavu: 'எவ்வளவு',
  ethana: 'எத்தனை',
  ethanai: 'எத்தனை',

  // Pronouns
  naa: 'நான்',
  naan: 'நான்',
  enakku: 'எனக்கு',
  enaku: 'எனக்கு',
  en: 'என்',
  ennoda: 'என்னோட',
  ennudaiya: 'என்னுடைய',
  neenga: 'நீங்க',
  ninga: 'நீங்க',
  ungal: 'உங்கள்',
  unga: 'உங்க',
  ungala: 'உங்கள',
  ungaloda: 'உங்களோட',
  ungalukku: 'உங்களுக்கு',
  ungaluku: 'உங்களுக்கு',
  namma: 'நம்ம',
  namakku: 'நமக்கு',
  namathu: 'நமது',
  avan: 'அவன்',
  aval: 'அவள்',
  adhu: 'அது',
  adu: 'அது',
  idhu: 'இது',
  idu: 'இது',
  adhukku: 'அதுக்கு',
  idhukku: 'இதுக்கு',
  adhula: 'அதுல',
  idhula: 'இதுல',
  avanga: 'அவங்க',
  ivanga: 'இவங்க',

  // Common Verbs and Conjugations
  pannunga: 'பண்ணுங்க',
  panunga: 'பண்ணுங்க',
  pannidunga: 'பண்ணிடுங்க',
  panidunga: 'பண்ணிடுங்க',
  pannalam: 'பண்ணலாம்',
  panalam: 'பண்ணலாம்',
  pannanum: 'பண்ணனும்',
  pananum: 'பண்ணனும்',
  pannitu: 'பண்ணிட்டு',
  panitu: 'பண்ணிட்டு',
  panittu: 'பண்ணிட்டு',
  panna: 'பண்ண',
  pana: 'பண்ண',
  pannu: 'பண்ணு',
  panu: 'பண்ணு',
  pannaren: 'பண்றேன்',
  panren: 'பண்றேன்',

  venum: 'வேணும்',
  veenum: 'வேணும்',
  vendum: 'வேண்டும்',
  vendam: 'வேண்டாம்',
  vaendam: 'வேண்டாம்',
  thevai: 'தேவை',
  theva: 'தேவை',

  irukku: 'இருக்கு',
  iruku: 'இருக்கு',
  irukkum: 'இருக்கும்',
  irukum: 'இருக்கும்',
  irukanga: 'இருக்காங்க',
  irunthathu: 'இருந்தது',
  irundhathu: 'இருந்தது',
  illai: 'இல்லை',
  illa: 'இல்ல',
  illaye: 'இல்லையே',

  kudunga: 'குடுங்க',
  kudukanum: 'குடுக்கணும்',
  kudukka: 'குடுக்க',
  kuduthom: 'குடுத்தோம்',
  kodunga: 'கொடுங்க',
  kodukanum: 'கொடுக்கணும்',
  kodu: 'கொடு',

  sollunga: 'சொல்லுங்க',
  solunga: 'சொல்லுங்க',
  sollu: 'சொல்லு',
  solla: 'சொல்ல',
  solli: 'சொல்லி',

  varuma: 'வருமா',
  varum: 'வரும்',
  varadhu: 'வராது',
  varala: 'வரல',
  'varum-aa': 'வருமா',

  aaguthu: 'ஆகுது',
  aguthu: 'ஆகுது',
  aagudhu: 'ஆகுது',
  agudhu: 'ஆகுது',
  aachu: 'ஆச்சு',
  aagirukku: 'ஆகியிருக்கு',
  aagiduchu: 'ஆகிடுச்சு',
  aagum: 'ஆகும்',

  theriyum: 'தெரியும்',
  theriyala: 'தெரியல',
  puriyum: 'புரியும்',
  puriyala: 'புரியல',

  paapom: 'பார்ப்போம்',
  paaru: 'பாருங்க',
  paakanum: 'பாக்கணும்',
  paathutu: 'பார்த்துட்டு',
  paarunga: 'பாருங்க',

  podanum: 'போடணும்',
  podunga: 'போடுங்க',
  potom: 'போட்டோம்',
  podalam: 'போடலாம்',
  podu: 'போடு',

  mudiyum: 'முடியும்',
  mudiyadhu: 'முடியாது',
  mudiyala: 'முடியல',

  // Conjunctions, Adverbs, Modifiers
  nu: 'ன்னு',
  dhan: 'தான்',
  than: 'தான்',
  kooda: 'கூட',
  romba: 'ரொம்ப',
  aana: 'ஆனா',
  aanal: 'ஆனால்',
  seri: 'சரி',
  apram: 'அப்புறம்',
  appuram: 'அப்புறம்',
  marupadiyum: 'மறுபடியும்',
  konjam: 'கொஞ்சம்',
  nalla: 'நல்ல',
  nalladhu: 'நல்லது',
  rombave: 'ரொம்பவே',
  mattum: 'மட்டும்',
  kitta: 'கிட்ட',
  ulley: 'உள்ளே',
  veliya: 'வெளிய',
  adhigam: 'அதிகம்',
  adhigama: 'அதிகமா',
  athigam: 'அதிகம்',
  kammi: 'கம்மி',
  kammiya: 'கம்மியா',
  seekiram: 'சீக்கிரம்',
  medhuva: 'மெதுவா',

  // Time & Days
  innikku: 'இன்னைக்கு',
  innaiku: 'இன்னைக்கு',
  naalaikku: 'நாளைக்கு',
  nalaiki: 'நாளைக்கு',
  nethu: 'நேத்து',
  kaala: 'காலையில',
  kaalaila: 'காலையில',
  sayandhram: 'சாயந்திரம்',
  madhyam: 'மதியம்',
  iravu: 'இரவு',
  ippo: 'இப்போ',
  appo: 'அப்போ',

  // Agricultural Terms in Romanized Tamil
  thanni: 'தண்ணீர்',
  thanneer: 'தண்ணீர்',
  thannir: 'தண்ணீர்',
  nellu: 'நெல்',
  nel: 'நெல்',
  mannu: 'மண்',
  man: 'மண்',
  payir: 'பயிர்',
  payiru: 'பயிர்',
  vazhai: 'வாழை',
  karumbu: 'கரும்பு',
  thottam: 'தோட்டம்',
  pannai: 'பண்ணை',
  velai: 'வேலை',
  poochi: 'பூச்சி',
  noi: 'நோய்',
  uram: 'உரம்',
  uramm: 'உரம்',
  pasumai: 'பசுமை',
  sedhi: 'செய்தி',
  kaanjipochu: 'காஞ்சிப்போச்சு',
  azhugiduchu: 'அழுகிடுச்சு',
  ilaye: 'இலையே',
  ila: 'இலை',
  ilai: 'இலை',
  kodi: 'கொடி',
  maram: 'மரம்',
  kattai: 'கட்டை',
  vellamai: 'வெள்ளாமை',
  pasumpasi: 'பசும்பசி',
  aarambam: 'ஆரம்பம்',
  mudivu: 'முடிவு',
  paasanam: 'பாசனம்',
  kattupaadu: 'கட்டுப்பாடு',
};

export class ThanglishNormalizerService {
  /**
   * Normalizes Thanglish or mixed text into speech-optimized text for ElevenLabs.
   *
   * Converts Tamil words written in Latin script into Tamil Unicode script,
   * while keeping English agricultural terminology in clean Latin script.
   *
   * Example:
   * Input:  "Unga tomato plant-ku soil moisture check pannitu water kudunga."
   * Output: "உங்க tomato plant-க்கு soil moisture check பண்ணிட்டு water குடுங்க."
   */
  static normalizeForSpeech(text: string): string {
    if (!text || !text.trim()) return '';

    // Split text into tokens while preserving punctuation and spacing
    const tokens = text.split(/(\s+|[.,!?;:()[\]{}"]+)/);

    const transformed: string[] = [];

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];

      // Punctuation or whitespace, preserve as-is
      if (!token || /^\s+$/.test(token) || /^[.,!?;:()[\]{}"]+$/.test(token)) {
        transformed.push(token);
        continue;
      }

      // If token already has Tamil Unicode, leave untouched
      if (/[\u0B80-\u0BFF]/.test(token)) {
        transformed.push(token);
        continue;
      }

      // Check hyphenated forms (e.g. "tomato-ku", "plant-la", "leaf-oda")
      if (token.includes('-')) {
        const parts = token.split('-');
        if (parts.length === 2) {
          const [base, suffix] = parts;
          const lowerBase = base.toLowerCase();
          const lowerSuffix = suffix.toLowerCase();

          // If suffix is a recognized Tamil case suffix
          if (SUFFIX_MAPPING[lowerSuffix]) {
            const baseTerm = PRESERVED_ENGLISH_TERMS.has(lowerBase)
              ? base
              : THANGLISH_DICTIONARY[lowerBase] || base;
            transformed.push(`${baseTerm}${SUFFIX_MAPPING[lowerSuffix]}`);
            continue;
          }
        }
      }

      const lower = token.toLowerCase();

      // 1. Direct preserved English term (e.g. "tomato", "drip irrigation", "NPK", "fertilizer")
      if (PRESERVED_ENGLISH_TERMS.has(lower)) {
        transformed.push(token);
        continue;
      }

      // 2. Direct Thanglish dictionary hit
      if (THANGLISH_DICTIONARY[lower]) {
        transformed.push(THANGLISH_DICTIONARY[lower]);
        continue;
      }

      // 3. Check if token is an English word with a fused Tamil suffix (e.g. "plantku", "leafla", "waterku")
      let matchedFusedSuffix = false;
      for (const [suffix, tamilSuffix] of Object.entries(SUFFIX_MAPPING)) {
        if (lower.length > suffix.length + 3 && lower.endsWith(suffix)) {
          const root = lower.slice(0, -suffix.length);
          if (PRESERVED_ENGLISH_TERMS.has(root)) {
            // Keep English root, append Tamil suffix with hyphen for clear acoustic separation
            const originalRoot = token.slice(0, -suffix.length);
            transformed.push(`${originalRoot}${tamilSuffix}`);
            matchedFusedSuffix = true;
            break;
          }
        }
      }
      if (matchedFusedSuffix) continue;

      // 4. Default: keep token as-is
      transformed.push(token);
    }

    return transformed.join('');
  }
}
