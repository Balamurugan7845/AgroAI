import { SupportedLanguage } from './voice.types';
import { ThanglishNormalizerService } from './thanglish-normalizer.service';

export class SpeechFormatterService {
  /**
   * Cleans and prepares display text for natural TTS speech output.
   * Strips markdown symbols, expands common symbols, and applies Thanglish normalization if applicable.
   */
  static formatForSpeech(displayText: string, language: SupportedLanguage): string {
    if (!displayText || !displayText.trim()) return '';

    let text = displayText;

    // 1. Remove Markdown headers (#, ##, ###)
    text = text.replace(/^#{1,6}\s+/gm, '');

    // 2. Remove Markdown links [Label](url) -> Label
    text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

    // 3. Remove bold / italics (*text*, **text**, _text_, __text__)
    text = text.replace(/(\*\*|__)(.*?)\1/g, '$2');
    text = text.replace(/(\*|_)(.*?)\1/g, '$2');

    // 4. Remove code blocks and inline code (`code`)
    text = text.replace(/```[\s\S]*?```/g, '');
    text = text.replace(/`([^`]+)`/g, '$1');

    // 5. Clean markdown bullet points and numbering (- , * , 1. )
    text = text.replace(/^\s*[-*+]\s+/gm, ', ');
    text = text.replace(/^\s*\d+\.\s+/gm, ', ');

    // 6. Clean table pipes (|) and brackets/parentheses
    text = text.replace(/\|/g, ' ');
    text = text.replace(/[()[\]{}]/g, ' ');

    // 7. Expand common agricultural symbols and units for speech
    if (language === 'ta') {
      text = text.replace(/₹\s*(\d+)/g, '$1 ரூபாய் ');
      text = text.replace(/Rs\.?\s*(\d+)/gi, '$1 ரூபாய் ');
      text = text.replace(/%/g, ' சதவீதம் ');
      text = text.replace(/(\d+)\s*kg\/acre/gi, '$1 கிலோ ஒரு ஏக்கருக்கு ');
      text = text.replace(/(\d+)\s*L\/ha/gi, '$1 லிட்டர் ஒரு ஹெக்டேருக்கு ');
    } else {
      text = text.replace(/₹\s*(\d+)/g, '$1 Rupees ');
      text = text.replace(/Rs\.?\s*(\d+)/gi, '$1 Rupees ');
      text = text.replace(/%/g, ' percent ');
      text = text.replace(/(\d+)\s*kg\/acre/gi, '$1 kg per acre ');
      text = text.replace(/(\d+)\s*L\/ha/gi, '$1 liters per hectare ');
    }

    // 8. Spell out agricultural acronyms for natural phonetic pronunciation
    text = text.replace(/\bNPK\b/g, 'N P K');
    text = text.replace(/\bpH\b/g, 'p H');
    text = text.replace(/\bEC\b/g, 'E C');
    text = text.replace(/\bTNAU\b/g, 'T N A U');
    text = text.replace(/\bICAR\b/g, 'I C A R');
    text = text.replace(/\bDAP\b/g, 'D A P');
    text = text.replace(/\bMOP\b/g, 'M O P');

    // 9. Normalize multiple commas, periods, or whitespace
    text = text.replace(/,\s*,/g, ',');
    text = text.replace(/\.\s*\./g, '.');
    text = text.replace(/\s+/g, ' ').trim();

    // 10. Natural speech length capping (first 2-3 key sentences, max ~450 chars)
    // Ensures snappy sub-3s ElevenLabs response without timeouts or large audio payloads
    if (text.length > 450) {
      const sentenceEnd = text.slice(0, 450).lastIndexOf('.');
      if (sentenceEnd > 120) {
        text = text.slice(0, sentenceEnd + 1);
      } else {
        const commaEnd = text.slice(0, 420).lastIndexOf(',');
        if (commaEnd > 120) {
          text = text.slice(0, commaEnd) + '.';
        } else {
          text = text.slice(0, 420) + '...';
        }
      }
    }

    // 11. If Thanglish or Mixed, normalize Romanized Tamil words into Tamil script
    if (language === 'tanglish' || language === 'mixed') {
      text = ThanglishNormalizerService.normalizeForSpeech(text);
    }

    return text;
  }
}
