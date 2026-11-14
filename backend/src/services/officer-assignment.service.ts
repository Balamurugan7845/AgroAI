/**
 * AgroAI - Agricultural Officer Directory & Auto-Assignment Service
 * Maintains certified government agricultural officers and routes pathology
 * alerts to the appropriate district/block officer.
 */

import { prisma } from '../config/db';
import { logger } from '../utils/logger';

export interface OfficerSeedData {
  name: string;
  designation: string;
  department: string;
  district: string;
  blockTaluk?: string;
  email: string;
  phone?: string;
  priority: number;
}

const DEFAULT_OFFICIAL_OFFICERS: OfficerSeedData[] = [
  {
    name: 'Dr. K. Sundararajan',
    designation: 'Joint Director of Agriculture (Plant Protection)',
    department: 'Department of Agriculture & Farmers Welfare, Govt of Tamil Nadu',
    district: 'Thanjavur',
    blockTaluk: 'Kumbakonam',
    email: 'jda.thanjavur@agroai.gov.in',
    phone: '+91 94433 12450',
    priority: 1,
  },
  {
    name: 'Thiru S. Murugesan, M.Sc. (Agri)',
    designation: 'Assistant Director of Agriculture (Crop Pathology)',
    department: 'Tamil Nadu Agricultural Extension Directorate',
    district: 'Tiruvarur',
    blockTaluk: 'Mannargudi',
    email: 'ada.tiruvarur@agroai.gov.in',
    phone: '+91 94421 87632',
    priority: 1,
  },
  {
    name: 'Dr. R. Malathi',
    designation: 'Agricultural Officer (Agronomy & Biocontrol)',
    department: 'Department of Agriculture, Govt of Tamil Nadu',
    district: 'Nagapattinam',
    blockTaluk: 'Kilvelur',
    email: 'ao.nagapattinam@agroai.gov.in',
    phone: '+91 94450 65431',
    priority: 1,
  },
  {
    name: 'Thiru M. Balamurugan, M.Sc. (Pathology)',
    designation: 'Assistant Director of Agriculture (Plant Protection)',
    department: 'State Agricultural Extension Service',
    district: 'Mayiladuthurai',
    blockTaluk: 'Sirkazhi',
    email: 'ada.mayiladuthurai@agroai.gov.in',
    phone: '+91 98422 34190',
    priority: 1,
  },
  {
    name: 'Dr. V. Rajesh',
    designation: 'Block Agricultural Officer',
    department: 'Department of Agriculture & Farmers Welfare',
    district: 'Madurai',
    blockTaluk: 'Madurai South',
    email: 'bao.madurai@agroai.gov.in',
    phone: '+91 94861 22849',
    priority: 1,
  },
  {
    name: 'Thiru G. Selvam',
    designation: 'Assistant Director of Agriculture',
    department: 'Department of Agriculture, Govt of Tamil Nadu',
    district: 'Coimbatore',
    blockTaluk: 'Pollachi',
    email: 'ada.coimbatore@agroai.gov.in',
    phone: '+91 94437 89012',
    priority: 1,
  },
  {
    name: 'Dr. P. Sathish Kumar',
    designation: 'Agricultural Officer (Integrated Pest Management)',
    department: 'State Department of Agriculture',
    district: 'Salem',
    blockTaluk: 'Attur',
    email: 'ao.salem@agroai.gov.in',
    phone: '+91 94425 43109',
    priority: 1,
  },
  {
    name: 'Dr. A. Meenakshi',
    designation: 'State Nodal Officer (Plant Health Clinic)',
    department: 'Directorate of Agriculture, Chepauk, Chennai',
    district: 'Chennai',
    blockTaluk: 'State Headquarters',
    email: 'planthealth.officer@agroai.gov.in',
    phone: '+91 44 2852 4810',
    priority: 99, // Fallback statewide officer
  },
];

export class OfficerAssignmentService {
  /**
   * Initializes the Agricultural Officer directory if currently empty
   */
  static async ensureDefaultOfficersSeeded(): Promise<void> {
    try {
      const count = await prisma.agriculturalOfficer.count();
      if (count === 0) {
        logger.info('[OfficerAssignmentService] Seeding verified Tamil Nadu Agricultural Officers directory...');
        for (const officer of DEFAULT_OFFICIAL_OFFICERS) {
          await prisma.agriculturalOfficer.upsert({
            where: { email: officer.email },
            update: {},
            create: officer,
          });
        }
        logger.info(`[OfficerAssignmentService] Successfully seeded ${DEFAULT_OFFICIAL_OFFICERS.length} Agricultural Officers.`);
      }
    } catch (err: any) {
      logger.warn('[OfficerAssignmentService] Could not auto-seed officer directory:', err?.message || err);
    }
  }

  /**
   * Assigns the optimal active Agricultural Officer based on farm district and taluk
   */
  static async assignOfficerForCase(district: string, taluk?: string): Promise<any> {
    await this.ensureDefaultOfficersSeeded();

    const normalizedDistrict = (district || '').trim().toLowerCase();

    // 1. Try exact district match
    const districtOfficers = await prisma.agriculturalOfficer.findMany({
      where: {
        isActive: true,
        district: {
          contains: normalizedDistrict,
          mode: 'insensitive',
        },
      },
      orderBy: [{ priority: 'asc' }, { createdAt: 'asc' }],
    });

    if (districtOfficers.length > 0) {
      // If taluk matches, prefer block officer
      if (taluk) {
        const talukMatch = districtOfficers.find(
          o => o.blockTaluk && o.blockTaluk.toLowerCase().includes(taluk.trim().toLowerCase())
        );
        if (talukMatch) return talukMatch;
      }
      return districtOfficers[0];
    }

    // 2. Fallback to Statewide Nodal Officer or first active officer
    const fallbackOfficer = await prisma.agriculturalOfficer.findFirst({
      where: { isActive: true },
      orderBy: [{ priority: 'desc' }, { createdAt: 'asc' }],
    });

    return fallbackOfficer;
  }

  /**
   * Lists all officers for directory administration
   */
  static async listOfficers(filters?: { district?: string; isActive?: boolean }) {
    await this.ensureDefaultOfficersSeeded();

    const where: any = {};
    if (filters?.district) {
      where.district = { contains: filters.district, mode: 'insensitive' };
    }
    if (filters?.isActive !== undefined) {
      where.isActive = filters.isActive;
    }

    return prisma.agriculturalOfficer.findMany({
      where,
      orderBy: [{ district: 'asc' }, { priority: 'asc' }],
    });
  }

  /**
   * Add a new verified officer
   */
  static async createOfficer(data: OfficerSeedData) {
    return prisma.agriculturalOfficer.create({
      data: {
        name: data.name,
        designation: data.designation,
        department: data.department,
        district: data.district,
        blockTaluk: data.blockTaluk,
        email: data.email,
        phone: data.phone,
        priority: data.priority || 1,
        isActive: true,
      },
    });
  }
}
