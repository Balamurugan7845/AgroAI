import {
  SupportedLanguage,
  LanguageMode,
  LanguageDetectionResult,
  ConversationLanguageContext,
} from './voice.types';

// Distinctive Tamil/Thanglish lexical markers in Roman script
const THANGLISH_KEYWORDS = new Set([
  // Question words
  'enna', 'ena', 'enathu', 'edhu', 'ethu', 'eppadi', 'epdi', 'engu', 'enga',
  'yen', 'yaen', 'ethukku', 'edhukku', 'evlo', 'evalo', 'yevlo', 'ethana', 'ethanai',
  // Pronouns
  'naa', 'naan', 'enakku', 'enaku', 'en', 'ennoda', 'neenga', 'ninga', 'unga',
  'ungala', 'ungaloda', 'ungalukku', 'ungaluku', 'namma', 'namakku', 'avan', 'aval', 'adhu', 'idhu',
  // Verb roots & inflections
  'pannalam', 'panalam', 'pannunga', 'panunga', 'pannanum', 'pananum', 'pannitu',
  'panitu', 'panna', 'pana', 'pannaren', 'panren', 'pannidunga',
  'venum', 'veenum', 'vendum', 'vendam', 'vaendam',
  'irukku', 'iruku', 'irukkum', 'irukum', 'irukanga', 'irunthathu',
  'kudunga', 'kudukanum', 'kuduthom', 'kuduka',
  'sollunga', 'solunga', 'solla', 'sollu', 'solli',
  'varuma', 'varum', 'varadhu', 'varala',
  'aaguthu', 'aguthu', 'aachu', 'aachu', 'aagirukku', 'aagiduchu',
  'theriyum', 'theriyala', 'puriyala', 'puriyum',
  'paapom', 'paaru', 'paakanum', 'paathutu',
  'podanum', 'podunga', 'potom',
  'thevai', 'theva',
  // Common particles & conjunctions
  'nu', 'dhan', 'than', 'kooda', 'romba', 'aana', 'aanal', 'illa', 'illai',
  'illaye', 'seri', 'apram', 'appuram', 'marupadiyum', 'adhukku', 'idhukku',
  'innikku', 'innaiku', 'naalaikku', 'nalaiki', 'nethu',
  // Agricultural terms in Romanized Tamil
  'nellu', 'nel', 'mannu', 'man', 'thanni', 'thanneer', 'payir', 'payiru',
  'vazhai', 'karumbu', 'thottam', 'pannai', 'velai', 'poochi', 'noi', 'uram',
  'azhugiduchu', 'kaanjipochu', 'pasumai', 'sedhi',
]);

// Strong Thanglish suffixes attached to English or Tamil loanwords
const THANGLISH_SUFFIX_REGEX = /(?:-|\b[a-zA-Z]+)(?:ku|kku|la|oda|ukku|lerndhu|ulerndhu|aachu|aaguthu|aguthu|pannu|podu)\b/i;

// Explicit language command patterns
const EXPLICIT_COMMANDS: Array<{ regex: RegExp; target: SupportedLanguage }> = [
  { regex: /(?:thanglish|tanglish)\s*(?:la|il|lay)?\s*(?:sollu|solunga|sollunga|pesu|explain|reply|speak)/i, target: 'tanglish' },
  { regex: /(?:speak|reply|explain|in)\s*(?:in\s*)?(?:thanglish|tanglish)/i, target: 'tanglish' },
  { regex: /idha\s*(?:thanglish|tanglish)\s*la/i, target: 'tanglish' },
  { regex: /[\u0B80-\u0BFF].*(?:சொல்லுங்கள்|விளக்குங்கள்|பதில்)/i, target: 'ta' },
  { regex: /(?:tamil|tamizh)\s*(?:la|il|lay)?\s*(?:sollu|solunga|sollunga|pesu|explain|reply|speak)/i, target: 'ta' },
  { regex: /(?:speak|reply|explain|answer)\s*(?:in\s*)?(?:tamil|tamizh)/i, target: 'ta' },
  { regex: /(?:speak|reply|explain|answer)\s*(?:in\s*)?english/i, target: 'en' },
  { regex: /english\s*(?:la|il|lay)\s*(?:sollu|solunga|speak)/i, target: 'en' },
];

