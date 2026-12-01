import { useEffect, useMemo, useState } from "react";
import { getTodayDay, getUnlockedThrough, hasCalendarStarted } from "../lib/calendar";

export function useCalendarDate() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(interval);
  }, []);

  const preview = useMemo(() => {
    if (!import.meta.env.DEV) return false;
    return new URLSearchParams(window.location.search).get("preview") === "1";
  }, []);

  const previewDay = useMemo(() => {
    if (!preview) return 24;
    const value = Number(new URLSearchParams(window.location.search).get("day"));
    return Number.isInteger(value) ? Math.max(1, Math.min(24, value)) : 24;
  }, [preview]);

  return {
    now,
    preview,
    previewDay,
    unlockedThrough: getUnlockedThrough(now, preview, previewDay),
    todayDay: getTodayDay(now, preview, previewDay),
    calendarStarted: preview || hasCalendarStarted(now),
  };
}
