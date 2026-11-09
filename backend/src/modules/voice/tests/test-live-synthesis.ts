import { ElevenLabsTTSService } from '../elevenlabs-tts.service';
import { SpeechFormatterService } from '../speech-formatter.service';

async function testSynthesis() {
  const cases = [
    { name: 'English', text: 'Apply 20 kg per acre of urea for healthy growth.', lang: 'en' as const },
    { name: 'Tamil', text: 'உங்கள் தக்காளி பயிருக்கு தேவையான அளவு நீர் பாசனம் செய்யுங்கள்.', lang: 'ta' as const },
    { name: 'Thanglish', text: 'Unga tomato plant-ku soil moisture check pannitu water kudunga.', lang: 'tanglish' as const }
  ];

  for (const c of cases) {
    const speechText = SpeechFormatterService.formatForSpeech(c.text, c.lang);
    console.log(`[${c.name}] Speech text to ElevenLabs: "${speechText}"`);
    const start = Date.now();
    const res = await ElevenLabsTTSService.synthesize({ text: speechText });
    console.log(`[${c.name}] Success! Received ${res.audioBuffer.length} bytes in ${Date.now() - start}ms. From cache: ${res.fromCache}`);
  }
}

testSynthesis()
  .then(() => {
    console.log('ALL THREE LANGUAGES SYNTHESIZED SUCCESSFULLY VIA ELEVENLABS!');
    process.exit(0);
  })
  .catch((err) => {
    console.error('Synthesis failed:', err);
    process.exit(1);
  });

