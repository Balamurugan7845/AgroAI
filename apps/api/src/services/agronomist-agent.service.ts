/**
 * AgroAI - AI Agronomist Agent Service
 * Orchestrates multi-turn pathology follow-up questions, disease symptom
 * validation, climate-disease correlation, and case dossier compilation.
 */

import { generateChatResponse } from './llmService';

export interface FollowUpQuestion {
  id: string;
  questionEn: string;
  questionTa: string;
  category: 'duration' | 'spread' | 'fertilizer' | 'irrigation' | 'pesticide' | 'foliage_level';
  optionsEn: string[];
  optionsTa: string[];
  required: boolean;
}

export interface DiseaseCaseContext {
  crop: string;
  diseaseNameEn: string;
  diseaseNameTa?: string;
  scientificName?: string;
  confidence: number;
  severity: string;
  district: string;
  cv2QualityScore?: number;
  temperature?: number;
  humidity?: number;
  rainfall?: number;
  weatherCondition?: string;
  farmerSymptoms?: string;
  language?: 'en' | 'ta';
}

export class AgronomistAgentService {
  /**
   * Generates dynamic, pathology-calibrated follow-up questions for the farmer
   */
  static getDynamicFollowUpQuestions(context: DiseaseCaseContext): FollowUpQuestion[] {
    const isRice = context.crop.toLowerCase().includes('rice') || context.crop.toLowerCase().includes('paddy');
    const isTomato = context.crop.toLowerCase().includes('tomato');
    const isCotton = context.crop.toLowerCase().includes('cotton');

    const questions: FollowUpQuestion[] = [
      {
        id: 'q_duration',
        questionEn: `Approximately when did you first observe these lesions on your ${context.crop}?`,
        questionTa: `இந்த நோய் அறிகுறிகளை உங்கள் ${context.crop} பயிரில் எத்தனை நாட்களுக்கு முன் கவனித்தீர்கள்?`,
        category: 'duration',
        optionsEn: ['Past 1-3 days (Fresh outbreak)', '4-7 days ago', 'More than a week ago', 'Noticed today'],
        optionsTa: ['கடந்த 1-3 நாட்கள் (புதிய தாக்குதல்)', '4-7 நாட்களுக்கு முன்', 'ஒரு வாரத்திற்கும் மேல்', 'இன்று தான் பார்த்தேன்'],
        required: true,
      },
      {
        id: 'q_spread',
        questionEn: 'How widespread is this condition across your field?',
        questionTa: 'இந்த பாதிப்பு உங்கள் வயலில் எந்த அளவிற்கு பரவியுள்ளது?',
        category: 'spread',
        optionsEn: ['Isolated few plants (< 5%)', 'Scattered circular patches (10-25%)', 'Widespread across most plots (> 40%)'],
        optionsTa: ['ஒரு சில பயிர்கள் மட்டும் (< 5%)', 'வட்ட வட்டமாக சில இடங்களில் (10-25%)', 'வயல் முழுவதும் பரவலாக (> 40%)'],
        required: true,
      },
      {
        id: 'q_fertilizer',
        questionEn: isRice
          ? 'Did you apply Urea or chemical Nitrogen top-dressing within the past 10 days?'
          : 'What fertilizer was applied to the crop recently?',
        questionTa: isRice
          ? 'கடந்த 10 நாட்களுக்குள் யூரியா (Urea) அல்லது தழைச்சத்து உரம் இட்டீர்களா?'
          : 'சமீபத்தில் பயிருக்கு என்ன உரம் இட்டீர்கள்?',
        category: 'fertilizer',
        optionsEn: ['Yes, heavy Urea applied recently', 'Balanced NPK applied', 'Only organic manure / Panchagavya', 'No fertilizer in last 20 days'],
        optionsTa: ['ஆம், சமீபத்தில் யூரியா இடப்பட்டது', 'சமச்சீர் NPK உரம் இடப்பட்டது', 'இயற்கை உரம் / பஞ்சகாவ்யா மட்டும்', 'கடந்த 20 நாட்களாக உரம் இடவில்லை'],
        required: true,
      },
      {
        id: 'q_foliage_level',
        questionEn: isTomato
          ? 'Are the spots appearing on the lowest leaves near the soil, or on upper new shoots?'
          : 'Which part of the plant canopy shows the most severe symptoms?',
        questionTa: isTomato
          ? 'புள்ளிகள் மண்ணுக்கு அருகிலுள்ள கீழ் இலைகளிலா அல்லது மேல் தளிர்களிலா உள்ளன?'
          : 'பயிரின் எந்தப் பகுதியில் தாக்குதல் தீவிரமாக உள்ளது?',
        category: 'foliage_level',
        optionsEn: ['Lower mature leaves near ground', 'Middle canopy & collar nodes', 'Upper flag leaves & panicle neck'],
        optionsTa: ['கீழ் முதிர்ந்த இலைகளில்', 'நடுப்பகுதி இலைகள் மற்றும் கணுக்களில்', 'மேல் கொடி இலை மற்றும் கதிர் கழுத்தில்'],
        required: false,
      },
      {
        id: 'q_irrigation',
        questionEn: 'What is the current soil moisture and irrigation condition in the plot?',
        questionTa: 'தற்போது நிலத்தில் பாசன நீர் நிலை எவ்வாறு உள்ளது?',
        category: 'irrigation',
        optionsEn: ['Continuous standing water (> 2 inches)', 'Alternate Wetting and Drying (AWD)', 'Drip fertigation / Moist soil', 'Dry soil / Water stressed'],
        optionsTa: ['வயலில் தண்ணீர் தேங்கி நிற்கிறது (> 2 அங்குலம்)', 'காய்ச்சலும் பாய்ச்சலும் (AWD முறை)', 'சொட்டு நீர் பாசனம் / மிதமான ஈரம்', 'நீர் பற்றாக்குறை / காய்ந்த நிலம்'],
        required: true,
      },
    ];

    return questions;
  }

