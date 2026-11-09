export interface User {
  id: number | string;
  email: string;
  full_name?: string;
  fullName?: string;
  phone_number?: string;
  phoneNumber?: string;
  role: "farmer" | "expert" | "admin" | "super_admin" | "content_manager" | string;
  preferred_language?: "en" | "ta";
  preferredLanguage?: "en" | "ta";
  is_active?: boolean;
  isActive?: boolean;
  created_at?: string;
  createdAt?: string;
}

export interface Farm {
  id: number;
  user_id: number;
  name: string;
  location_name: string;
  state: string;
  district: string;
  locality?: string;
  latitude?: number;
  longitude?: number;
  total_area: number;
  area_unit: "acre" | "hectare" | "sq_meter" | "cent" | "guntha";
  area_in_sqm: number;
  water_source: string;
  irrigation_method: string;
  notes?: string;
  plot_count?: number;
  created_at: string;
  updated_at: string;
}

export interface Plot {
  id: number;
  farm_id: number;
  name: string;
  area: number;
  area_unit: string;
  area_in_sqm: number;
  soil_type: string;
  current_crop?: string;
  current_crop_variety?: string;
  planting_date?: string;
  growth_stage: string;
  current_soil_moisture_pct?: number;
  irrigation_method?: string;
  previous_crop?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Crop {
  id: number;
  name: string;
  scientific_name?: string;
  tamil_name?: string;
  category: string;
  default_variety?: string;
  season: string;
  duration_days: number;
  ideal_ph_min: number;
  ideal_ph_max: number;
  water_req_mm_min: number;
  water_req_mm_max: number;
  target_yield_t_ha: number;
  verified_source: string;
}

export interface SoilRecord {
  id: number;
  plot_id: number;
  test_date: string;
  ph: number;
  nitrogen_kg_ha: number;
  phosphorus_kg_ha: number;
  potassium_kg_ha: number;
  organic_carbon_pct?: number;
  electrical_conductivity?: number;
  soil_moisture_pct?: number;
  lab_name?: string;
  recommendations_noted?: string;
  created_at: string;
}

export interface CultivationPlan {
  id: number;
  plot_id: number;
  crop_id: number;
  plan_name: string;
  season: string;
  start_date: string;
  expected_harvest_date: string;
  status: string;
  target_yield_tonnes_ha: number;
  suitability_score: number;
  suitability_summary: string;
  gross_water_demand_mm: number;
  net_irrigation_needed_mm: number;
  nitrogen_needed_kg_ha: number;
  phosphorus_needed_kg_ha: number;
  potassium_needed_kg_ha: number;
  missing_data_warnings?: string[];
  sustainability_score: number;
  assumptions_json?: any;
  created_at: string;
  crop?: Crop;
}

export interface FarmActivity {
  id: number;
  plan_id: number;
  activity_type: string;
  title: string;
  description: string;
  tamil_title?: string;
  tamil_description?: string;
  scheduled_date: string;
  due_date: string;
  status: "pending" | "in_progress" | "completed" | "skipped" | "rescheduled";
  completed_date?: string;
  growth_stage?: string;
  notes?: string;
}

export interface WeatherData {
  source: string;
  is_live_data: boolean;
  location: string;
  coordinates: { latitude: number; longitude: number };
  current: {
    temperature_c: number;
    humidity_pct: number;
    precipitation_mm: number;
    wind_speed_kmh: number;
    weather_code: number;
    observation_time: string;
  };
  summary_7d: {
    total_rainfall_forecast_mm: number;
    average_daily_et0_mm: number;
    total_evapotranspiration_mm: number;
  };
  daily_forecast: Array<{
    date: string;
    temp_max: number;
    temp_min: number;
    precipitation_mm: number;
    precipitation_probability: number;
    et0_mm: number;
    wind_speed_max_kmh: number;
  }>;
  agricultural_alerts: Array<{
    type: string;
    severity: string;
    title: string;
    tamil_title: string;
    message: string;
    tamil_message: string;
  }>;
}

export interface Expense {
  id: number;
  farm_id: number;
  plot_id?: number;
  category: string;
  amount: number;
  amount_inr?: number;
  amountInr?: number;
  costInr?: number;
  currency: string;
  expense_date: string;
  description: string;
  vendor?: string;
  created_at?: string;
}

export interface ProfitabilityData {
  currency: string;
  total_cultivation_cost: number;
  cost_per_acre: number;
  cost_per_hectare: number;
  break_even_price_per_quintal: number;
  is_estimated_budget: boolean;
  expense_category_breakdown: Record<string, number>;
  scenarios: {
    conservative: {
      name: string;
      yield_quintals: number;
      market_price_per_quintal: number;
      gross_revenue: number;
      net_profit: number;
      roi_percent: number;
    };
    baseline: {
      name: string;
      yield_quintals: number;
      market_price_per_quintal: number;
      gross_revenue: number;
      net_profit: number;
      roi_percent: number;
    };
    optimistic: {
      name: string;
      yield_quintals: number;
      market_price_per_quintal: number;
      gross_revenue: number;
      net_profit: number;
      roi_percent: number;
    };
  };
  disclaimer: string;
}

export interface ActionPayload {
  action_type: string;
  title: string;
  description: string;
  parameters: Record<string, any>;
  requires_confirmation: boolean;
  confirmation_token?: string;
}

export interface AssistantChatResponse {
  answer: string;
  displayText?: string;
  speech_text: string;
  speechText?: string;
  detected_language: string;
  detectedLanguage?: string;
  language: string;
  sources: string[];
  confidence?: string;
  is_estimate?: boolean;
  farm_referenced?: string;
  plot_referenced?: string;
  crop_referenced?: string;
  pending_action?: ActionPayload;
  audio_base64?: string;
  audioBase64?: string;
  voice_id?: string;
  model_id?: string;
}

export interface ActionConfirmResponse {
  success: boolean;
  message: string;
  action_type: string;
  result_data?: Record<string, any>;
}

export interface SustainabilityData {
  overall_sustainability_score: number;
  sustainability_rating: string;
  farm_name?: string;
  pillars: Record<string, { score: number; description: string }>;
  recommended_green_practices: Array<{
    pillar: string;
    action: string;
    tamil_action: string;
  }>;
  methodology: string;
}

export interface FarmerDocument {
  id: number;
  user_id: number;
  farm_id?: number | null;
  category: "identity" | "land" | "bank" | "eligibility" | "agricultural" | "other" | string;
  document_type: string;
  title: string;
  file_name: string;
  mime_type: string;
  file_size_bytes: number;
  document_number_masked?: string | null;
  issue_date?: string | null;
  expiry_date?: string | null;
  is_verified: boolean;
  extracted_ocr_data: Record<string, any>;
  notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface SchemeDocMatchItem {
  required_doc_name: string;
  doc_type_key: string;
  status: "matched" | "missing" | "expired" | string;
  matched_doc_id?: number | null;
  matched_title?: string | null;
  document_number_masked?: string | null;
  is_verified: boolean;
  expiry_date?: string | null;
}

export interface SchemeDocMatchResponse {
  scheme_id: number;
  scheme_name: string;
  total_required: number;
  total_matched: number;
  match_percentage: number;
  documents: SchemeDocMatchItem[];
  readiness_status: "ready_to_apply" | "partially_ready" | "documents_needed" | string;
}
