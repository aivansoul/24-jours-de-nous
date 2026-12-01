export type AppScreen = "welcome" | "calendar" | "collection";

export type GiftType = "remote" | "in-person" | "both";

export interface Gift {
  id: number;
  day: number;
  title: string;
  description: string;
  image: string;
  type: GiftType;
  special: boolean;
}

export type GiftStatus = "unopened" | "discovered" | "redeemed";

export interface GiftProgress {
  giftId: number;
  status: GiftStatus;
  openedAt?: string;
  redeemedAt?: string;
}

export type GiftProgressMap = Record<number, GiftProgress>;

export type DrawerState =
  | "locked"
  | "available"
  | "today"
  | "discovered"
  | "redeemed";

export interface Point {
  x: number;
  y: number;
}

export type ParticleMode =
  | "ambient"
  | "button"
  | "reveal"
  | "drawer"
  | "celebration";
