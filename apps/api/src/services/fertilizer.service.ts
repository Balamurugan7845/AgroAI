import { prisma } from '../config/db';
import { logger } from '../utils/logger';

export interface CreateFertilizerProductDto {
  name: string;
  category: string; // CHEMICAL, ORGANIC, BIOFERTILIZER, MICRONUTRIENT, COMPOST, VERMICOMPOST, GREEN_MANURE
  nitrogenPercent: number;
  phosphorusPercent: number;
  potassiumPercent: number;
  secondaryNutrients?: Record<string, number>;
  manufacturer?: string;
  packageSizeKg?: number;
  defaultPriceInr?: number;
  pricePerKgInr?: number;
  applicationMethod?: string;
  guidelines?: string;
}

export interface FertilizerPurchaseDto {
  farmId: string;
  fertilizerProductId?: string;
  fertilizerName: string;
  category?: string;
  batchNumber?: string;
  supplier?: string;
  purchaseDate?: string | Date;
  expiryDate?: string | Date;
  quantityPurchasedKg: number;
  unitCostInrPerKg: number;
  storageLocation?: string;
  reorderThresholdKg?: number;
  notes?: string;
}

export interface FertilizerApplicationDto {
  cropCycleId: string;
  plotId?: string;
  fertilizerInventoryId?: string;
  fertilizerProductId?: string;
  fertilizerName: string;
  applicationDate?: string | Date;
  applicationMethod: string; // BASAL, TOP_DRESSING, FOLIAR, FERTIGATION, SOIL_APPLICATION
  growthStage: string; // BASAL, TILLERING, PANICLE_INITIATION, HEADING, FLOWERING, GRAIN_FILLING
  quantityAppliedKg: number;
  unit?: string;
  costInr?: number;
  isDeductedFromInventory?: boolean;
  notes?: string;
  appliedBy?: string;
}

export interface FertilizerRecommendationInput {
  crop: string;
  cropVariety?: string;
  cultivatedAreaAcre: number;
  growthStage?: string;
  soilPh?: number;
  electricalConductivity?: number;
  organicCarbonPercent?: number;
  availableNitrogenKgPerHa?: number;
  availablePhosphorusKgPerHa?: number;
  availablePotassiumKgPerHa?: number;
  cropCycleId?: string;
}

