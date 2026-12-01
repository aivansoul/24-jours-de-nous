import { describe, expect, it } from "vitest";
import {
  claimDiscovery,
  discoverProgress,
  parseProgress,
  redeemProgress,
  saveProgress,
  loadProgress,
} from "./storage";

describe("gift progress storage", () => {
  it("recovers safely from malformed data", () => {
    expect(parseProgress("not-json")).toEqual({});
    expect(parseProgress('{"giftId":1}')).toEqual({});
    expect(parseProgress('[{"giftId":31,"status":"discovered"}]')).toEqual({});
  });

  it("discovers a gift only once and keeps its first date", () => {
    const first = discoverProgress({}, 3, new Date("2026-12-03T08:00:00.000Z"));
    const second = discoverProgress(first, 3, new Date("2026-12-03T12:00:00.000Z"));
    expect(second).toBe(first);
    expect(second[3].openedAt).toBe("2026-12-03T08:00:00.000Z");
  });

  it("allows only one new discovery per Brussels date", () => {
    const first = claimDiscovery({}, 3, new Date("2026-12-03T08:00:00.000Z"));
    const second = claimDiscovery(first.progress, 9, new Date("2026-12-03T20:00:00.000Z"));
    const nextDay = claimDiscovery(first.progress, 9, new Date("2026-12-03T23:10:00.000Z"));

    expect(first.discovered).toBe(true);
    expect(second.discovered).toBe(false);
    expect(nextDay.discovered).toBe(true);
  });

  it("moves progress forward to redeemed without losing discovery", () => {
    const discovered = discoverProgress({}, 9, new Date("2026-12-09T08:00:00.000Z"));
    const redeemed = redeemProgress(discovered, 9, new Date("2026-12-12T10:00:00.000Z"));
    expect(redeemed[9]).toMatchObject({
      giftId: 9,
      status: "redeemed",
      openedAt: "2026-12-09T08:00:00.000Z",
      redeemedAt: "2026-12-12T10:00:00.000Z",
    });
    expect(redeemProgress(redeemed, 9)).toBe(redeemed);
  });

  it("round-trips validated progress through localStorage", () => {
    const progress = discoverProgress({}, 12, new Date("2026-12-12T12:00:00.000Z"));
    saveProgress(progress);
    expect(loadProgress()).toEqual(progress);
  });
});
