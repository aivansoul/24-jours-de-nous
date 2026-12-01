import type { GiftProgress, GiftProgressMap, GiftStatus } from "../types";
import { giftOpenedOnDate } from "./calendar";

export const PROGRESS_STORAGE_KEY = "advent:v2:progress";
export const FINALE_STORAGE_KEY = "advent:v2:finale-seen";
export const SOUND_STORAGE_KEY = "advent:v2:sound";

export interface DiscoveryAttempt {
  discovered: boolean;
  progress: GiftProgressMap;
}

const validStatus = (status: unknown): status is GiftStatus =>
  status === "unopened" || status === "discovered" || status === "redeemed";

function sanitizeEntry(value: unknown): GiftProgress | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as Partial<GiftProgress>;
  if (
    !Number.isInteger(candidate.giftId) ||
    Number(candidate.giftId) < 1 ||
    Number(candidate.giftId) > 24 ||
    !validStatus(candidate.status)
  ) {
    return null;
  }

  const entry: GiftProgress = {
    giftId: Number(candidate.giftId),
    status: candidate.status,
  };
  if (typeof candidate.openedAt === "string") entry.openedAt = candidate.openedAt;
  if (typeof candidate.redeemedAt === "string") {
    entry.redeemedAt = candidate.redeemedAt;
  }
  return entry;
}

export function parseProgress(raw: string | null): GiftProgressMap {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return {};
    return parsed.reduce<GiftProgressMap>((accumulator, value) => {
      const entry = sanitizeEntry(value);
      if (entry && entry.status !== "unopened") accumulator[entry.giftId] = entry;
      return accumulator;
    }, {});
  } catch {
    return {};
  }
}

export function loadProgress(): GiftProgressMap {
  if (typeof window === "undefined") return {};
  return parseProgress(window.localStorage.getItem(PROGRESS_STORAGE_KEY));
}

export function saveProgress(progress: GiftProgressMap): void {
  if (typeof window === "undefined") return;
  const ordered = Object.values(progress).sort((a, b) => a.giftId - b.giftId);
  window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(ordered));
}

export function hasFinaleBeenSeen(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(FINALE_STORAGE_KEY) === "1";
}

export function markFinaleSeen(): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(FINALE_STORAGE_KEY, "1");
}

export function discoverProgress(
  progress: GiftProgressMap,
  giftId: number,
  now = new Date(),
): GiftProgressMap {
  const existing = progress[giftId];
  if (existing?.status === "discovered" || existing?.status === "redeemed") {
    return progress;
  }
  return {
    ...progress,
    [giftId]: {
      giftId,
      status: "discovered",
      openedAt: existing?.openedAt ?? now.toISOString(),
    },
  };
}

export function claimDiscovery(
  progress: GiftProgressMap,
  giftId: number,
  now = new Date(),
  allowMultipleToday = false,
): DiscoveryAttempt {
  if (progress[giftId]) return { discovered: false, progress };
  if (!allowMultipleToday && giftOpenedOnDate(progress, now)) {
    return { discovered: false, progress };
  }

  return {
    discovered: true,
    progress: discoverProgress(progress, giftId, now),
  };
}

export function redeemProgress(
  progress: GiftProgressMap,
  giftId: number,
  now = new Date(),
): GiftProgressMap {
  const existing = progress[giftId];
  if (existing?.status === "redeemed") return progress;
  return {
    ...progress,
    [giftId]: {
      giftId,
      status: "redeemed",
      openedAt: existing?.openedAt ?? now.toISOString(),
      redeemedAt: now.toISOString(),
    },
  };
}