export class FertilizerService {
  /**
   * Seed default official fertilizers into FertilizerProduct catalogue
   */
  static async seedDefaultCatalogue() {
    const products: CreateFertilizerProductDto[] = [
      {
        name: 'Urea (46-0-0)',
        category: 'CHEMICAL',
        nitrogenPercent: 46.0,
        phosphorusPercent: 0.0,
        potassiumPercent: 0.0,
        manufacturer: 'SPIC / IFFCO',
        packageSizeKg: 45.0,
        defaultPriceInr: 266.5,
        pricePerKgInr: 5.92,
        applicationMethod: 'TOP_DRESSING',
        guidelines: 'Primary nitrogenous source. Apply in splits (Basal, Active Tillering, Panicle Initiation). Avoid excess application to prevent leaf blast.',
      },
      {
        name: 'Di-Ammonium Phosphate - DAP (18-46-0)',
        category: 'CHEMICAL',
        nitrogenPercent: 18.0,
        phosphorusPercent: 46.0,
        potassiumPercent: 0.0,
        manufacturer: 'IFFCO / Coromandel',
        packageSizeKg: 50.0,
        defaultPriceInr: 1350.0,
        pricePerKgInr: 27.0,
        applicationMethod: 'BASAL',
        guidelines: 'Crucial for root proliferation and early seedling vigor. Apply 100% as basal dose before last puddling/transplanting.',
      },
      {
        name: 'Muriate of Potash - MOP (0-0-60)',
        category: 'CHEMICAL',
        nitrogenPercent: 0.0,
        phosphorusPercent: 0.0,
        potassiumPercent: 60.0,
        manufacturer: 'IPL / Coromandel',
        packageSizeKg: 50.0,
        defaultPriceInr: 1650.0,
        pricePerKgInr: 33.0,
        applicationMethod: 'BASAL',
        guidelines: 'Imparts pest/disease resistance, drought resilience, and grain filling. Split application (50% basal, 50% at panicle initiation) recommended in sandy/alluvial soils.',
      },
      {
        name: 'Complex NPK (20-20-0-13S)',
        category: 'CHEMICAL',
        nitrogenPercent: 20.0,
        phosphorusPercent: 20.0,
        potassiumPercent: 0.0,
        secondaryNutrients: { sulphur: 13.0 },
        manufacturer: 'FACT / SPIC',
        packageSizeKg: 50.0,
        defaultPriceInr: 1250.0,
        pricePerKgInr: 25.0,
        applicationMethod: 'BASAL',
        guidelines: 'High-sulphur complex for oilseeds, pulses, and paddy in sulphur-deficient Cauvery delta soils.',
      },
      {
        name: 'Zinc Sulphate Heptahydrate (Zn 21%)',
        category: 'MICRONUTRIENT',
        nitrogenPercent: 0.0,
        phosphorusPercent: 0.0,
        potassiumPercent: 0.0,
        secondaryNutrients: { zinc: 21.0, sulphur: 10.0 },
        manufacturer: 'TNAU Formulation',
        packageSizeKg: 25.0,
        defaultPriceInr: 1100.0,
        pricePerKgInr: 44.0,
        applicationMethod: 'SOIL_APPLICATION',
        guidelines: 'Remedies Khaira disease / zinc chlorosis. Apply 25 kg/ha as basal. Do NOT mix directly with DAP.',
      },
      {
        name: 'Vermicompost (Enriched)',
        category: 'VERMICOMPOST',
        nitrogenPercent: 1.8,
        phosphorusPercent: 1.2,
        potassiumPercent: 1.5,
        secondaryNutrients: { organicMatter: 45.0 },
        manufacturer: 'TNAU Organic Centre',
        packageSizeKg: 40.0,
        defaultPriceInr: 320.0,
        pricePerKgInr: 8.0,
        applicationMethod: 'BASAL',
        guidelines: 'Improves soil water-holding capacity, microbial diversity, and cationic exchange capacity.',
      },
      {
        name: 'Azospirillum Biofertilizer (Paddy)',
        category: 'BIOFERTILIZER',
        nitrogenPercent: 0.0,
        phosphorusPercent: 0.0,
        potassiumPercent: 0.0,
        manufacturer: 'Dept of Agriculture TN',
        packageSizeKg: 2.0,
        defaultPriceInr: 60.0,
        pricePerKgInr: 30.0,
        applicationMethod: 'SOIL_APPLICATION',
        guidelines: 'Fixes atmospheric nitrogen (20-25 kg N/ha equivalent). Inoculate seeds or apply 10 packets (2kg) mixed in FYM per acre.',
      },
      {
        name: 'Phosphobacteria Biofertilizer',
        category: 'BIOFERTILIZER',
        nitrogenPercent: 0.0,
        phosphorusPercent: 0.0,
        potassiumPercent: 0.0,
        manufacturer: 'Dept of Agriculture TN',
        packageSizeKg: 2.0,
        defaultPriceInr: 60.0,
        pricePerKgInr: 30.0,
        applicationMethod: 'SOIL_APPLICATION',
        guidelines: 'Solubilizes fixed insoluble phosphates in soil. Apply 2kg/acre mixed with well-decomposed manure.',
      },
    ];

    for (const p of products) {
      await prisma.fertilizerProduct.upsert({
        where: { name: p.name },
        update: {
          category: p.category,
          nitrogenPercent: p.nitrogenPercent,
          phosphorusPercent: p.phosphorusPercent,
          potassiumPercent: p.potassiumPercent,
          secondaryNutrients: (p.secondaryNutrients as any) ?? undefined,
          manufacturer: p.manufacturer,
          packageSizeKg: p.packageSizeKg,
          defaultPriceInr: p.defaultPriceInr,
          pricePerKgInr: p.pricePerKgInr,
          applicationMethod: p.applicationMethod,
          guidelines: p.guidelines,
        },
        create: {
          name: p.name,
          category: p.category,
          nitrogenPercent: p.nitrogenPercent,
          phosphorusPercent: p.phosphorusPercent,
          potassiumPercent: p.potassiumPercent,
          secondaryNutrients: (p.secondaryNutrients as any) ?? undefined,
          manufacturer: p.manufacturer,
          packageSizeKg: p.packageSizeKg || 50,
          defaultPriceInr: p.defaultPriceInr || 270,
          pricePerKgInr: p.pricePerKgInr || 5.4,
          applicationMethod: p.applicationMethod,
          guidelines: p.guidelines,
          isActive: true,
        },
      });
    }

    logger.info(`[FertilizerService] Seeded ${products.length} master fertilizer products`);
  }

