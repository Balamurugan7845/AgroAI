export type AgroRole =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "EXPERT"
  | "CONTENT_MANAGER"
  | "FARMER"
  | "SUPPORT_STAFF";

export type SupportedLanguage = "en" | "ta";

export type AreaUnit = "acre" | "hectare" | "sq_meter" | "cent" | "guntha";

export type IrrigationMethod = "drip" | "sprinkler" | "awd" | "flood";

export type CropGrowthStage =
  | "initial"
  | "vegetative"
  | "mid_season"
  | "late_season"
  | "harvest";

export interface SharedUserContract {
  id: number | string;
  email: string;
  full_name?: string;
  fullName?: string;
  phone_number?: string;
  phoneNumber?: string;
  role: AgroRole | string;
  preferred_language?: SupportedLanguage;
  preferredLanguage?: SupportedLanguage;
  is_active?: boolean;
  isActive?: boolean;
  created_at?: string;
  createdAt?: string;
}

export interface ApiErrorPayload {
  error: string;
  details?: unknown;
  requestId?: string;
}
