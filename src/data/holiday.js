/**
 * The Christmas layer: snow, string lights, candy-cane ribbon, festive badges.
 * Set HOLIDAY_ENABLED to false to switch every decoration off at once. It also ends by
 * itself after December 26, so the site falls back to the year-round look on its own.
 */
export const HOLIDAY_ENABLED = true;

export function isHoliday(now = new Date()) {
  if (!HOLIDAY_ENABLED) return false;
  const m = now.getMonth();
  const d = now.getDate();
  return m === 10 || (m === 11 && d <= 26);
}
