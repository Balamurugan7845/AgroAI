export interface SchemeEligibilityRequestDTO {
  crop_name?: string;
  land_acres?: number;
  has_land_records?: boolean;
  has_aadhaar_linked_bank?: boolean;
  has_irrigation?: boolean;
  community_category?: string;
}

export interface SchemeDTO {
  id: string;
  code: string;
  nameEn: string;
  nameTa: string;
  department: string;
  category: string;
  descriptionEn: string;
  descriptionTa: string;
  financialBenefitMaxInr: number;
  benefitSummary: string;
  eligibilitySummary: string;
  requiredDocuments: string[];
  officialPortalUrl: string;
}

