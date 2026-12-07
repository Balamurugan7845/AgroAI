import { SupportedLanguage } from './voice.types';

export class SpeechRecognitionService {
  /**
   * Returns recommended speech-to-text recognition parameters for client
   * or server based on expected language.
   */
  static getRecognitionLocale(preferredLanguage?: string): {
    locale: string;
    alternativeLocales: string[];
    hintPhrases: string[];
  } {
    if (preferredLanguage === 'ta') {
      return {
        locale: 'ta-IN',
        alternativeLocales: ['en-IN'],
        hintPhrases: [
          'தண்ணீர்', 'பாசனம்', 'உரம்', 'நெல்', 'தக்காளி', 'மண்', 'பூச்சி', 'நோய்',
          'வேளாண்மை', 'வானிலை', 'அரசு திட்டம்', 'டிஏபி', 'யுரியா', 'பொட்டாஷ்'
        ],
      };
    }

    if (preferredLanguage === 'tanglish') {
      return {
        locale: 'ta-IN',
        alternativeLocales: ['en-IN'],
        hintPhrases: [
          'water', 'plant', 'soil', 'evlo', 'venum', 'irukku', 'pannalam', 'kudunga',
          'urea', 'potash', 'drip', 'irrigation', 'tomato', 'paddy', 'crop'
        ],
      };
    }

    // Default English with Indian English locale
    return {
      locale: 'en-IN',
      alternativeLocales: ['ta-IN'],
      hintPhrases: [
        'irrigation', 'fertilizer', 'paddy', 'tomato', 'soil moisture', 'drip',
        'nitrogen', 'phosphorus', 'potassium', 'NPK', 'pH', 'TNAU', 'ICAR'
      ],
    };
  }
}

