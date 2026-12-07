export const ACRE_TO_SQ_METERS = 4046.86;
export const HECTARE_TO_ACRES = 2.47105;
export const MM_PER_ACRE_IN_LITERS = 4046.86;

export function convertAreaToAcres(
  area: number,
  unit: "acre" | "hectare" | "sq_meter" | "cent" | "guntha" = "acre"
): number {
  if (!Number.isFinite(area) || area <= 0) return 0;
  switch (unit) {
    case "hectare":
      return Number((area * HECTARE_TO_ACRES).toFixed(4));
    case "sq_meter":
      return Number((area / ACRE_TO_SQ_METERS).toFixed(4));
    case "cent":
      return Number((area / 100).toFixed(4));
    case "guntha":
      return Number((area / 40).toFixed(4));
    default:
      return Number(area.toFixed(4));
  }
}

export function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export function clampNumber(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