  /**
   * Generates a comprehensive AI Agronomist initial assessment
   */
  static async generateInitialAssessment(context: DiseaseCaseContext): Promise<string> {
    const isTa = context.language === 'ta';

    const prompt = `
You are the AgroAI Senior AI Agronomist.
A farmer in ${context.district}, Tamil Nadu has submitted a plant image.
Crop: ${context.crop}
Predicted Disease: ${context.diseaseNameEn} (${context.diseaseNameTa || ''})
Pathogen: ${context.scientificName || 'Crop Pathogen'}
Model Confidence: ${(context.confidence * 100).toFixed(1)}%
Severity: ${context.severity}
OpenCV Image Quality Score: ${context.cv2QualityScore || 85}/100
Current Weather: Temp ${context.temperature || 31}°C, Humidity ${context.humidity || 82}%, Rainfall ${context.rainfall || 0}mm, Condition: ${context.weatherCondition || 'Normal'}
Farmer's Reported Symptoms: ${context.farmerSymptoms || 'Leaf discoloration and spotting'}

Please write a concise, authoritative, and empathetic initial assessment (3-4 paragraphs) in ${isTa ? 'pure Tamil with English technical terms in brackets' : 'clear English'}.
Include:
1. Identification confirmation and visual hallmarks (why the image matches this disease).
2. Climate correlation: How the current humidity (${context.humidity || 82}%) and temperature accelerate or retard this pathogen.
3. Urgent caution advice before applying any chemical spray (emphasizing waiting for Agricultural Officer confirmation).
`;

    try {
      const response = await generateChatResponse({
        message: prompt,
        language: context.language || 'en',
      });

      return response.reply;
    } catch {
      if (isTa) {
        return `கண்டறியப்பட்ட நோய்: **${context.diseaseNameTa || context.diseaseNameEn}** (${(context.confidence * 100).toFixed(1)}% துல்லியம்).
தற்போது ${context.district} பகுதியில் நிலவும் அதிக ஈரப்பதம் (${context.humidity || 82}%) மற்றும் வெப்பநிலை (${context.temperature || 30}°C) இந்த நோய்க் கிருமிகள் வேகமாகப் பரவ சாதகமாக உள்ளது.
உடனடியாக அதிகப்படியான தழைச்சத்து உரங்களை (Urea) தவிர்க்கவும். வேளாண்மை உதவி இயக்குநர் / வேளாண் அலுவலரின் அதிகாரப்பூர்வ பரிந்துரைக்கு இந்நிலை சமர்ப்பிக்கப்பட்டுள்ளது.`;
      }
      return `Detected Pathology: **${context.diseaseNameEn}** with ${(context.confidence * 100).toFixed(1)}% diagnostic confidence.
The prevailing ambient relative humidity (${context.humidity || 82}%) and temperature (${context.temperature || 31}°C) in ${context.district} provide favorable micro-climatic incubation for this pathogen.
Avoid excessive nitrogen top-dressing immediately. This case is being escalated to the Block Agricultural Officer for verified prescription.`;
    }
  }

