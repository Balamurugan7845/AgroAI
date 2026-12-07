import { apiRequest } from "./api-client";

export interface ScreenDensityConfig {
  mobileItems: number;      // < 640px
  tabletItems: number;      // 640px - 1024px
  laptopItems: number;      // 1024px - 1440px
  desktopItems: number;     // >= 1440px
  listRows: number;         // Table mode rows per page
  mobileCols: 1 | 2;
  tabletCols: 1 | 2 | 3;
  laptopCols: 1 | 2 | 3 | 4;
  desktopCols: 1 | 2 | 3 | 4 | 5;
  cardOrientation: "vertical" | "horizontal"; // Vertical portrait vs Horizontal row
  defaultViewMode: "grid" | "list";
}

export type ManagedPageId =
  | "market"
  | "crops"
  | "schemes"
  | "datasets"
  | "diary"
  | "farms"
  | "plots"
  | "fertilizer"
  | "decision_center"
  | "community";

export interface ManagedPageInfo {
  id: ManagedPageId;
  nameEn: string;
  nameTa: string;
  path: string;
  description: string;
  defaultConfig: ScreenDensityConfig;
}

export const MANAGED_PAGES: Record<ManagedPageId, ManagedPageInfo> = {
  market: {
    id: "market",
    nameEn: "Live Mandi Price & Market Intelligence",
    nameTa: "நேரலை மண்டி விலை & சந்தை நுண்ணறிவு",
    path: "/market",
    description: "Wholesale APMC daily commodity auctions, arrival tonnes, and mandi arbitrage.",
    defaultConfig: {
      mobileItems: 8,
      tabletItems: 12,
      laptopItems: 12,
      desktopItems: 16,
      listRows: 10,
      mobileCols: 1,
      tabletCols: 2,
      laptopCols: 3,
      desktopCols: 4,
      cardOrientation: "vertical",
      defaultViewMode: "grid",
    },
  },
  crops: {
    id: "crops",
    nameEn: "Agronomic Crop Species & Seed Library",
    nameTa: "பயிர் வகைகள் & விதை நூலகம்",
    path: "/crops",
    description: "Crop varieties, duration, water requirements, and optimal climate parameters.",
    defaultConfig: {
      mobileItems: 6,
      tabletItems: 9,
      laptopItems: 9,
      desktopItems: 12,
      listRows: 10,
      mobileCols: 1,
      tabletCols: 2,
      laptopCols: 3,
      desktopCols: 3,
      cardOrientation: "vertical",
      defaultViewMode: "grid",
    },
  },
  schemes: {
    id: "schemes",
    nameEn: "Government Schemes & Subsidies",
    nameTa: "அரசு மானியங்கள் & திட்டங்கள்",
    path: "/schemes",
    description: "Central and Tamil Nadu agricultural welfare programs and financial assistance.",
    defaultConfig: {
      mobileItems: 6,
      tabletItems: 8,
      laptopItems: 12,
      desktopItems: 12,
      listRows: 15,
      mobileCols: 1,
      tabletCols: 2,
      laptopCols: 3,
      desktopCols: 3,
      cardOrientation: "vertical",
      defaultViewMode: "grid",
    },
  },
  datasets: {
    id: "datasets",
    nameEn: "Agricultural Datasets & Provenance",
    nameTa: "விவசாய தரவுத்தொகுப்புகள்",
    path: "/admin/datasets",
    description: "IMD, DES, Soil Health Card, AGMARKNET, and PlantVillage raw data sources.",
    defaultConfig: {
      mobileItems: 6,
      tabletItems: 8,
      laptopItems: 12,
      desktopItems: 16,
      listRows: 20,
      mobileCols: 1,
      tabletCols: 2,
      laptopCols: 3,
      desktopCols: 4,
      cardOrientation: "vertical",
      defaultViewMode: "list",
    },
  },
  diary: {
    id: "diary",
    nameEn: "Farm Diary & Activity Ledger",
    nameTa: "பண்ணை நாட்குறிப்பு & செயல்பாடுகள்",
    path: "/diary",
    description: "Field logbooks, irrigation events, fertigation records, and scouting notes.",
    defaultConfig: {
      mobileItems: 8,
      tabletItems: 12,
      laptopItems: 16,
      desktopItems: 20,
      listRows: 15,
      mobileCols: 1,
      tabletCols: 2,
      laptopCols: 2,
      desktopCols: 3,
      cardOrientation: "horizontal",
      defaultViewMode: "list",
    },
  },
  farms: {
    id: "farms",
    nameEn: "Registered Farms & Land Plots",
    nameTa: "பதிவுசெய்யப்பட்ட பண்ணைகள் & நில அடுக்குகள்",
    path: "/farms",
    description: "Agricultural landholdings, survey parcels, irrigation channels, and crop plots.",
    defaultConfig: {
      mobileItems: 4,
      tabletItems: 6,
      laptopItems: 6,
      desktopItems: 9,
      listRows: 10,
      mobileCols: 1,
      tabletCols: 2,
      laptopCols: 3,
      desktopCols: 3,
      cardOrientation: "vertical",
      defaultViewMode: "grid",
    },
  },
  plots: {
    id: "plots",
    nameEn: "Farm Plots & Parcels",
    nameTa: "நில அடுக்குகள் & துண்டுகள்",
    path: "/plots",
    description: "Precision plot-level crop tracking, soil differences, and localized irrigation control.",
    defaultConfig: {
      mobileItems: 4,
      tabletItems: 6,
      laptopItems: 6,
      desktopItems: 8,
      listRows: 10,
      mobileCols: 1,
      tabletCols: 2,
      laptopCols: 2,
      desktopCols: 3,
      cardOrientation: "vertical",
      defaultViewMode: "grid",
    },
  },
  fertilizer: {
    id: "fertilizer",
    nameEn: "Fertilizer Guidance & Nutrients",
    nameTa: "உர மேலாண்மை & வழிகாட்டல்",
    path: "/fertilizer-guidance",
    description: "STCR-calibrated fertilizer doses, split applications, nutrient stocks, and inventory ledger.",
    defaultConfig: {
      mobileItems: 6,
      tabletItems: 8,
      laptopItems: 9,
      desktopItems: 12,
      listRows: 10,
      mobileCols: 1,
      tabletCols: 2,
      laptopCols: 3,
      desktopCols: 3,
      cardOrientation: "vertical",
      defaultViewMode: "grid",
    },
  },
  decision_center: {
    id: "decision_center",
    nameEn: "Algorithmic Directives & Guidance",
    nameTa: "வழிகாட்டுதல்கள் & முடிவெடுக்கும் மையம்",
    path: "/decision-center",
    description: "AI-driven prioritized agronomic directives, irrigation triggers, and disease countermeasures.",
    defaultConfig: {
      mobileItems: 4,
      tabletItems: 6,
      laptopItems: 8,
      desktopItems: 10,
      listRows: 8,
      mobileCols: 1,
      tabletCols: 1,
      laptopCols: 1,
      desktopCols: 1,
      cardOrientation: "horizontal",
      defaultViewMode: "list",
    },
  },
  community: {
    id: "community",
    nameEn: "Farmer Community & Agronomist Forum",
    nameTa: "விவசாயிகள் சமூகம் & வேளாண் மன்றம்",
    path: "/community",
    description: "Peer-to-peer discussions, pest solutions, scientist verification, and agronomy advice.",
    defaultConfig: {
      mobileItems: 5,
      tabletItems: 8,
      laptopItems: 10,
      desktopItems: 12,
      listRows: 10,
      mobileCols: 1,
      tabletCols: 1,
      laptopCols: 1,
      desktopCols: 2,
      cardOrientation: "horizontal",
      defaultViewMode: "list",
    },
  },
};

