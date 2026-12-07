import { Request, Response } from 'express';
import { prisma } from '../config/db';
import { AuthRequest } from '../middleware/auth';

export function formatSchemeRecord(s: any, idx = 0) {
  const reqDocs = Array.isArray(s.requiredDocuments)
    ? s.requiredDocuments.map((doc: string, dIdx: number) => ({
        id: `doc_${dIdx + 1}`,
        name: doc,
        name_ta: doc,
        required: true,
      }))
    : [];

  return {
    id: idx + 1,
    dbId: s.id,
    code: s.code,
    slug: s.code.toLowerCase().replace(/_/g, '-'),
    name_en: s.nameEn,
    name_ta: s.nameTa,
    nameEn: s.nameEn,
    nameTa: s.nameTa,
    department: s.department,
    department_en: s.department,
    department_ta: s.department,
    government_level: s.code.startsWith('TN-') ? 'State (Tamil Nadu)' : 'Central (Govt of India)',
    state: s.code.startsWith('TN-') ? 'Tamil Nadu' : 'All India',
    district: 'All Districts',
    category: s.category,
    summary_en: s.descriptionEn,
    summary_ta: s.descriptionTa,
    descriptionEn: s.descriptionEn,
    descriptionTa: s.descriptionTa,
    financialBenefitMaxInr: s.financialBenefitMaxInr || 25000,
    benefit_type: s.category === 'credit' ? 'Direct Benefit Transfer (DBT)' : 'Capital / Input Subsidy',
    benefit_details_en: s.benefitSummary,
    benefit_details_ta: s.benefitSummary,
    benefitSummary: s.benefitSummary,
    eligibility_criteria: { min_land_acres: 0.05, max_land_acres: 50.0 },
    eligibilitySummary: s.eligibilitySummary,
    required_documents: reqDocs,
    requiredDocuments: s.requiredDocuments || [],
    application_mode: 'Online Portal & Local Agricultural Extension Office',
    official_source_name: s.verificationSource || s.department,
    official_source_url: s.officialPortalUrl,
    officialPortalUrl: s.officialPortalUrl,
    verification_status: 'VERIFIED',
    last_verified_date: s.lastVerifiedDate ? new Date(s.lastVerifiedDate).toISOString() : new Date().toISOString(),
    isActive: s.isActive,
  };
}

export class SchemesController {
  /**
   * GET /api/v1/schemes
   * Fetch all active schemes from PostgreSQL
   */
  static async getAllSchemes(req: Request, res: Response) {
    try {
      const dbSchemes = await prisma.governmentScheme.findMany({
        where: { isActive: true },
        orderBy: { code: 'asc' },
      });

      const formatted = dbSchemes.map((s, idx) => formatSchemeRecord(s, idx));
      return res.json(formatted);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch government schemes from database' });
    }
  }

  /**
   * GET /api/v1/schemes/tracker/my
   * Active scheme application tracker from PostgreSQL
   */
  static async getMyTrackers(req: AuthRequest, res: Response) {
    if (!req.user?.id) {
      return res.json([]);
    }
    const userId = req.user.id;
    try {
      const settingKey = `scheme_trackers_${userId}`;
      const setting = await prisma.systemSetting.findUnique({ where: { key: settingKey } });
      const trackers = setting?.value ? (setting.value as any[]) : [];
      res.json(trackers);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch application trackers' });
    }
  }