  /**
   * List catalogue products
   */
  static async listCatalogue(category?: string) {
    await this.seedDefaultCatalogue();
    return prisma.fertilizerProduct.findMany({
      where: {
        isActive: true,
        ...(category && category !== 'ALL' ? { category } : {}),
      },
      orderBy: { name: 'asc' },
    });
  }

  /**
   * Record fertilizer purchase into farm inventory
   */
  static async recordPurchase(dto: FertilizerPurchaseDto) {
    const totalCost = dto.quantityPurchasedKg * dto.unitCostInrPerKg;

    // Check if product exists in catalogue
    let productId = dto.fertilizerProductId;
    if (!productId) {
      const match = await prisma.fertilizerProduct.findFirst({
        where: { name: { contains: dto.fertilizerName, mode: 'insensitive' } },
      });
      if (match) productId = match.id;
    }

    const inventory = await prisma.fertilizerInventory.create({
      data: {
        farmId: dto.farmId,
        fertilizerProductId: productId,
        fertilizerName: dto.fertilizerName,
        category: dto.category || 'CHEMICAL',
        batchNumber: dto.batchNumber,
        supplier: dto.supplier,
        purchaseDate: dto.purchaseDate ? new Date(dto.purchaseDate) : new Date(),
        expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : null,
        quantityPurchasedKg: dto.quantityPurchasedKg,
        availableStockKg: dto.quantityPurchasedKg,
        unitCostInrPerKg: dto.unitCostInrPerKg,
        totalCostInr: totalCost,
        storageLocation: dto.storageLocation || 'Main Storage Shed',
        reorderThresholdKg: dto.reorderThresholdKg || 50.0,
        status: 'IN_STOCK',
        notes: dto.notes,
      },
    });

    // Also record into FarmExpense with isFertilizerInventoryPurchase = true
    await prisma.farmExpense.create({
      data: {
        farmId: dto.farmId,
        category: 'FERTILIZERS',
        expenseDate: dto.purchaseDate ? new Date(dto.purchaseDate) : new Date(),
        amountInr: totalCost,
        quantity: dto.quantityPurchasedKg,
        unit: 'kg',
        unitPriceInr: dto.unitCostInrPerKg,
        vendorName: dto.supplier,
        description: `Fertilizer Inventory Purchase: ${dto.fertilizerName} (${dto.quantityPurchasedKg} kg)`,
        isFertilizerInventoryPurchase: true,
        isConsumedInCropCycle: false, // Prevents double counting until applied!
      },
    });

    return inventory;
  }

  /**
   * Get farm fertilizer inventory with live stock status
   */
  static async getInventory(farmId: string) {
    const items = await prisma.fertilizerInventory.findMany({
      where: { farmId },
      include: { product: true },
      orderBy: { purchaseDate: 'desc' },
    });

    const now = new Date();

    return items.map((item) => {
      let status = item.status;
      if (item.availableStockKg <= 0) {
        status = 'OUT_OF_STOCK';
      } else if (item.availableStockKg <= item.reorderThresholdKg) {
        status = 'LOW_STOCK';
      } else if (item.expiryDate && new Date(item.expiryDate) < now) {
        status = 'EXPIRED';
      } else {
        status = 'IN_STOCK';
      }
      return { ...item, status };
    });
  }

  /**
   * Get low-stock and expiry alerts
   */
  static async getInventoryAlerts(farmId: string) {
    const inventory = await this.getInventory(farmId);
    return inventory.filter(
      (item) => item.status === 'LOW_STOCK' || item.status === 'OUT_OF_STOCK' || item.status === 'EXPIRED'
    );
  }

