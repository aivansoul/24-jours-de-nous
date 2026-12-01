import type { DrawerState, GiftProgress, GiftProgressMap } from "../types";

export const CALENDAR_YEAR = 2026;
export const CALENDAR_TIME_ZONE = "Europe/Brussels";

export interface CalendarDateParts {
  year: number;
  month: number;
  day: number;
}

export function getBrusselsDateParts(date: Date): CalendarDateParts {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: CALENDAR_TIME_ZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(date);

  const part = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((item) => item.type === type)?.value ?? 0);

  return {
    year: part("year"),
    month: part("month"),
    day: part("day"),
  };
}

export function getBrusselsDayKey(date: Date): string {
  const { year, month, day } = getBrusselsDateParts(date);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function hasCalendarStarted(date: Date): boolean {
  const { year, month } = getBrusselsDateParts(date);
  return year > CALENDAR_YEAR || (year === CALENDAR_YEAR && month === 12);
}

export function giftOpenedOnDate(
  progress: GiftProgressMap,
  date: Date,
): GiftProgress | undefined {
  const key = getBrusselsDayKey(date);
  return Object.values(progress).find(
    (entry) => entry.openedAt && getBrusselsDayKey(new Date(entry.openedAt)) === key,
  );
}

export function getUnlockedThrough(
  date: Date,
  preview = false,
  previewDay = 24,
): number {
  if (preview) return Math.max(0, Math.min(24, previewDay));

  const { year, month, day } = getBrusselsDateParts(date);
  if (year < CALENDAR_YEAR) return 0;
  if (year > CALENDAR_YEAR) return 24;
  if (month < 12) return 0;
  if (month > 12) return 24;
  return Math.max(0, Math.min(24, day));
}

export function getTodayDay(date: Date, preview = false, previewDay = 24) {
  if (preview) return Math.max(1, Math.min(24, previewDay));
  const { year, month, day } = getBrusselsDateParts(date);
  return year === CALENDAR_YEAR && month === 12 && day <= 24 ? day : null;
}

export function getDrawerState(
  progress: GiftProgress | undefined,
  canOpenToday: boolean,
): DrawerState {
  if (progress?.status === "redeemed") return "redeemed";
  if (progress?.status === "discovered") return "discovered";
  return canOpenToday ? "available" : "locked";
}

export function formatDiscoveryDate(isoDate?: string): string {
  if (!isoDate) return "Date inconnue";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "Date inconnue";
  return new Intl.DateTimeFormat("fr-BE", {
    timeZone: CALENDAR_TIME_ZONE,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}
