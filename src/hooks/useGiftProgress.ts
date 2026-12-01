import { useCallback, useEffect, useState } from "react";
import {
  claimDiscovery,
  loadProgress,
  parseProgress,
  PROGRESS_STORAGE_KEY,
  redeemProgress,
  saveProgress,
} from "../lib/storage";
import type { DiscoveryAttempt } from "../lib/storage";
import type { GiftProgressMap } from "../types";

const PROGRESS_LOCK = "advent:v1:progress-lock";

async function withProgressLock<T>(operation: () => T): Promise<T> {
  if (typeof navigator !== "undefined" && navigator.locks) {
    return navigator.locks.request(PROGRESS_LOCK, operation);
  }
  return operation();
}

export function useGiftProgress() {
  const [progress, setProgress] = useState<GiftProgressMap>(loadProgress);

  useEffect(() => {
    const synchronize = (event: StorageEvent) => {
      if (event.storageArea === window.localStorage && event.key === PROGRESS_STORAGE_KEY) {
        setProgress(parseProgress(event.newValue));
      }
    };
    const refreshWhenVisible = () => {
      if (!document.hidden) setProgress(loadProgress());
    };
    window.addEventListener("storage", synchronize);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => {
      window.removeEventListener("storage", synchronize);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, []);

  const discoverGift = useCallback(async (
    giftId: number,
    allowMultipleToday = false,
  ): Promise<DiscoveryAttempt> => {
    const attempt = await withProgressLock(() => {
      const current = loadProgress();
      const next = claimDiscovery(current, giftId, new Date(), allowMultipleToday);
      if (next.discovered) saveProgress(next.progress);
      return next;
    });
    setProgress(attempt.progress);
    return attempt;
  }, []);

  const redeemGift = useCallback(async (giftId: number) => {
    const next = await withProgressLock(() => {
      const current = loadProgress();
      const updated = redeemProgress(current, giftId);
      if (updated !== current) saveProgress(updated);
      return updated;
    });
    setProgress(next);
  }, []);

  return { progress, discoverGift, redeemGift };
}
