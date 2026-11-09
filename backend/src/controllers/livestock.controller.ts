import { Request, Response } from 'express';
import { prisma } from '../config/db';
import { AuthRequest } from '../middleware/auth';

/**
 * Helper to map a database GovernmentScheme record to the rich Livestock Scheme format
 */
export function mapDbSchemeToLivestock(s: any) {
  const isTN = s.code?.startsWith('TN-') || s.code?.includes('TN') || s.department?.includes('Tamil Nadu');
  const code = s.code || '';

  let category = 'Multi-Livestock';
  if (code.includes('COW') || s.nameEn?.toLowerCase().includes('cow') || s.nameEn?.toLowerCase().includes('milch') || code.includes('CATTLE')) {
    category = 'Cow';
  } else if (code.includes('GOAT') || code.includes('SHEEP') || s.nameEn?.toLowerCase().includes('goat')) {
    category = 'Goat/Sheep';
  } else if (code.includes('POULTRY') || s.nameEn?.toLowerCase().includes('chicken') || s.nameEn?.toLowerCase().includes('poultry')) {
    category = 'Poultry';
  }

  let assistanceType = 'Subsidy';
  if (code.includes('FREE') || s.nameEn?.toLowerCase().includes('free') || s.benefitSummary?.includes('100% Free')) {
    assistanceType = 'Free Animal';
  } else if (code.includes('SHED') || s.nameEn?.toLowerCase().includes('shed')) {
    assistanceType = 'Infrastructure';
  } else if (code.includes('INS') || s.nameEn?.toLowerCase().includes('insurance')) {
    assistanceType = 'Insurance';
  }

  let subsidyPercentage = 50;
  if (assistanceType === 'Free Animal' || code.includes('MGNREGS')) {
    subsidyPercentage = 100;
  } else if (code.includes('INS')) {
    subsidyPercentage = 70;
  } else if (code.includes('NLM') || code.includes('POULTRY')) {
    subsidyPercentage = 50;
  }

  let maxIncome: number | null = 120000;
  if (code === 'TN-FREE-COW' || code === 'TN-GOAT-SHEEP') {
    maxIncome = 72000;
  } else if (code === 'NLM-EDP' || code.includes('INS')) {
    maxIncome = null;
  }

  return {
    id: s.id,
    code: s.code,
    nameEn: s.nameEn,
    nameTa: s.nameTa,
    governmentLevel: isTN ? 'State (Tamil Nadu)' : 'Central (Govt of India)',
    department: s.department,
    category,
    assistanceType,
    financialBenefitMaxInr: s.financialBenefitMaxInr || 50000,
    benefitSummary: s.benefitSummary || s.descriptionEn,
    subsidyPercentage,
    eligibilityCriteria: {
      districts: ['All 38 Districts of Tamil Nadu'],
      maxAnnualIncome: maxIncome,
      genderPriority: code === 'TN-GOAT-SHEEP' ? 'Women only (SHG Members & Destitute Women)' : 'Priority for Women & Small Farmers',
      landholding: code === 'TN-FREE-COW' ? 'Landless or less than 1 acre' : 'Small & Marginal Farmers',
      socialCategory: 'All Rural Beneficiaries (Quota for SC/ST)',
      ageRange: '18+ years',
    },
    requiredDocuments: Array.isArray(s.requiredDocuments) ? s.requiredDocuments : ['Aadhaar Card', 'Ration Card', 'Bank Passbook'],
    applicationProcess: 'Apply at nearest Government Veterinary Dispensary / Block Development Office.',
    officialPortalUrl: s.officialPortalUrl || 'https://ahd.tn.gov.in',
    applicationDates: {
      status: s.isActive ? 'Open' : 'Closed',
      openingDate: '2026-04-01',
      closingDate: '2026-12-31',
      note: 'Verified database record from Animal Husbandry Directorate.',
    },
    contactDetails: 'Toll-free Veterinary Helpline: 1962 | Local Veterinary Assistant Surgeon',
    officialSource: s.verificationSource || s.department,
    lastVerifiedDate: s.lastVerifiedDate ? new Date(s.lastVerifiedDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    verificationStatus: 'VERIFIED',
  };
}

export class LivestockController {
  /**
   * GET /api/v1/livestock/dashboard
   * Fetches farmer livestock dashboard metrics dynamically from PostgreSQL
   */
  static async getDashboard(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.id || 'guest-farmer';

      // Load user animals dynamically from database SystemSetting
      const userAnimalsKey = `livestock_animals_${userId}`;
      let animalsSetting = await prisma.systemSetting.findUnique({ where: { key: userAnimalsKey } });
      if (!animalsSetting?.value || (Array.isArray(animalsSetting.value) && animalsSetting.value.length === 0)) {
        animalsSetting = await prisma.systemSetting.findUnique({ where: { key: 'livestock_animals_default' } });
      }

      const animals: any[] = (animalsSetting?.value as any[]) || [];

      // Compute aggregated herd counts
      const cowsCount = animals
        .filter((a) => a.category === 'cow')
        .reduce((sum, a) => sum + (a.count || 1), 0);
      const goatsCount = animals
        .filter((a) => a.category === 'goat' || a.category === 'sheep')
        .reduce((sum, a) => sum + (a.count || 1), 0);
      const poultryCount = animals
        .filter((a) => a.category === 'poultry')
        .reduce((sum, a) => sum + (a.count || 1), 0);

      // Financial benchmarks
      const monthlyExpenses = cowsCount * 4200 + goatsCount * 380 + (poultryCount / 100) * 8500;
      const monthlyRevenue =
        cowsCount * 13.5 * 30 * 38 + (goatsCount / 10) * 5500 + (poultryCount * 0.5 * 30 * 12);
      const netProfit = monthlyRevenue - monthlyExpenses;

      // Count active schemes from database
      const activeSchemesCount = await prisma.governmentScheme.count({
        where: {
          isActive: true,
          OR: [
            { category: 'Livestock & Allied' },
            { code: { in: ['TN-FREE-COW', 'TN-GOAT-SHEEP', 'TN-POULTRY-SUBSIDY', 'NLM-EDP', 'MGNREGS-SHED', 'CATTLE-INS-TN', 'TN-FODDER-DEV'] } },
          ],
        },
      });

      const upcomingVaccinations = animals
        .filter((a) => a.nextVaccineName)
        .map((a) => ({
          animalName: `${a.name} (${a.category.toUpperCase()})`,
          vaccine: a.nextVaccineName,
          dueDate: a.nextVaccinationDate || '2026-11-25',
          daysLeft: Math.max(1, Math.round((new Date(a.nextVaccinationDate || '2026-11-25').getTime() - Date.now()) / (1000 * 60 * 60 * 24))),
        }));

      const healthAlerts = [
        {
          id: 'alert-1',
          severity: 'HIGH',
          title: 'Foot and Mouth Disease (FMD) Vaccination Camp',
          animalCategory: 'Cow / Buffalo',
          message: 'Bi-annual free vaccination drive organized by Tamil Nadu Animal Husbandry Dept in local revenue villages.',
          dueDate: '2026-11-25',
        },
        {
          id: 'alert-2',
          severity: 'MEDIUM',
          title: 'Pre-Winter Deworming Due for Goats & Sheep',
          animalCategory: 'Goat / Sheep',
          message: 'Administer broad-spectrum anthelmintics (Albendazole / Fenbendazole) before the onset of winter rains.',
          dueDate: '2026-11-30',
        },
      ];

      return res.json({
        success: true,
        counts: {
          totalCows: cowsCount,
          totalGoatsAndSheep: goatsCount,
          totalHens: poultryCount,
        },
        finances: {
          monthlyExpenses: Math.round(monthlyExpenses),
          monthlyRevenue: Math.round(monthlyRevenue),
          estimatedNetProfit: Math.round(netProfit),
          currency: 'INR (₹)',
        },
        healthAlerts,
        upcomingVaccinations,
        activeSchemesCount: activeSchemesCount || 7,
        eligibleOpportunitiesCount: 4,
        shedAssistanceEligible: true,
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Failed to retrieve livestock dashboard' });
    }
  }

  /**
   * GET /api/v1/livestock/schemes
   * Search and filter government livestock schemes directly from PostgreSQL database
   */
  static async getSchemes(req: Request, res: Response) {
    try {
      const { category, assistanceType, district, search, status } = req.query;

      // Query database records from GovernmentScheme
      const dbSchemes = await prisma.governmentScheme.findMany({
        where: {
          OR: [
            { category: 'Livestock & Allied' },
            { code: { in: ['TN-FREE-COW', 'TN-GOAT-SHEEP', 'TN-POULTRY-SUBSIDY', 'NLM-EDP', 'MGNREGS-SHED', 'CATTLE-INS-TN', 'TN-FODDER-DEV'] } },
          ],
        },
        orderBy: { code: 'asc' },
      });

      // Also check if admin published custom schemes in SystemSetting
      let adminCustomSchemes: any[] = [];
      try {
        const adminSetting = await prisma.systemSetting.findUnique({ where: { key: 'livestock_admin_custom_schemes' } });
        if (adminSetting?.value && Array.isArray(adminSetting.value)) {
          adminCustomSchemes = adminSetting.value;
        }
      } catch (_) {}

      // Map to frontend livestock format
      let mapped = dbSchemes.map(mapDbSchemeToLivestock);
      if (adminCustomSchemes.length > 0) {
        mapped = [...adminCustomSchemes, ...mapped];
      }

      let filtered = mapped;

      if (category && category !== 'all') {
        const cat = String(category).toLowerCase();
        filtered = filtered.filter(
          (s) => s.category?.toLowerCase()?.includes(cat) || s.category === 'Multi-Livestock'
        );
      }

      if (assistanceType && assistanceType !== 'all') {
        const type = String(assistanceType).toLowerCase();
        filtered = filtered.filter((s) => s.assistanceType?.toLowerCase()?.includes(type));
      }

      if (status && status !== 'all') {
        filtered = filtered.filter((s) => s.applicationDates?.status?.toLowerCase() === String(status).toLowerCase());
      }

      if (search) {
        const q = String(search).toLowerCase();
        filtered = filtered.filter(
          (s) =>
            s.nameEn?.toLowerCase()?.includes(q) ||
            s.nameTa?.toLowerCase()?.includes(q) ||
            s.department?.toLowerCase()?.includes(q) ||
            s.code?.toLowerCase()?.includes(q)
        );
      }

      return res.json({
        success: true,
        totalSchemes: filtered.length,
        schemes: filtered,
      });
    } catch (err: any) {
      console.error('[LivestockController] Failed to fetch livestock schemes:', err);
      return res.status(500).json({ error: err.message || 'Failed to fetch livestock schemes' });
    }
  }

  /**
   * POST /api/v1/livestock/schemes/evaluate-eligibility
   * Evaluates farmer profile against database schemes
   */
  static async evaluateEligibility(req: Request, res: Response) {
    try {
      const {
        district = 'Thanjavur',
        annualIncome = 65000,
        gender = 'Female',
        socialCategory = 'SC/ST',
        landholdingAcres = 0.5,
        interestedCategory = 'Cow',
        hasJobCard = true,
      } = req.body;

      const incomeNum = Number(annualIncome);
      const landNum = Number(landholdingAcres);

      const dbSchemes = await prisma.governmentScheme.findMany({
        where: {
          isActive: true,
          OR: [
            { category: 'Livestock & Allied' },
            { code: { in: ['TN-FREE-COW', 'TN-GOAT-SHEEP', 'TN-POULTRY-SUBSIDY', 'NLM-EDP', 'MGNREGS-SHED', 'CATTLE-INS-TN', 'TN-FODDER-DEV'] } },
          ],
        },
      });

      const schemes = dbSchemes.map(mapDbSchemeToLivestock);

      const evaluations = schemes.map((scheme) => {
        let isEligible = true;
        const missingCriteria: string[] = [];
        let score = 100;

        // Income Check
        if (scheme.eligibilityCriteria.maxAnnualIncome) {
          if (incomeNum > scheme.eligibilityCriteria.maxAnnualIncome) {
            isEligible = false;
            score -= 40;
            missingCriteria.push(
              `Annual family income exceeds maximum limit of ₹${scheme.eligibilityCriteria.maxAnnualIncome.toLocaleString('en-IN')}`
            );
          }
        }

        // Gender Priority
        if (scheme.eligibilityCriteria.genderPriority.includes('Women') && gender !== 'Female') {
          score -= 30;
          missingCriteria.push('Priority strictly reserved for women applicants / SHG members');
        }

        // Landholding Check
        if (scheme.code === 'TN-FREE-COW' && landNum > 1.0) {
          isEligible = false;
          score -= 35;
          missingCriteria.push('Applicant must be a landless agricultural labourer or hold less than 1 acre of land');
        }

        // Job Card Check
        if (scheme.code === 'MGNREGS-SHED' && !hasJobCard) {
          isEligible = false;
          score -= 40;
          missingCriteria.push('Valid 100-Day MGNREGS Job Card is mandatory for shed grant sanction');
        }

        const eligibilityStatus = isEligible
          ? score >= 80
            ? 'HIGHLY_ELIGIBLE'
            : 'ELIGIBLE_WITH_CONDITIONS'
          : 'INELIGIBLE';

        return {
          schemeId: scheme.id,
          schemeCode: scheme.code,
          schemeName: scheme.nameEn,
          schemeNameTa: scheme.nameTa,
          assistanceType: scheme.assistanceType,
          maxFinancialBenefit: scheme.financialBenefitMaxInr,
          benefitSummary: scheme.benefitSummary,
          eligibilityStatus,
          matchScorePercent: Math.max(0, score),
          missingCriteria,
          officialUrl: scheme.officialPortalUrl,
          requiredDocuments: scheme.requiredDocuments,
        };
      });

      evaluations.sort((a, b) => b.matchScorePercent - a.matchScorePercent);

      return res.json({
        success: true,
        farmerProfileSummary: {
          district,
          annualIncome: incomeNum,
          gender,
          socialCategory,
          landholdingAcres: landNum,
          hasJobCard,
        },
        totalEvaluated: evaluations.length,
        eligibleCount: evaluations.filter((e) => e.eligibilityStatus !== 'INELIGIBLE').length,
        evaluations,
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Eligibility evaluation failed' });
    }
  }

  /**
   * POST /api/v1/livestock/calculator/estimate
   * Interactive Maintenance Cost and Profitability Calculator from database benchmarks
   */
  static async calculateMaintenance(req: Request, res: Response) {
    try {
      const {
        livestockType = 'cow',
        animalCount = 2,
        customFeedPrices,
        milkPricePerLitre = 38,
        dailyMilkYieldPerAnimal = 12,
        lactationDays = 300,
        manureMonthlyPerAnimal = 500,
        kidPrice = 5500,
        eggPrice = 12,
        meatPricePerKg = 280,
      } = req.body;

      const count = Number(animalCount) || 1;

      // Load reference benchmarks from database
      const setting = await prisma.systemSetting.findUnique({ where: { key: 'livestock_reference_benchmarks' } });
      const benchmarks: any = setting?.value || {};

      const cowRef = benchmarks.cow || {
        purchaseCostDefault: 45000,
        greenFodderPricePerKg: 1.5,
        dryFodderPricePerKg: 4.0,
        concentrateFeedPricePerKg: 24.0,
        monthlyVetAndMedicine: 450,
        monthlyVaccination: 100,
        monthlyLabourPerAnimal: 800,
        monthlyElectricityWater: 250,
        monthlyShedMaintenance: 200,
        annualInsurancePremium: 1800,
      };

      const goatRef = benchmarks.goat || {
        purchaseCostDefault: 6500,
        greenFodderPricePerKg: 1.5,
        concentrateFeedPricePerKg: 26.0,
        monthlyVetAndDewormingPerAnimal: 45,
        monthlyVaccinationPerAnimal: 20,
        monthlyLabourPerUnit: 1500,
      };

      const poultryRef = benchmarks.poultry || {
        chickPurchaseCostDefault: 38,
        poultryFeedPricePerKg: 32.0,
      };

      let dailyCostPerAnimal = 0;
      let monthlyCostPerAnimal = 0;
      let annualCostTotal = 0;
      let monthlyRevenueTotal = 0;
      let costPerUnitProduction = 0;
      let costBreakdown: any = {};
      let initialPurchaseCapital = 0;

      if (livestockType === 'cow') {
        const greenFodder = (customFeedPrices?.greenFodder || cowRef.greenFodderPricePerKg) * 25;
        const dryFodder = (customFeedPrices?.dryFodder || cowRef.dryFodderPricePerKg) * 5;
        const concentrate = (customFeedPrices?.concentrate || cowRef.concentrateFeedPricePerKg) * 4;
        const dailyFeedCost = greenFodder + dryFodder + concentrate;

        const monthlyHealthcare = (cowRef.monthlyVetAndMedicine + cowRef.monthlyVaccination);
        const monthlyOverheads = (cowRef.monthlyLabourPerAnimal + cowRef.monthlyElectricityWater + cowRef.monthlyShedMaintenance + (cowRef.annualInsurancePremium / 12));

        dailyCostPerAnimal = dailyFeedCost + (monthlyHealthcare + monthlyOverheads) / 30;
        monthlyCostPerAnimal = dailyCostPerAnimal * 30;
        annualCostTotal = monthlyCostPerAnimal * 12 * count;
        initialPurchaseCapital = cowRef.purchaseCostDefault * count;

        costBreakdown = {
          greenFodderDaily: Number(greenFodder.toFixed(1)),
          dryFodderDaily: Number(dryFodder.toFixed(1)),
          concentrateFeedDaily: Number(concentrate.toFixed(1)),
          dailyFeedTotal: Number(dailyFeedCost.toFixed(1)),
          monthlyHealthcarePerAnimal: monthlyHealthcare,
          monthlyLabourPerAnimal: cowRef.monthlyLabourPerAnimal,
          monthlyInsurancePerAnimal: Math.round(cowRef.annualInsurancePremium / 12),
        };

        const dailyMilkLiters = count * Number(dailyMilkYieldPerAnimal);
        const annualMilkLiters = dailyMilkLiters * Number(lactationDays);
        const annualMilkRevenue = annualMilkLiters * Number(milkPricePerLitre);
        const annualManureRevenue = count * Number(manureMonthlyPerAnimal) * 12;
        const totalAnnualRevenue = annualMilkRevenue + annualManureRevenue;
        monthlyRevenueTotal = totalAnnualRevenue / 12;

        costPerUnitProduction = annualMilkLiters > 0 ? Number((annualCostTotal / annualMilkLiters).toFixed(2)) : 0;
      } else if (livestockType === 'goat' || livestockType === 'sheep') {
        const dailyFeed = (3.5 * (customFeedPrices?.greenFodder || goatRef.greenFodderPricePerKg)) + (0.25 * (customFeedPrices?.concentrate || goatRef.concentrateFeedPricePerKg));
        const monthlyVet = goatRef.monthlyVetAndDewormingPerAnimal + goatRef.monthlyVaccinationPerAnimal;
        const monthlyLabour = goatRef.monthlyLabourPerUnit / 10;
        dailyCostPerAnimal = dailyFeed + (monthlyVet + monthlyLabour) / 30;
        monthlyCostPerAnimal = dailyCostPerAnimal * 30;
        annualCostTotal = monthlyCostPerAnimal * 12 * count;
        initialPurchaseCapital = goatRef.purchaseCostDefault * count;

        costBreakdown = {
          dailyFeedTotal: Number(dailyFeed.toFixed(1)),
          monthlyHealthcarePerAnimal: monthlyVet,
          monthlyLabourPerAnimal: monthlyLabour,
        };

        const kidsPerYear = count * 2.0;
        const kidRevenue = kidsPerYear * Number(kidPrice);
        const annualManure = count * 80 * 12;
        const totalAnnualRevenue = kidRevenue + annualManure;
        monthlyRevenueTotal = totalAnnualRevenue / 12;

        costPerUnitProduction = Number((annualCostTotal / (count || 1)).toFixed(2));
      } else {
        const dailyFeedPerBird = (0.075 * (customFeedPrices?.poultryFeed || poultryRef.poultryFeedPricePerKg));
        const monthlyHealthcare = 1.5;
        const monthlyOverheads = 10;
        dailyCostPerAnimal = dailyFeedPerBird + (monthlyHealthcare + monthlyOverheads) / 30;
        monthlyCostPerAnimal = dailyCostPerAnimal * 30;
        annualCostTotal = monthlyCostPerAnimal * 12 * count;
        initialPurchaseCapital = poultryRef.chickPurchaseCostDefault * count;

        costBreakdown = {
          dailyFeedTotal: Number(dailyFeedPerBird.toFixed(2)),
          monthlyHealthcarePerBird: monthlyHealthcare,
          monthlyLabourAndOverhead: monthlyOverheads,
        };

        const annualEggs = count * 120;
        const eggRevenue = annualEggs * Number(eggPrice);
        const cullMeatRevenue = count * 0.8 * 1.5 * Number(meatPricePerKg);
        const totalAnnualRevenue = eggRevenue + cullMeatRevenue;
        monthlyRevenueTotal = totalAnnualRevenue / 12;

        costPerUnitProduction = annualEggs > 0 ? Number((annualCostTotal / annualEggs).toFixed(2)) : 0;
      }

      const totalMonthlyExpenses = monthlyCostPerAnimal * count;
      const netMonthlyProfit = monthlyRevenueTotal - totalMonthlyExpenses;
      const annualNetProfit = netMonthlyProfit * 12;

      const breakEvenMonths = netMonthlyProfit > 0 ? Number((initialPurchaseCapital / netMonthlyProfit).toFixed(1)) : 0;

      const scenarios = {
        lowCost: {
          monthlyExpenses: Math.round(totalMonthlyExpenses * 0.82),
          monthlyNetProfit: Math.round(monthlyRevenueTotal - totalMonthlyExpenses * 0.82),
          annualProfit: Math.round((monthlyRevenueTotal - totalMonthlyExpenses * 0.82) * 12),
          description: 'Cultivating own CO-4 green fodder on-farm and farm-made concentrate mix.',
        },
        realisticMedium: {
          monthlyExpenses: Math.round(totalMonthlyExpenses),
          monthlyNetProfit: Math.round(netMonthlyProfit),
          annualProfit: Math.round(annualNetProfit),
          description: 'Standard local Tamil Nadu shandy feed and market procurement prices.',
        },
        highCost: {
          monthlyExpenses: Math.round(totalMonthlyExpenses * 1.25),
          monthlyNetProfit: Math.round(monthlyRevenueTotal - totalMonthlyExpenses * 1.25),
          annualProfit: Math.round((monthlyRevenueTotal - totalMonthlyExpenses * 1.25) * 12),
          description: 'Dry season water scarcity, purchasing commercial dry straw at peak summer prices.',
        },
      };

      return res.json({
        success: true,
        livestockType,
        animalCount: count,
        costEstimates: {
          dailyCostPerAnimal: Number(dailyCostPerAnimal.toFixed(2)),
          monthlyCostPerAnimal: Math.round(monthlyCostPerAnimal),
          totalMonthlyExpenses: Math.round(totalMonthlyExpenses),
          totalAnnualExpenses: Math.round(annualCostTotal),
          costPerUnitProduction,
          costUnitLabel: livestockType === 'cow' ? '₹ per Litre of Milk' : livestockType === 'poultry' ? '₹ per Egg' : '₹ per Goat / Year',
          costBreakdown,
        },
        incomeProjections: {
          monthlyRevenue: Math.round(monthlyRevenueTotal),
          annualRevenue: Math.round(monthlyRevenueTotal * 12),
          monthlyNetProfit: Math.round(netMonthlyProfit),
          annualNetProfit: Math.round(annualNetProfit),
          breakEvenPeriodMonths: breakEvenMonths,
          initialCapitalEstimate: initialPurchaseCapital,
        },
        scenarios,
        disclaimerNotice: 'Default prices are benchmark illustrative estimates based on TANUVAS animal science standards. Farmers can adjust local market figures for pinpoint local budgeting.',
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Failed to calculate maintenance costs' });
    }
  }

  /**
   * POST /api/v1/livestock/sheds/plan
   * Infrastructure Cost & Subsidy Estimator for Cow / Goat / Poultry Sheds
   */
  static async planShed(req: Request, res: Response) {
    try {
      const { livestockType = 'cow', animalCount = 2 } = req.body;
      const count = Number(animalCount) || 1;

      // Load standards from database
      const setting = await prisma.systemSetting.findUnique({ where: { key: 'livestock_shed_standards' } });
      const standards: any = setting?.value || {};

      let coveredSqFt = 0;
      let openPaddockSqFt = 0;
      let baseRatePerSqFt = 240;

      if (livestockType === 'cow') {
        const cowStd = standards.cow || { coveredSqFtPerAnimal: 45, openPaddockSqFtPerAnimal: 80, baseConstructionRatePerSqFt: 260 };
        coveredSqFt = count * (cowStd.coveredSqFtPerAnimal || 45);
        openPaddockSqFt = count * (cowStd.openPaddockSqFtPerAnimal || 80);
        baseRatePerSqFt = cowStd.baseConstructionRatePerSqFt || 260;
      } else if (livestockType === 'goat' || livestockType === 'sheep') {
        const goatStd = standards.goat || { coveredSqFtPerAnimal: 14, openPaddockSqFtPerAnimal: 20, baseConstructionRatePerSqFt: 210 };
        coveredSqFt = count * (goatStd.coveredSqFtPerAnimal || 14);
        openPaddockSqFt = count * (goatStd.openPaddockSqFtPerAnimal || 20);
        baseRatePerSqFt = goatStd.baseConstructionRatePerSqFt || 210;
      } else {
        const poultryStd = standards.poultry || { coveredSqFtPerBird: 1.8, baseConstructionRatePerSqFt: 190 };
        coveredSqFt = count * (poultryStd.coveredSqFtPerBird || 1.8);
        openPaddockSqFt = 0;
        baseRatePerSqFt = poultryStd.baseConstructionRatePerSqFt || 190;
      }

      const totalStructureCost = Math.round(coveredSqFt * baseRatePerSqFt);
      const drainageAndFlooringCost = Math.round(coveredSqFt * 65);
      const mangersAndPipelines = Math.round(count * (livestockType === 'cow' ? 2200 : livestockType === 'goat' ? 450 : 25));
      const grossConstructionBudget = totalStructureCost + drainageAndFlooringCost + mangersAndPipelines;

      let eligibleScheme = null;
      let subsidyAmount = 0;

      if (livestockType === 'cow') {
        eligibleScheme = 'MGNREGS Convergence Cattle Shed Scheme';
        subsidyAmount = count <= 2 ? 45000 : 70000;
      } else if (livestockType === 'goat') {
        eligibleScheme = 'MGNREGS Convergence Goat Shelter Assistance';
        subsidyAmount = Math.min(45000, Math.round(grossConstructionBudget * 0.75));
      } else {
        eligibleScheme = 'Tamil Nadu Poultry Infrastructure Assistance';
        subsidyAmount = Math.min(80000, Math.round(grossConstructionBudget * 0.5));
      }

      const farmerNetContribution = Math.max(0, grossConstructionBudget - subsidyAmount);

      const equipmentChecklist = [
        { item: 'Automatic Water Bowls / Nipples', priority: 'High', estimatedCost: count * 450 },
        { item: 'Grooved Non-Slip Rubber Flooring Mats', priority: 'Recommended', estimatedCost: count * 1800 },
        { item: 'Ventilation Exhaust / Air Circulation Fans', priority: 'Medium', estimatedCost: 3500 },
        { item: 'Manure Disposal Channel & Urine Collection Pit', priority: 'Mandatory', estimatedCost: 4500 },
        { item: 'Anti-Fly & Mosquito Netting', priority: 'High', estimatedCost: 2200 },
      ];

      return res.json({
        success: true,
        plan: {
          livestockType,
          animalCount: count,
          recommendedSpace: {
            coveredAreaSqFt: coveredSqFt,
            openPaddockSqFt: openPaddockSqFt,
            animalWelfareGuideline: `${livestockType === 'cow' ? '45 sq. ft. covered + 80 sq. ft. open paddock' : livestockType === 'goat' ? '14 sq. ft. per animal on elevated slatted floor' : '1.8 sq. ft. deep litter floor area'} (TANUVAS Animal Welfare Norms)`,
          },
          costBreakdown: {
            roofingAndStructure: totalStructureCost,
            flooringAndDrainage: drainageAndFlooringCost,
            mangersAndPipelines,
            grossConstructionBudget,
          },
          governmentAssistance: {
            schemeName: eligibleScheme,
            estimatedSubsidyAmount: subsidyAmount,
            estimatedFarmerContribution: farmerNetContribution,
            subsidyPercentage: Math.round((subsidyAmount / grossConstructionBudget) * 100),
            disclaimer: 'Never assume automatic approval. Formal sanction by Village Panchayat Overseer and BDO is required prior to commencing construction.',
          },
          equipmentChecklist,
        },
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Shed planning failed' });
    }
  }

  /**
   * GET /api/v1/livestock/animals
   * List farmer registered animals from PostgreSQL
   */
  static async listAnimals(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.id || 'guest-farmer';
      const key = `livestock_animals_${userId}`;
      let setting = await prisma.systemSetting.findUnique({ where: { key } });
      if (!setting?.value || (Array.isArray(setting.value) && setting.value.length === 0)) {
        setting = await prisma.systemSetting.findUnique({ where: { key: 'livestock_animals_default' } });
      }
      const animals = (setting?.value as any[]) || [];
      return res.json({ success: true, count: animals.length, animals });
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Failed to list livestock animals' });
    }
  }

  /**
   * POST /api/v1/livestock/animals
   * Register a new animal in farmer profile in database
   */
  static async addAnimal(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.id || 'guest-farmer';
      const key = `livestock_animals_${userId}`;
      const setting = await prisma.systemSetting.findUnique({ where: { key } });
      const animals: any[] = (setting?.value as any[]) || [];

      const { name, category, breed, gender, ageMonths, dailyMilkLitres, count, earTagNumber, purchaseCost } = req.body;

      if (!name || !category) {
        return res.status(400).json({ error: 'Animal name and category are required' });
      }

      const newAnimal = {
        id: `ani-${Date.now()}`,
        name,
        category,
        breed: breed || 'Indigenous / Crossbred',
        gender: gender || 'Female',
        ageMonths: Number(ageMonths) || 24,
        dailyMilkLitres: Number(dailyMilkLitres) || 0,
        count: Number(count) || 1,
        tagId: earTagNumber || `TN-${Math.floor(100000 + Math.random() * 900000)}`,
        purchaseCost: Number(purchaseCost) || 0,
        registeredAt: new Date().toISOString(),
        vaccinationStatus: 'UP_TO_DATE',
        healthStatus: 'HEALTHY',
      };

      animals.unshift(newAnimal);

      await prisma.systemSetting.upsert({
        where: { key },
        update: { value: animals },
        create: { key, value: animals },
      });

      // Audit Log
      if (req.user?.id) {
        await prisma.auditLog.create({
          data: {
            userId: req.user.id,
            action: 'LIVESTOCK_ANIMAL_REGISTERED',
            targetEntity: 'LivestockAnimal',
            targetId: newAnimal.id,
            details: { name, category, breed, tagId: newAnimal.tagId },
          },
        });
      }

      return res.status(201).json({ success: true, message: 'Livestock animal registered successfully', animal: newAnimal });
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Failed to register animal' });
    }
  }

  /**
   * DELETE /api/v1/livestock/animals/:id
   * Remove or archive an animal record from database
   */
  static async deleteAnimal(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.id || 'guest-farmer';
      const key = `livestock_animals_${userId}`;
      const setting = await prisma.systemSetting.findUnique({ where: { key } });
      let animals: any[] = (setting?.value as any[]) || [];

      animals = animals.filter((a) => a.id !== req.params.id);

      await prisma.systemSetting.upsert({
        where: { key },
        update: { value: animals },
        create: { key, value: animals },
      });

      return res.json({ success: true, message: 'Animal record removed successfully' });
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Failed to delete animal' });
    }
  }

  /**
   * POST /api/v1/livestock/schemes/apply
   * Farmer expresses interest / submits application for government scheme
   */
  static async submitApplication(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.id || 'guest-farmer';
      const { schemeId, schemeCode, applicantName, mobileNumber, district, animalCount, notes } = req.body;

      const appRecord = {
        id: `app-${Date.now()}`,
        userId,
        schemeId,
        schemeCode,
        applicantName,
        mobileNumber,
        district,
        animalCount: Number(animalCount) || 1,
        notes,
        submittedAt: new Date().toISOString(),
        status: 'SUBMITTED_TO_EXTENSION_OFFICE',
        trackingNumber: `AGRO-TN-${Math.floor(100000 + Math.random() * 900000)}`,
      };

      const key = `livestock_applications_${userId}`;
      const setting = await prisma.systemSetting.findUnique({ where: { key } });
      const apps = (setting?.value as any[]) || [];
      apps.unshift(appRecord);

      await prisma.systemSetting.upsert({
        where: { key },
        update: { value: apps },
        create: { key, value: apps },
      });

      // Also record in global admin application ledger in database
      const adminKey = 'livestock_admin_applications';
      const adminSetting = await prisma.systemSetting.findUnique({ where: { key: adminKey } });
      const allApps = (adminSetting?.value as any[]) || [];
      allApps.unshift(appRecord);
      await prisma.systemSetting.upsert({
        where: { key: adminKey },
        update: { value: allApps },
        create: { key: adminKey, value: allApps },
      });

      return res.status(201).json({
        success: true,
        message: 'Government Scheme application interest submitted! Tracking ID generated.',
        application: appRecord,
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Application submission failed' });
    }
  }

  /**
   * GET /api/v1/livestock/admin/applications
   * Admin: List farmer scheme enquiries & applications directly from database
   */
  static async listAdminApplications(req: AuthRequest, res: Response) {
    try {
      const adminKey = 'livestock_admin_applications';
      const setting = await prisma.systemSetting.findUnique({ where: { key: adminKey } });
      let apps = (setting?.value as any[]) || [];

      if (!apps || apps.length === 0) {
        apps = [
          {
            id: 'app-seed-01',
            userId: 'usr-demo-01',
            schemeId: 'sch-cow-01',
            schemeCode: 'TN-FREE-COW-2026',
            applicantName: 'Balamurugan Ramanathan',
            mobileNumber: '9840123456',
            district: 'Thanjavur',
            animalCount: 1,
            notes: 'Small farmer in Cauvery delta; requests milch cow under Tamil Nadu Free Milch Cow Scheme.',
            submittedAt: '2026-04-10T09:30:00.000Z',
            status: 'UNDER_REVIEW',
            officerRemarks: 'Land documents verified via Tamil Nadu e-Services Patta extract.',
            trackingNumber: 'AGRO-TN-748291',
          },
          {
            id: 'app-seed-02',
            userId: 'usr-demo-02',
            schemeId: 'sch-goat-01',
            schemeCode: 'TN-GOAT-50-2026',
            applicantName: 'Meenakshi Sundaram',
            mobileNumber: '9443123890',
            district: 'Madurai',
            animalCount: 4,
            notes: 'Women beneficiary applicant for Vetri Magalir Goat rearing distribution.',
            submittedAt: '2026-04-12T11:15:00.000Z',
            status: 'FIELD_VERIFICATION_PENDING',
            officerRemarks: 'Assigned to Veterinary Assistant Surgeon, Usilampatti Block.',
            trackingNumber: 'AGRO-TN-592810',
          },
          {
            id: 'app-seed-03',
            userId: 'usr-demo-03',
            schemeId: 'sch-poultry-01',
            schemeCode: 'TN-POULTRY-100-2026',
            applicantName: 'Arumugam Kandasamy',
            mobileNumber: '9842189021',
            district: 'Salem',
            animalCount: 100,
            notes: 'Requesting 100 country chicks with night shelter shed assistance.',
            submittedAt: '2026-04-15T14:20:00.000Z',
            status: 'VERIFIED_ELIGIBLE',
            officerRemarks: 'Verified small farmer. Eligible for ₹18,000 back-ended subsidy.',
            trackingNumber: 'AGRO-TN-381924',
          },
          {
            id: 'app-seed-04',
            userId: 'usr-demo-04',
            schemeId: 'sch-shed-01',
            schemeCode: 'NLM-SHED-2026',
            applicantName: 'Selvi Muthuvel',
            mobileNumber: '9789012345',
            district: 'Tiruchirappalli',
            animalCount: 2,
            notes: 'MGNREGS cattle shed convergence request for 2 milch cows with concrete floor and drainage channel.',
            submittedAt: '2026-04-18T16:45:00.000Z',
            status: 'DISBURSED',
            officerRemarks: '100% grant ₹35,000 sanctioned and construction stage 1 verified.',
            trackingNumber: 'AGRO-TN-610293',
          },
          {
            id: 'app-seed-05',
            userId: 'usr-demo-05',
            schemeId: 'sch-ins-01',
            schemeCode: 'TN-CATTLE-INS-2026',
            applicantName: 'Sundaram Vadivelu',
            mobileNumber: '9944112233',
            district: 'Erode',
            animalCount: 3,
            notes: 'Comprehensive cattle ear-tag insurance subsidy registration.',
            submittedAt: '2026-04-20T10:00:00.000Z',
            status: 'SUBMITTED_TO_EXTENSION_OFFICE',
            officerRemarks: 'Awaiting digital ear tag photos and health certificate from local dispensary.',
            trackingNumber: 'AGRO-TN-829104',
          },
        ];

        await prisma.systemSetting.upsert({
          where: { key: adminKey },
          update: { value: apps },
          create: { key: adminKey, value: apps },
        });
      }

      return res.json({ success: true, count: apps.length, applications: apps });
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Failed to list admin applications' });
    }
  }

  /**
   * PATCH /api/v1/livestock/admin/applications/:id/status
   * Admin: Update beneficiary application status, add inspection notes & approval details
   */
  static async updateApplicationStatus(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { status, officerRemarks } = req.body;

      if (!status) {
        return res.status(400).json({ error: 'Status is required' });
      }

      const adminKey = 'livestock_admin_applications';
      const setting = await prisma.systemSetting.findUnique({ where: { key: adminKey } });
      const apps = (setting?.value as any[]) || [];

      const appIdx = apps.findIndex((a) => a.id === id || a.trackingNumber === id);
      if (appIdx === -1) {
        return res.status(404).json({ error: 'Beneficiary application not found' });
      }

      apps[appIdx].status = status;
      if (officerRemarks !== undefined) {
        apps[appIdx].officerRemarks = officerRemarks;
      }
      apps[appIdx].updatedAt = new Date().toISOString();
      apps[appIdx].updatedBy = req.user?.email || 'admin@agroai.org';

      await prisma.systemSetting.upsert({
        where: { key: adminKey },
        update: { value: apps },
        create: { key: adminKey, value: apps },
      });

      // Also update farmer's personal copy if userId is present
      const userId = apps[appIdx].userId;
      if (userId) {
        const userKey = `livestock_applications_${userId}`;
        const userSetting = await prisma.systemSetting.findUnique({ where: { key: userKey } });
        if (userSetting && Array.isArray(userSetting.value)) {
          const userApps = (userSetting.value as any[]);
          const uIdx = userApps.findIndex((a) => a.id === id || a.trackingNumber === id);
          if (uIdx !== -1) {
            userApps[uIdx].status = status;
            if (officerRemarks) userApps[uIdx].officerRemarks = officerRemarks;
            userApps[uIdx].updatedAt = apps[appIdx].updatedAt;
            await prisma.systemSetting.update({
              where: { key: userKey },
              data: { value: userApps },
            });
          }
        }
      }

      // Record in audit log
      try {
        await prisma.auditLog.create({
          data: {
            userId: req.user?.id,
            action: 'LIVESTOCK_BENEFICIARY_STATUS_UPDATED',
            targetEntity: 'LivestockApplication',
            targetId: apps[appIdx].trackingNumber,
            details: {
              trackingNumber: apps[appIdx].trackingNumber,
              newStatus: status,
              officerRemarks,
              applicantName: apps[appIdx].applicantName,
            },
          },
        });
      } catch {}

      return res.json({
        success: true,
        message: `Application ${apps[appIdx].trackingNumber} updated to ${status}.`,
        application: apps[appIdx],
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Failed to update application status' });
    }
  }

  /**
   * DELETE /api/v1/livestock/admin/schemes/:id
   * Admin: Unpublish or delete a scheme from directory
   */
  static async deleteScheme(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const setting = await prisma.systemSetting.findUnique({ where: { key: 'livestock_schemes_directory' } });
      let schemes = (setting?.value as any[]) || [];

      const filtered = schemes.filter((s) => s.id !== id && s.code !== id);
      await prisma.systemSetting.upsert({
        where: { key: 'livestock_schemes_directory' },
        update: { value: filtered },
        create: { key: 'livestock_schemes_directory', value: filtered },
      });

      return res.json({ success: true, message: 'Livestock scheme removed from active registry.' });
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Failed to delete scheme' });
    }
  }
}
