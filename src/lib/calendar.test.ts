import { describe, expect, it } from "vitest";
import {
  giftOpenedOnDate,
  getBrusselsDayKey,
  getDrawerState,
  hasCalendarStarted,
} from "./calendar";
import type { GiftProgressMap } from "../types";

describe("calendar day rules in Europe/Brussels", () => {
  it("starts exactly at midnight in Brussels", () => {
    expect(hasCalendarStarted(new Date("2026-11-30T22:59:59.999Z"))).toBe(false);
    expect(hasCalendarStarted(new Date("2026-11-30T23:00:00.000Z"))).toBe(true);
  });

  it("uses Brussels dates independently from the runtime timezone", () => {
    expect(getBrusselsDayKey(new Date("2026-11-30T23:00:00.000Z"))).toBe("2026-12-01");
    expect(getBrusselsDayKey(new Date("2026-12-01T22:59:59.999Z"))).toBe("2026-12-01");
    expect(getBrusselsDayKey(new Date("2026-12-01T23:00:00.000Z"))).toBe("2026-12-02");
  });

  it("detects whether a gift was already opened on the current Brussels date", () => {
    const progress: GiftProgressMap = {
      7: {
        giftId: 7,
        status: "discovered",
        openedAt: "2026-11-30T23:10:00.000Z",
      },
    };

    expect(giftOpenedOnDate(progress, new Date("2026-12-01T12:00:00.000Z"))?.giftId).toBe(7);
    expect(giftOpenedOnDate(progress, new Date("2026-12-01T23:00:00.000Z"))).toBeUndefined();
  });

  it("keeps an opened drawer closed and locks unopened drawers after the daily choice", () => {
    expect(getDrawerState({ giftId: 2, status: "discovered" }, true)).toBe("discovered");
    expect(getDrawerState({ giftId: 2, status: "redeemed" }, true)).toBe("redeemed");
    expect(getDrawerState(undefined, false)).toBe("locked");
    expect(getDrawerState(undefined, true)).toBe("available");
  });
});