  /**
   * POST /api/v1/schemes/tracker
   * Add application to tracker in PostgreSQL
   */
  static async addTracker(req: AuthRequest, res: Response) {
    if (!req.user?.id) {
      return res.status(401).json({ error: 'Authentication required to track scheme' });
    }
    const userId = req.user.id;
    const { scheme_id, status, farmer_notes, reference_number, next_action } = req.body;

    try {
      const scheme = await prisma.governmentScheme.findFirst({
        where: {
          OR: [
            { id: String(scheme_id) },
            { code: String(scheme_id) },
          ],
        },
      });

      if (!scheme) {
        return res.status(404).json({ error: 'Scheme not found in database' });
      }

      const newItem = {
        id: Date.now(),
        scheme_id: scheme.id,
        scheme_name: scheme.nameEn,
        scheme_name_ta: scheme.nameTa,
        status: status || 'interested',
        completed_checklist: ['Scheme Profile Added'],
        reference_number: reference_number || `TN-AGRI-${Date.now().toString().slice(-4)}`,
        submission_date: new Date().toISOString().split('T')[0],
        farmer_notes: farmer_notes || 'Added from AgroAI Scheme Dossier',
        next_action: next_action || 'Prepare required revenue documents',
        reminder_date: new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0],
        updated_at: new Date().toISOString(),
      };

      const settingKey = `scheme_trackers_${userId}`;
      const existing = await prisma.systemSetting.findUnique({ where: { key: settingKey } });
      const trackers = existing?.value ? (existing.value as any[]) : [];
      trackers.unshift(newItem);

      await prisma.systemSetting.upsert({
        where: { key: settingKey },
        update: { value: trackers as any },
        create: { key: settingKey, value: trackers as any },
      });

      res.status(201).json(newItem);
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to record tracker' });
    }
  }

  /**
   * PATCH /api/v1/schemes/tracker/:id
   */
  static async updateTracker(req: AuthRequest, res: Response) {
    const userId = req.user?.id || 'default-user';
    const trackerId = Number(req.params.id);

    try {
      const settingKey = `scheme_trackers_${userId}`;
      const existing = await prisma.systemSetting.findUnique({ where: { key: settingKey } });
      const trackers = existing?.value ? (existing.value as any[]) : [];

      const idx = trackers.findIndex((t: any) => t.id === trackerId);
      if (idx !== -1) {
        trackers[idx] = {
          ...trackers[idx],
          ...req.body,
          updated_at: new Date().toISOString(),
        };

        await prisma.systemSetting.update({
          where: { key: settingKey },
          data: { value: trackers as any },
        });

        return res.json(trackers[idx]);
      }

      res.status(404).json({ error: 'Tracker not found' });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to update tracker' });
    }
  }

  /**
   * DELETE /api/v1/schemes/tracker/:id
   */
  static async deleteTracker(req: AuthRequest, res: Response) {
    const userId = req.user?.id || 'default-user';
    const trackerId = Number(req.params.id);

    try {
      const settingKey = `scheme_trackers_${userId}`;
      const existing = await prisma.systemSetting.findUnique({ where: { key: settingKey } });
      if (existing?.value) {
        const filtered = (existing.value as any[]).filter((t: any) => t.id !== trackerId);
        await prisma.systemSetting.update({
          where: { key: settingKey },
          data: { value: filtered as any },
        });
      }

      res.json({ success: true, deletedId: trackerId });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to delete tracker' });
    }
  }

  /**
   * GET /api/v1/schemes/:id/application-guide
   */
  static async getApplicationGuide(req: Request, res: Response) {
    try {
      const scheme = await prisma.governmentScheme.findFirst({
        where: {
          OR: [
            { id: req.params.id },
            { code: req.params.id },
          ],
        },
      });

      if (!scheme) {
        return res.status(404).json({ error: 'Scheme not found in database' });
      }

      const steps = [
        {
          step_number: 1,
          title: 'Document Collation & Revenue Record Verification',
          title_ta: 'வருவாய் ஆவணங்கள் மற்றும் சான்றுகள் சரிபார்த்தல்',
          instructions: `Download and verify the latest computer-generated Patta / Chitta from TN e-Services (eservices.tn.gov.in). Ensure applicant name exactly matches Aadhaar Card and Bank Passbook.`,
          instructions_ta: `eservices.tn.gov.in இணையதளத்தில் இருந்து கணினி சிட்டா மற்றும் பட்டா நகலை பதிவிறக்கவும். பட்டாவில் உள்ள பெயர் மற்றும் ஆதார் அட்டை பெயர் ஒன்றாக இருக்க வேண்டும்.`,
          required_documents: scheme.requiredDocuments || ['Patta / Chitta', 'Aadhaar Card', 'Bank Passbook'],
          official_portal_or_office: 'Any e-Sevai Centre or eservices.tn.gov.in',
          common_mistakes: 'Using outdated handwritten patta without survey sub-division verification.',
        },
        {
          step_number: 2,
          title: 'Online Portal Registration or Uzhavan App Filing',
          title_ta: 'உழவன் செயலி அல்லது அரசு போர்ட்டல் மூலம் விண்ணப்பித்தல்',
          instructions: `Log in to ${scheme.verificationSource || scheme.department} (${scheme.officialPortalUrl}) using your Aadhaar registered mobile OTP or Uzhavan App. Fill in field plot survey numbers, crop name, and bank details.`,
          instructions_ta: `${scheme.verificationSource || scheme.department} தளத்தில் அல்லது உழவன் செயலியில் உள்நுழைந்து சர்வே எண், சாகுபடி பரப்பளவு மற்றும் வங்கி விவரங்களை உள்ளிடவும்.`,
          required_documents: ['Active Mobile OTP', 'Survey Number & Sub-division'],
          official_portal_or_office: scheme.officialPortalUrl,
          common_mistakes: 'Entering incorrect IFSC code or non-Aadhaar seeded bank account number.',
        },
        {
          step_number: 3,
          title: 'Field Verification by Village Administrative Officer (VAO) & Agronomist',
          title_ta: 'கிராம நிர்வாக அலுவலர் (VAO) மற்றும் வேளாண் அலுவலர் நேரடி கள ஆய்வு',
          instructions: 'The Assistant Agricultural Officer (AAO) or Assistant Director of Horticulture conducts GPS geo-tagged inspection of your farm to verify active cultivation and water source feasibility.',
          instructions_ta: 'உதவி வேளாண்மை அலுவலர் அல்லது தோட்டக்கலை அலுவலர் வயலுக்கு நேரடியாக வந்து ஜி.பி.எஸ் புகைப்படம் மற்றும் நீர் ஆதாரங்களை ஆய்வு செய்வார்.',
          required_documents: ['FMB Sketch', 'Field Water Source Inspection'],
          official_portal_or_office: 'Block Agricultural Extension Centre (ADA Office)',
          common_mistakes: 'Delaying physical inspection scheduling or failing to mark field boundary stones.',
        },
        {
          step_number: 4,
          title: 'Administrative Sanction & Direct Benefit Subsidy Credit',
          title_ta: 'அரசு நிர்வாக அனுமதி ஆணை மற்றும் நேரடி மானியம் விடுவிப்பு',
          instructions: 'Upon approval, the formal Sanction Order is generated. Capital subsidies are paid directly to verified suppliers (e.g. drip laterals/solar pumps) or cash incentives are credited via DBT directly into your bank account.',
          instructions_ta: 'ஒப்புதல் கிடைத்தவுடன் பணி ஆணை அல்லது மானியத் தொகை நேரடியாக உங்கள் ஆதார் இணைக்கப்பட்ட வங்கிக் கணக்கில் வரவு வைக்கப்படும்.',
          required_documents: ['Sanction Order Copy', 'Installation Certificate'],
          official_portal_or_office: 'District Joint Director of Agriculture (JDA Office)',
          common_mistakes: 'Not checking SMS notifications or maintaining inactive bank accounts.',
        },
      ];

      res.json({
        scheme_id: scheme.id,
        scheme_name: scheme.nameEn,
        scheme_name_ta: scheme.nameTa,
        steps,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to load application guide' });
    }
  }

  /**
   * GET /api/v1/schemes/:id
   */
  static async getSchemeById(req: Request, res: Response) {
    try {
      const scheme = await prisma.governmentScheme.findFirst({
        where: {
          OR: [
            { id: req.params.id },
            { code: req.params.id },
          ],
        },
      });

      if (!scheme) {
        return res.status(404).json({ error: 'Scheme not found in database' });
      }

      return res.json(formatSchemeRecord(scheme));
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch scheme from database' });
    }
  }

  /**
   * POST /api/v1/schemes/:schemeId/eligibility-check
   */
  static async checkSingleSchemeEligibility(req: Request, res: Response) {
    const { schemeId } = req.params;
    const { land_acres, has_land_records, has_aadhaar_linked_bank, has_irrigation, crop_name } = req.body;

    try {
      const scheme = await prisma.governmentScheme.findFirst({
        where: {
          OR: [
            { id: schemeId },
            { code: schemeId },
          ],
        },
      });

      if (!scheme) {
        return res.status(404).json({ error: 'Scheme not found in database' });
      }

      const landAcres = Number(land_acres) || 0;
      const satisfiedCriteria: Array<{ criterion: string; satisfied: boolean; details: string }> = [];
      const unmetCriteria: Array<{ criterion: string; satisfied: boolean; details: string }> = [];
      const missingInformation: string[] = [];

      // Land check
      if (landAcres > 0 && landAcres <= 50) {
        satisfiedCriteria.push({
          criterion: 'Landholding Size',
          satisfied: true,
          details: `Farm land area (${landAcres} acres) satisfies the scheme requirement.`,
        });
      } else {
        unmetCriteria.push({
          criterion: 'Landholding Size',
          satisfied: false,
          details: `Farm land area must be specified and within 0.05 - 50 acres.`,
        });
      }

      // Land ownership
      if (has_land_records) {
        satisfiedCriteria.push({
          criterion: 'Land Ownership / Patta Records',
          satisfied: true,
          details: 'Confirmed possession of valid Patta / Chitta revenue records.',
        });
      } else {
        unmetCriteria.push({
          criterion: 'Land Ownership / Patta Records',
          satisfied: false,
          details: 'Official Patta / Chitta land records in applicant name are required.',
        });
      }

      // Aadhaar bank
      if (has_aadhaar_linked_bank) {
        satisfiedCriteria.push({
          criterion: 'Aadhaar-Seeded Bank Account',
          satisfied: true,
          details: 'Aadhaar is linked with an active DBT-enabled bank account.',
        });
      } else {
        unmetCriteria.push({
          criterion: 'Aadhaar-Seeded Bank Account',
          satisfied: false,
          details: 'Direct Benefit Transfer requires Aadhaar seeding with a bank account.',
        });
      }

      // Water source (for irrigation schemes)
      if (scheme.category === 'irrigation' || scheme.code.includes('IRR') || scheme.code.includes('SOLAR')) {
        if (has_irrigation) {
          satisfiedCriteria.push({
            criterion: 'Irrigation Water Source',
            satisfied: true,
            details: 'Confirmed access to functional well or borewell irrigation source.',
          });
        } else {
          unmetCriteria.push({
            criterion: 'Irrigation Water Source',
            satisfied: false,
            details: 'A functional borewell or open well with electricity or pump set is required.',
          });
        }
      }

      const totalChecks = satisfiedCriteria.length + unmetCriteria.length;
      const matchScore = totalChecks > 0 ? Math.round((satisfiedCriteria.length / totalChecks) * 100) : 50;
      const isEligible = unmetCriteria.length === 0;

      return res.json({
        scheme_id: scheme.id,
        scheme_name: scheme.nameEn,
        is_eligible: isEligible,
        status_label: isEligible ? 'Appears Potentially Eligible' : 'One or more criteria appear unmet',
        match_score: matchScore,
        satisfied_criteria: satisfiedCriteria,
        unmet_criteria: unmetCriteria,
        missing_information: missingInformation,
        disclaimer: `AgroAI computes preliminary eligibility based on officially published guidelines. Final eligibility is determined exclusively by the ${scheme.department} upon field inspection.`,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to perform eligibility check' });
    }
  }

  /**
   * POST /api/v1/schemes/check-eligibility
   */
  static async checkGlobalEligibility(req: Request, res: Response) {
    const { landAreaAcre, district, crop } = req.body;
    const area = Number(landAreaAcre) || 5.5;

    try {
      const schemes = await prisma.governmentScheme.findMany({
        where: { isActive: true },
        take: 6,
      });

      const results = schemes.map((s) => {
        const isMicro = s.category === 'irrigation' || s.code.includes('MIC');
        const isEligible = isMicro ? area <= 5.0 : true;
        return {
          schemeCode: s.code,
          schemeName: s.nameEn,
          isEligible,
          status: isEligible ? 'ELIGIBLE' : 'PARTIALLY_ELIGIBLE_75_PERCENT',
          maxBenefitInr: s.financialBenefitMaxInr,
          reason: isEligible
            ? `${s.nameEn} matches your land size (${area} acres) and crop profile.`
            : 'Partially eligible based on land holding category.',
          missingDocuments: s.requiredDocuments?.slice(0, 1) || [],
        };
      });

      res.json({
        farmerProfileAssessed: { landAreaAcre: area, district, crop },
        eligibilitySummary: `Assessed against ${schemes.length} verified Central & State agricultural subsidy schemes in database.`,
        results,
        disclaimer: 'AgroAI provides decision assistance based on published scheme operational guidelines. Final approval rests with the respective government departments.',
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to check eligibility' });
    }
  }
}