const STORAGE_KEY = "agroai_page_density_settings";

export function getAllPageDensityConfigs(): Record<ManagedPageId, ScreenDensityConfig> {
  const result: Record<ManagedPageId, ScreenDensityConfig> = {
    market: { ...MANAGED_PAGES.market.defaultConfig },
    crops: { ...MANAGED_PAGES.crops.defaultConfig },
    schemes: { ...MANAGED_PAGES.schemes.defaultConfig },
    datasets: { ...MANAGED_PAGES.datasets.defaultConfig },
    diary: { ...MANAGED_PAGES.diary.defaultConfig },
    farms: { ...MANAGED_PAGES.farms.defaultConfig },
    plots: { ...MANAGED_PAGES.plots.defaultConfig },
    fertilizer: { ...MANAGED_PAGES.fertilizer.defaultConfig },
    decision_center: { ...MANAGED_PAGES.decision_center.defaultConfig },
    community: { ...MANAGED_PAGES.community.defaultConfig },
  };

  if (typeof window === "undefined") return result;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      for (const key of Object.keys(result) as ManagedPageId[]) {
        if (parsed[key]) {
          result[key] = { ...result[key], ...parsed[key] };
        }
      }
    }
  } catch {}

  return result;
}

export function getPageDensityConfig(pageId: ManagedPageId): ScreenDensityConfig {
  const all = getAllPageDensityConfigs();
  return all[pageId] || MANAGED_PAGES[pageId]?.defaultConfig;
}