export class LanguageDetectorService {
  /**
   * Main entry point to detect language of a query.
   */
  static detect(
    text: string,
    mode: LanguageMode = 'auto',
    context?: ConversationLanguageContext
  ): LanguageDetectionResult {
    const trimmed = (text || '').trim();

    if (!trimmed) {
      return {
        detectedLanguage: context?.previousLanguage || 'en',
        confidence: 0.5,
        tamilRatio: 0,
        thanglishScore: 0,
        matchedThanglishMarkers: [],
        reason: 'Empty input, preserved previous context or default English.',
      };
    }

    // 1. Check explicit language commands in the text regardless of mode
    for (const cmd of EXPLICIT_COMMANDS) {
      if (cmd.regex.test(trimmed)) {
        return {
          detectedLanguage: cmd.target,
          confidence: 0.99,
          tamilRatio: 0,
          thanglishScore: 1,
          matchedThanglishMarkers: ['explicit_command'],
          reason: `Explicit instruction to respond in ${cmd.target}.`,
        };
      }
    }

    // 2. If user forced a specific mode (not auto), honor it
    if (mode && mode !== 'auto') {
      return {
        detectedLanguage: mode,
        confidence: 0.95,
        tamilRatio: 0,
        thanglishScore: mode === 'tanglish' ? 1 : 0,
        matchedThanglishMarkers: [],
        reason: `User manually selected ${mode} mode.`,
      };
    }

    // 3. Analyze character distribution
    const tamilChars = (trimmed.match(/[\u0B80-\u0BFF]/g) || []).length;
    const latinChars = (trimmed.match(/[a-zA-Z]/g) || []).length;
    const totalLetters = tamilChars + latinChars;

    const tamilRatio = totalLetters > 0 ? tamilChars / totalLetters : 0;
    const latinRatio = totalLetters > 0 ? latinChars / totalLetters : 0;

    // 4. Case: Predominantly Tamil Unicode
    if (tamilRatio >= 0.75) {
      return {
        detectedLanguage: 'ta',
        confidence: Math.min(0.99, 0.7 + tamilRatio * 0.3),
        tamilRatio,
        thanglishScore: 0,
        matchedThanglishMarkers: [],
        reason: `Predominantly Tamil script (${Math.round(tamilRatio * 100)}% Tamil characters).`,
      };
    }

    // 5. Case: Mixed Tamil script + Latin script
    // Example: "என் tomato plant-la leaf yellow ஆகுது"
    if (tamilChars > 0 && latinChars > 0) {
      if (tamilRatio >= 0.15 && latinRatio >= 0.15) {
        return {
          detectedLanguage: 'mixed',
          confidence: 0.92,
          tamilRatio,
          thanglishScore: 0.8,
          matchedThanglishMarkers: ['code_switch_tamil_script_with_latin'],
          reason: 'Both Tamil script and Latin script present in significant ratios (code-switching).',
        };
      }
    }

    // 6. Case: Pure Latin script (could be English OR Thanglish)
    const words = trimmed
      .toLowerCase()
      .replace(/[^\w\s-]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);

    const matchedMarkers: string[] = [];
    let thanglishPoints = 0;

    for (const w of words) {
      // Direct keyword match
      if (THANGLISH_KEYWORDS.has(w)) {
        matchedMarkers.push(w);
        thanglishPoints += 2.0;
        continue;
      }

      // Check suffixes like plant-ku, leaf-la, water-oda, soil-la
      if (THANGLISH_SUFFIX_REGEX.test(w)) {
        matchedMarkers.push(w);
        thanglishPoints += 2.0;
        continue;
      }

      // Check phonetic endings (e.g. words ending in 'aaguthu', 'pannunga', 'kudunga')
      if (
        w.endsWith('aaguthu') ||
        w.endsWith('aguthu') ||
        w.endsWith('pannalam') ||
        w.endsWith('panalam') ||
        w.endsWith('pannunga') ||
        w.endsWith('panunga') ||
        w.endsWith('kudunga') ||
        w.endsWith('irukku') ||
        w.endsWith('iruku') ||
        w.endsWith('vendum') ||
        w.endsWith('venum')
      ) {
        matchedMarkers.push(w);
        thanglishPoints += 2.5;
        continue;
      }
    }

    const wordCount = Math.max(1, words.length);
    const thanglishDensity = thanglishPoints / wordCount;

    // Strong Thanglish classification:
    // If at least one strong Thanglish word or high marker density
    if (thanglishPoints >= 2.0 || (words.length <= 4 && matchedMarkers.length >= 1)) {
      return {
        detectedLanguage: 'tanglish',
        confidence: Math.min(0.98, 0.6 + thanglishDensity * 0.25),
        tamilRatio: 0,
        thanglishScore: thanglishPoints,
        matchedThanglishMarkers: matchedMarkers,
        reason: `Detected ${matchedMarkers.length} Romanized Tamil markers: [${matchedMarkers.slice(0, 4).join(', ')}]`,
      };
    }

    // 7. Ambiguous short query handling (e.g. "ok", "yes", "tell me more", "how much?")
    // If very short and previous conversation was in Tamil or Thanglish, preserve context!
    if (words.length <= 3 && context?.previousLanguage && context.previousLanguage !== 'en') {
      const isPurelyGeneric = ['ok', 'yes', 'no', 'thanks', 's', 'sure', 'why', 'how', 'next'].includes(trimmed.toLowerCase());
      if (isPurelyGeneric) {
        return {
          detectedLanguage: context.previousLanguage,
          confidence: 0.75,
          tamilRatio: 0,
          thanglishScore: 0,
          matchedThanglishMarkers: ['context_retention'],
          reason: `Ambiguous short message '${trimmed}', retaining previous context language: ${context.previousLanguage}.`,
        };
      }
    }

    // 8. Default: English
    return {
      detectedLanguage: 'en',
      confidence: 0.95,
      tamilRatio: 0,
      thanglishScore: 0,
      matchedThanglishMarkers: [],
      reason: 'No Tamil script or Thanglish lexical markers detected; classified as standard English.',
    };
  }
}

