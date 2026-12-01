import { describe, expect, it } from "vitest";
import { gifts } from "./gifts";

describe("gift catalogue", () => {
  it("contains exactly one complete gift for every drawer", () => {
    expect(gifts).toHaveLength(24);
    expect(new Set(gifts.map((gift) => gift.id)).size).toBe(24);
    expect(gifts.map((gift) => gift.day)).toEqual(Array.from({ length: 24 }, (_, index) => index + 1));
  });

  it("uses deterministic GitHub Pages-safe relative asset paths", () => {
    gifts.forEach((gift) => {
      expect(gift.title.length).toBeGreaterThan(5);
      expect(gift.description.length).toBeGreaterThan(30);
      expect(gift.image).toBe(`assets/gifts/gift-${String(gift.day).padStart(2, "0")}.webp`);
      expect(gift.image.startsWith("/")).toBe(false);
    });
  });
});