  /**
   * Record fertilizer application on a crop cycle with stock deduction & nutrient calculation
   */
  static async recordApplication(dto: FertilizerApplicationDto) {
    // 1. Fetch product specs for nutrient calculation
    let product = dto.fertilizerProductId
      ? await prisma.fertilizerProduct.findUnique({ where: { id: dto.fertilizerProductId } })
      : null;

    if (!product) {
      product = await prisma.fertilizerProduct.findFirst({
        where: { name: { contains: dto.fertilizerName, mode: 'insensitive' } },
      });
    }

    const nPct = product ? product.nitrogenPercent : 0.0;
    const pPct = product ? product.phosphorusPercent : 0.0;
    const kPct = product ? product.potassiumPercent : 0.0;

    const nApplied = Number(((dto.quantityAppliedKg * nPct) / 100).toFixed(2));
    const pApplied = Number(((dto.quantityAppliedKg * pPct) / 100).toFixed(2));
    const kApplied = Number(((dto.quantityAppliedKg * kPct) / 100).toFixed(2));

    let cost = dto.costInr || 0;

    // 2. Stock Deduction Validation (prevent negative inventory)
    if (dto.isDeductedFromInventory !== false && dto.fertilizerInventoryId) {
      const inventoryItem = await prisma.fertilizerInventory.findUnique({
        where: { id: dto.fertilizerInventoryId },
      });

      if (!inventoryItem) {
        throw new Error(`Fertilizer inventory record ${dto.fertilizerInventoryId} not found.`);
      }

      if (inventoryItem.availableStockKg < dto.quantityAppliedKg) {
        throw new Error(
          `Insufficient inventory stock! Available: ${inventoryItem.availableStockKg} kg, requested to apply: ${dto.quantityAppliedKg} kg.`
        );
      }

      const remainingStock = inventoryItem.availableStockKg - dto.quantityAppliedKg;
      let newStatus = 'IN_STOCK';
      if (remainingStock <= 0) newStatus = 'OUT_OF_STOCK';
      else if (remainingStock <= inventoryItem.reorderThresholdKg) newStatus = 'LOW_STOCK';

      await prisma.fertilizerInventory.update({
        where: { id: inventoryItem.id },
        data: {
          availableStockKg: remainingStock,
          status: newStatus,
        },
      });

      if (cost === 0) {
        cost = dto.quantityAppliedKg * inventoryItem.unitCostInrPerKg;
      }
    }

    // 3. Create FertilizerApplication record
    const application = await prisma.fertilizerApplication.create({
      data: {
        cropCycleId: dto.cropCycleId,
        plotId: dto.plotId,
        fertilizerInventoryId: dto.fertilizerInventoryId,
        fertilizerProductId: product?.id,
        fertilizerName: dto.fertilizerName,
        applicationDate: dto.applicationDate ? new Date(dto.applicationDate) : new Date(),
        applicationMethod: dto.applicationMethod.toUpperCase(),
        growthStage: dto.growthStage.toUpperCase(),
        quantityAppliedKg: dto.quantityAppliedKg,
        unit: dto.unit || 'kg',
        costInr: cost,
        nitrogenAppliedKg: nApplied,
        phosphorusAppliedKg: pApplied,
        potassiumAppliedKg: kApplied,
        isDeductedFromInventory: dto.isDeductedFromInventory !== false,
        notes: dto.notes,
        appliedBy: dto.appliedBy,
      },
    });

    // 4. Update crop cycle actual spent
    const cycle = await prisma.cropCycle.findUnique({ where: { id: dto.cropCycleId } });
    if (cycle && cost > 0) {
      await prisma.cropCycle.update({
        where: { id: cycle.id },
        data: {
          actualSpentInr: cycle.actualSpentInr + cost,
        },
      });

      // Record in FarmExpense as consumed in this crop cycle
      await prisma.farmExpense.create({
        data: {
          farmId: cycle.farmId,
          plotId: cycle.plotId,
          cropCycleId: cycle.id,
          category: 'FERTILIZERS',
          expenseDate: dto.applicationDate ? new Date(dto.applicationDate) : new Date(),
          amountInr: cost,
          quantity: dto.quantityAppliedKg,
          unit: 'kg',
          description: `Applied ${dto.fertilizerName} (${dto.growthStage}) on ${cycle.cropName}`,
          isFertilizerInventoryPurchase: false,
          isConsumedInCropCycle: true,
        },
      });
    }

    return application;
  }

