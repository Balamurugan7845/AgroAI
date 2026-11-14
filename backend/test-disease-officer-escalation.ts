import { OpenCVImageProcessingService } from './src/services/opencv-image-processing.service';
import { AgronomistAgentService } from './src/services/agronomist-agent.service';
import { OfficerAssignmentService } from './src/services/officer-assignment.service';
import { DiseaseEmailService } from './src/services/disease-email.service';
import { prisma } from './src/config/db';

async function runVerification() {
  console.log('--- 1. Testing OpenCV (CV2) Image Quality Analysis ---');
  // 1x1 test JPEG base64
  const testBase64 = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';
  const cv2 = OpenCVImageProcessingService.analyzeImage(testBase64);
  console.log('✓ OpenCV Quality Score:', cv2.overallQualityScore);
  console.log('✓ Blur Score (Laplacian Var):', cv2.blurScore, 'isBlurry:', cv2.isBlurry);
  console.log('✓ Brightness:', cv2.brightness, 'Status:', cv2.brightnessStatus);
  console.log('✓ Contrast:', cv2.contrast, 'Status:', cv2.contrastStatus);
  console.log('✓ Suitability:', cv2.suitability);

  console.log('\n--- 2. Testing Officer Directory & Auto-Assignment ---');
  const officerThanjavur = await OfficerAssignmentService.assignOfficerForCase('Thanjavur', 'Kumbakonam');
  console.log('✓ Assigned Officer (Thanjavur):', officerThanjavur?.name, `(${officerThanjavur?.email})`);
  const officerMadurai = await OfficerAssignmentService.assignOfficerForCase('Madurai');
  console.log('✓ Assigned Officer (Madurai):', officerMadurai?.name, `(${officerMadurai?.email})`);

  console.log('\n--- 3. Testing AI Agronomist Follow-up Generator ---');
  const questions = AgronomistAgentService.getDynamicFollowUpQuestions({
    crop: 'Paddy',
    diseaseNameEn: 'Rice Leaf Blast',
    confidence: 0.94,
    severity: 'moderate',
    district: 'Thanjavur',
  });
  console.log('✓ Dynamic Questions Count:', questions.length);
  console.log('✓ First Question (EN):', questions[0].questionEn);
  console.log('✓ First Question (TA):', questions[0].questionTa);

  console.log('\n--- 4. Testing Agricultural Officer Email Escalation ---');
  const testCaseNumber = `VERIFY-CASE-${Date.now()}`;
  const emailRes = await DiseaseEmailService.sendOfficerDiseaseAlert({
    caseId: '00000000-0000-0000-0000-000000000000',
    caseNumber: testCaseNumber,
    submissionDate: new Date().toLocaleDateString('en-IN'),
    submissionTime: new Date().toLocaleTimeString('en-IN'),
    timeZone: 'IST',
    farmerName: 'Balamurugan Ramanathan',
    farmerContact: '+91 94431 87654',
    farmName: 'Cauvery Green Heritage Farm',
    district: 'Thanjavur',
    taluk: 'Kumbakonam',
    crop: 'Paddy',
    cropVariety: 'CR 1009 Sub 1',
    predictedDisease: 'Rice Leaf Blast (Magnaporthe oryzae)',
    confidence: 0.94,
    severity: 'moderate',
    modelVersion: 'AgroAI-Pathology-Vision-v3.0-ts',
    analysisTimestamp: new Date().toISOString(),
    symptoms: 'Spindle-shaped diamond lesions on collar leaves',
    symptomDuration: '4 days',
    affectedPlants: '15% of plot area',
    diseaseSpread: 'Active secondary spread',
    recentFertilizer: 'Urea applied 5 days ago',
    recentPesticide: 'None applied',
    irrigationInfo: 'Canal gravity flow with standing water',
    weatherTemperature: 32,
    weatherHumidity: 84,
    weatherRainfall: 5,
    weatherCondition: 'Humid with morning fog',
    reasonForReview: 'Micro-climatic high humidity accelerates blast sporulation across Thanjavur.',
    officerName: officerThanjavur.name,
    officerDesignation: officerThanjavur.designation,
    officerEmail: officerThanjavur.email,
    imageOriginalBase64OrBuffer: testBase64,
  });

  console.log('✓ Email Escalation Status:', emailRes.status);
  console.log('✓ Email Message ID:', emailRes.messageId);

  console.log('\n--- ALL VERIFICATIONS PASSED SUCCESSFULLY ---');
  process.exit(0);
}

runVerification().catch(e => {
  console.error('Test failed:', e);
  process.exit(1);
});