  /**
   * Synthesizes farmer follow-up Q&A and generates the final agricultural case dossier summary
   */
  static compileCaseDossierSummary(
    context: DiseaseCaseContext,
    qaAnswers: Record<string, string>,
    farmerNotes?: string
  ): {
    summaryEn: string;
    summaryTa: string;
    escalationUrgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  } {
    const isWidespread = qaAnswers.q_spread?.includes('Widespread') || qaAnswers.q_spread?.includes('முழுவதும்');
    const isHeavyUrea = qaAnswers.q_fertilizer?.includes('heavy Urea') || qaAnswers.q_fertilizer?.includes('யூரியா');
    const isHighHumidity = (context.humidity || 0) > 85;

    let escalationUrgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'MEDIUM';
    if (isWidespread && (isHeavyUrea || isHighHumidity)) {
      escalationUrgency = 'CRITICAL';
    } else if (isWidespread || context.severity === 'severe') {
      escalationUrgency = 'HIGH';
    }

    const summaryEn = `
CASE DOSSIER ASSESSMENT:
- Target Crop: ${context.crop}
- Identified Pathology: ${context.diseaseNameEn} (${context.scientificName || 'Pathogen'})
- Diagnostic Confidence: ${(context.confidence * 100).toFixed(1)}% | CV2 Quality: ${context.cv2QualityScore || 85}/100
- Observed Spread: ${qaAnswers.q_spread || 'Moderate'}
- Recent Nutrition: ${qaAnswers.q_fertilizer || 'Standard'}
- Micro-Climate Factor: Temp ${context.temperature || 31}°C, Humidity ${context.humidity || 80}%, Condition: ${context.weatherCondition || 'Normal'}
- Escalation Urgency: ${escalationUrgency}
- Farmer Scouting Note: "${farmerNotes || 'Prompt officer advisory requested'}"
`.trim();

    const summaryTa = `
வழக்கு அறிக்கை சுருக்கம்:
- பயிர்: ${context.crop}
- கண்டறியப்பட்ட நோய்: ${context.diseaseNameTa || context.diseaseNameEn}
- நோய் தீவிரம்: ${context.severity} | துல்லியம்: ${(context.confidence * 100).toFixed(1)}%
- வயலில் பரவல்: ${qaAnswers.q_spread || 'குறிப்பிடப்படவில்லை'}
- தற்போதைய வானிலை: வெப்பநிலை ${context.temperature || 31}°C, ஈரப்பதம் ${context.humidity || 80}%
- அவசர நிலை: ${escalationUrgency === 'CRITICAL' ? 'மிக அவசரம்' : escalationUrgency === 'HIGH' ? 'அதிக அவசரம்' : 'மிதமானது'}
`.trim();

    return { summaryEn, summaryTa, escalationUrgency };
  }
}