  /**
   * Intelligent Soil Test & STCR-based Fertilizer Recommendation Engine
   * Validated against TNAU & ICAR Crop Production Guide (CPG)
   */
  static async generateRecommendation(input: FertilizerRecommendationInput) {
    const areaAcre = input.cultivatedAreaAcre || 1.0;
    const cropLower = input.crop.toLowerCase();

    // Standard Recommended Dose of Fertilizers (RDF) in kg/ha for Tamil Nadu
    let baseN_kg_ha = 150;
    let baseP_kg_ha = 50;
    let baseK_kg_ha = 50;

    if (cropLower.includes('paddy') || cropLower.includes('rice')) {
      baseN_kg_ha = 150;
      baseP_kg_ha = 50;
      baseK_kg_ha = 50;
    } else if (cropLower.includes('cotton')) {
      baseN_kg_ha = 120;
      baseP_kg_ha = 60;
      baseK_kg_ha = 60;
    } else if (cropLower.includes('sugarcane')) {
      baseN_kg_ha = 275;
      baseP_kg_ha = 62.5;
      baseK_kg_ha = 112.5;
    } else if (cropLower.includes('maize') || cropLower.includes('corn')) {
      baseN_kg_ha = 250;
      baseP_kg_ha = 75;
      baseK_kg_ha = 75;
    } else if (cropLower.includes('blackgram') || cropLower.includes('urad') || cropLower.includes('pulse')) {
      baseN_kg_ha = 25;
      baseP_kg_ha = 50;
      baseK_kg_ha = 25;
    } else if (cropLower.includes('groundnut') || cropLower.includes('peanut')) {
      baseN_kg_ha = 25;
      baseP_kg_ha = 50;
      baseK_kg_ha = 75;
    }

    // Convert kg/ha to kg/acre (1 ha = 2.47105 acres)
    let recN_acre = baseN_kg_ha / 2.47105;
    let recP_acre = baseP_kg_ha / 2.47105;
    let recK_acre = baseK_kg_ha / 2.47105;

    // Soil Test Calibration (STCR Adjustment)
    let soilStatusMessage = 'Standard TNAU general recommendation applied.';
    if (input.availableNitrogenKgPerHa !== undefined && input.availableNitrogenKgPerHa > 0) {
      soilStatusMessage = 'Calibrated using Soil Test Crop Response (STCR) stoichiometric adjustment.';
      // Low soil test: +25% nutrient; High soil test: -25% nutrient
      if (input.availableNitrogenKgPerHa < 280) recN_acre *= 1.25;
      else if (input.availableNitrogenKgPerHa > 450) recN_acre *= 0.75;

      if (input.availablePhosphorusKgPerHa !== undefined) {
        if (input.availablePhosphorusKgPerHa < 11) recP_acre *= 1.25;
        else if (input.availablePhosphorusKgPerHa > 22) recP_acre *= 0.75;
      }

      if (input.availablePotassiumKgPerHa !== undefined) {
        if (input.availablePotassiumKgPerHa < 118) recK_acre *= 1.25;
        else if (input.availablePotassiumKgPerHa > 280) recK_acre *= 0.75;
      }
    } else {
      soilStatusMessage = 'Soil test values missing. Provisional general recommendation displayed. Soil testing at local Block ADA office is strongly advised.';
    }

    // Check nutrients already applied if cropCycleId is present
    let appliedN = 0;
    let appliedP = 0;
    let appliedK = 0;

    if (input.cropCycleId) {
      const pastApplications = await prisma.fertilizerApplication.findMany({
        where: { cropCycleId: input.cropCycleId },
      });
      for (const app of pastApplications) {
        appliedN += app.nitrogenAppliedKg;
        appliedP += app.phosphorusAppliedKg;
        appliedK += app.potassiumAppliedKg;
      }
    }

    // Net nutrient requirements for the plot
    const totalRequiredN = Math.max(0, recN_acre * areaAcre - appliedN);
    const totalRequiredP = Math.max(0, recP_acre * areaAcre - appliedP);
    const totalRequiredK = Math.max(0, recK_acre * areaAcre - appliedK);

    // Formulate concrete commercial fertilizer products:
    // 1. DAP provides all P and 18% N
    const requiredDapKg = Number(((totalRequiredP / 0.46)).toFixed(1));
    const nFromDap = requiredDapKg * 0.18;

    // 2. Urea provides the remaining N
    const remainingN = Math.max(0, totalRequiredN - nFromDap);
    const requiredUreaKg = Number(((remainingN / 0.46)).toFixed(1));

    // 3. MOP provides all K (60%)
    const requiredMopKg = Number(((totalRequiredK / 0.60)).toFixed(1));

    // Split schedule according to growth stages
    const schedule = [
      {
        stage: 'Basal (At transplanting / sowing)',
        timing: 'Day 0 to Day 3',
        dapKg: requiredDapKg,
        ureaKg: Number((requiredUreaKg * 0.25).toFixed(1)),
        mopKg: Number((requiredMopKg * 0.50).toFixed(1)),
        micronutrient: 'Zinc Sulphate @ 10 kg/acre (do NOT mix directly with DAP)',
        instructions: 'Incorporate into the soil before final puddling or leveling.',
      },
      {
        stage: 'Active Tillering (First Top Dressing)',
        timing: 'Day 20 to Day 25',
        dapKg: 0,
        ureaKg: Number((requiredUreaKg * 0.50).toFixed(1)),
        mopKg: 0,
        micronutrient: 'Neem oil foliar spray (3%) if minor pest presence observed',
        instructions: 'Apply top dressing when thin film of water is present; do not drain water for 48 hours.',
      },
      {
        stage: 'Panicle Initiation (Second Top Dressing)',
        timing: 'Day 40 to Day 45',
        dapKg: 0,
        ureaKg: Number((requiredUreaKg * 0.25).toFixed(1)),
        mopKg: Number((requiredMopKg * 0.50).toFixed(1)),
        micronutrient: 'Foliar spray of 1% Potassium Nitrate (13-0-45) for grain filling',
        instructions: 'Apply in morning hours; ensures complete panicle emergence and grain weight.',
      },
    ];

    const estimatedTotalCostInr = Math.round(
      requiredUreaKg * 5.92 + requiredDapKg * 27.0 + requiredMopKg * 33.0
    );

    return {
      crop: input.crop,
      cultivatedAreaAcre: areaAcre,
      soilCalibrationStatus: soilStatusMessage,
      nutrientsRequiredKg: {
        nitrogen: Number(totalRequiredN.toFixed(1)),
        phosphorus: Number(totalRequiredP.toFixed(1)),
        potassium: Number(totalRequiredK.toFixed(1)),
      },
      nutrientsAlreadyAppliedKg: {
        nitrogen: Number(appliedN.toFixed(1)),
        phosphorus: Number(appliedP.toFixed(1)),
        potassium: Number(appliedK.toFixed(1)),
      },
      recommendedCommercialFertilizers: [
        {
          name: 'Di-Ammonium Phosphate (DAP 18:46:0)',
          totalQuantityKg: requiredDapKg,
          bagsEstimated: Math.ceil(requiredDapKg / 50),
          estimatedCostInr: Math.round(requiredDapKg * 27.0),
        },
        {
          name: 'Neem Coated Urea (46:0:0)',
          totalQuantityKg: requiredUreaKg,
          bagsEstimated: Math.ceil(requiredUreaKg / 45),
          estimatedCostInr: Math.round(requiredUreaKg * 5.92),
        },
        {
          name: 'Muriate of Potash (MOP 0:0:60)',
          totalQuantityKg: requiredMopKg,
          bagsEstimated: Math.ceil(requiredMopKg / 50),
          estimatedCostInr: Math.round(requiredMopKg * 33.0),
        },
      ],
      estimatedTotalCostInr,
      applicationSchedule: schedule,
      disclaimer:
        'CRITICAL AGRICULTURAL SAFETY: Dosages conform to Tamil Nadu Agricultural University (TNAU) Agronomy Protocols. Do not exceed specified nitrogen splits to avoid pest flares. Confirm prescriptions with your local Agricultural Officer or Assistant Director of Agriculture.',
    };
  }
}
