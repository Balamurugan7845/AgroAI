import { describe, it } from 'node:test';
import assert from 'node:assert';
import { LanguageDetectorService } from '../language-detector.service';
import { ThanglishNormalizerService } from '../thanglish-normalizer.service';
import { SpeechFormatterService } from '../speech-formatter.service';
import { ElevenLabsTTSService, DEFAULT_VOICES, DEFAULT_MODEL_ID } from '../elevenlabs-tts.service';

describe('AgroAI Voice Agronomist - Multilingual Engine', () => {
  describe('LanguageDetectorService', () => {
    it('Test 1: Identifies pure English input', () => {
      const result = LanguageDetectorService.detect('What is soil pH?');
      assert.strictEqual(result.detectedLanguage, 'en');
    });

    it('Test 2: Identifies pure Tamil Unicode input', () => {
      const result = LanguageDetectorService.detect('மண்ணின் pH அளவு என்ன?');
      assert.strictEqual(result.detectedLanguage, 'ta');
    });

    it('Test 3: Identifies Thanglish question with Romanized markers', () => {
      const result = LanguageDetectorService.detect('Soil pH na enna?');
      assert.strictEqual(result.detectedLanguage, 'tanglish');
    });

    it('Test 4: Identifies Thanglish agricultural crop question', () => {
      const result = LanguageDetectorService.detect('Nellu ku evlo water venum?');
      assert.strictEqual(result.detectedLanguage, 'tanglish');
    });

    it('Test 5: Identifies pure Tamil agricultural requirement query', () => {
      const result = LanguageDetectorService.detect('நெல்லுக்கு எவ்வளவு தண்ணீர் தேவை?');
      assert.strictEqual(result.detectedLanguage, 'ta');
    });

    it('Test 6: Identifies Thanglish symptom description with hyphens and suffixes', () => {
      const result = LanguageDetectorService.detect('Tomato plant-la leaves yellow aaguthu.');
      assert.strictEqual(result.detectedLanguage, 'tanglish');
    });

    it('Test 7: Identifies mixed code-switching (Tamil Unicode + English Latin)', () => {
      const result = LanguageDetectorService.detect('என் tomato plant-la leaf yellow ஆகுது');
      assert.strictEqual(result.detectedLanguage, 'mixed');
    });

    it('Test 8: Honors explicit command to switch to Thanglish', () => {
      const result = LanguageDetectorService.detect('Idha Thanglish la sollu.');
      assert.strictEqual(result.detectedLanguage, 'tanglish');
    });

    it('Test 9: Honors explicit command to switch to Tamil', () => {
      const result = LanguageDetectorService.detect('தமிழில் சொல்லுங்கள்.');
      assert.strictEqual(result.detectedLanguage, 'ta');
    });

    it('Test 10: Retains conversation context on ambiguous short input', () => {
      const result = LanguageDetectorService.detect('ok', 'auto', { previousLanguage: 'tanglish' });
      assert.strictEqual(result.detectedLanguage, 'tanglish');
    });
  });

  describe('ThanglishNormalizerService', () => {
    it('Converts Thanglish sentence while preserving English agricultural terms', () => {
      const input = 'Unga tomato plant-ku soil moisture check pannitu water kudunga.';
      const output = ThanglishNormalizerService.normalizeForSpeech(input);

      // Verify Tamil conversion for pronouns and verbs
      assert.ok(output.includes('உங்க'), 'Should convert "Unga" to "உங்க"');
      assert.ok(output.includes('பண்ணிட்டு'), 'Should convert "pannitu" to "பண்ணிட்டு"');
      assert.ok(output.includes('குடுங்க'), 'Should convert "kudunga" to "குடுங்க"');

      // Verify English agricultural words are preserved
      assert.ok(output.includes('tomato'), 'Should preserve "tomato"');
      assert.ok(output.includes('soil moisture'), 'Should preserve "soil moisture"');
      assert.ok(output.includes('water'), 'Should preserve "water"');
    });

    it('Supports spelling variations of common Thanglish words', () => {
      const variations = [
        { text: 'enna venum', expectedTamil1: 'என்ன', expectedTamil2: 'வேணும்' },
        { text: 'ena veenum', expectedTamil1: 'என்ன', expectedTamil2: 'வேணும்' },
        { text: 'evlo irukku', expectedTamil1: 'எவ்வளவு', expectedTamil2: 'இருக்கு' },
        { text: 'evalo iruku', expectedTamil1: 'எவ்வளவு', expectedTamil2: 'இருக்கு' },
        { text: 'panunga solunga', expectedTamil1: 'பண்ணுங்க', expectedTamil2: 'சொல்லுங்க' },
        { text: 'pannunga sollunga', expectedTamil1: 'பண்ணுங்க', expectedTamil2: 'சொல்லுங்க' },
      ];

      for (const v of variations) {
        const out = ThanglishNormalizerService.normalizeForSpeech(v.text);
        assert.ok(out.includes(v.expectedTamil1), `Failed on ${v.text} for ${v.expectedTamil1}`);
        assert.ok(out.includes(v.expectedTamil2), `Failed on ${v.text} for ${v.expectedTamil2}`);
      }
    });

    it('Handles hyphenated English loanwords with Tamil suffixes', () => {
      const input = 'crop-ku leaf-la';
      const output = ThanglishNormalizerService.normalizeForSpeech(input);
      assert.ok(output.includes('crop-க்கு'), 'Should convert crop-ku to crop-க்கு');
      assert.ok(output.includes('leaf-ல'), 'Should convert leaf-la to leaf-ல');
    });
  });

  describe('SpeechFormatterService', () => {
    it('Strips markdown formatting from speech text', () => {
      const input = '### Recommendation\n- Use **Urea** (20 kg/acre) & [Details](https://agroai.org).\n| Item | Value |';
      const output = SpeechFormatterService.formatForSpeech(input, 'en');

      assert.strictEqual(output.includes('###'), false);
      assert.strictEqual(output.includes('**'), false);
      assert.strictEqual(output.includes('['), false);
      assert.strictEqual(output.includes('('), false);
      assert.strictEqual(output.includes('|'), false);
      assert.ok(output.includes('kg per acre'));
    });

    it('Expands acronyms for clear pronunciation', () => {
      const input = 'Apply NPK fertilizer based on soil pH test.';
      const output = SpeechFormatterService.formatForSpeech(input, 'en');
      assert.ok(output.includes('N P K'));
      assert.ok(output.includes('p H'));
    });
  });

  describe('ElevenLabsTTSService Configuration', () => {
    it('Has valid default verified voices and models', () => {
      assert.strictEqual(DEFAULT_MODEL_ID, 'eleven_multilingual_v2');
      assert.strictEqual(DEFAULT_VOICES.female, 'EXAVITQu4vr4xnSDxMaL');
      assert.strictEqual(DEFAULT_VOICES.male, 'JBFqnCBsd6RMkjVDRZzb');
    });

    it('Confirms ElevenLabs is configured with API key', () => {
      assert.strictEqual(ElevenLabsTTSService.isConfigured(), true);
    });
  });
});