export function savePageDensityConfig(pageId: ManagedPageId, config: Partial<ScreenDensityConfig>): void {
  if (typeof window === "undefined") return;
  try {
    const all = getAllPageDensityConfigs();
    all[pageId] = { ...all[pageId], ...config };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    window.dispatchEvent(new CustomEvent("agroai_density_changed", { detail: { pageId, config: all[pageId] } }));

    // Asynchronously synchronize with PostgreSQL system_settings table
    apiRequest("/admin/settings/page_density_settings", {
      method: "PUT",
      body: { value: all },
    }).catch(() => null);
  } catch (e) {
    console.error("Failed to save page density config", e);
  }
}

export function saveAllPageDensityConfigs(allConfigs: Record<ManagedPageId, ScreenDensityConfig>): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allConfigs));
    window.dispatchEvent(new CustomEvent("agroai_density_changed", { detail: { all: allConfigs } }));

    // Asynchronously synchronize with PostgreSQL system_settings table
    apiRequest("/admin/settings/page_density_settings", {
      method: "PUT",
      body: { value: allConfigs },
    }).catch(() => null);
  } catch (e) {
    console.error("Failed to save all page density configs", e);
  }
}

export async function syncPageDensityFromBackend(): Promise<Record<ManagedPageId, ScreenDensityConfig>> {
  if (typeof window === "undefined") return getAllPageDensityConfigs();
  try {
    const res = await apiRequest<{ key: string; value: Record<ManagedPageId, ScreenDensityConfig> | null }>("/system-settings/page_density_settings");
    if (res?.value && typeof res.value === "object") {
      const merged = { ...getAllPageDensityConfigs(), ...res.value };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      window.dispatchEvent(new CustomEvent("agroai_density_changed", { detail: { all: merged } }));
      return merged;
    }
  } catch {
    // Non-blocking fallback to local state
  }
  return getAllPageDensityConfigs();
}

export function getActiveScreenSize(width: number): "mobile" | "tablet" | "laptop" | "desktop" {
  if (width < 640) return "mobile";
  if (width < 1024) return "tablet";
  if (width < 1440) return "laptop";
  return "desktop";
}

export function getEffectivePageLimit(config: ScreenDensityConfig, viewMode: "grid" | "list", screenWidth: number): number {
  if (viewMode === "list") {
    return config.listRows || 10;
  }
  const screen = getActiveScreenSize(screenWidth);
  switch (screen) {
    case "mobile":
      return config.mobileItems || 8;
    case "tablet":
      return config.tabletItems || 12;
    case "laptop":
      return config.laptopItems || 12;
    case "desktop":
    default:
      return config.desktopItems || 16;
  }
}

export function getEffectiveGridColsClass(config: ScreenDensityConfig): string {
  const mCols = config.mobileCols === 2 ? "grid-cols-2" : "grid-cols-1";
  const tCols = config.tabletCols === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2";
  const lCols = config.laptopCols === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3";
  const dCols = config.desktopCols === 5 ? "2xl:grid-cols-5" : "2xl:grid-cols-4";

  return `grid ${mCols} ${tCols} ${lCols} ${dCols} gap-4 sm:gap-5`;
}
