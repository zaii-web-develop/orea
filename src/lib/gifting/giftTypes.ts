import type { ParfumId } from "@/data/products/parfumCollection";

export type FragranceId = ParfumId;

export type GiftStage =
  | "selecting"
  | "personalising"
  | "wrapping"
  | "ready"
  | "adding";

export type GiftSlots = [
  FragranceId | null,
  FragranceId | null,
  FragranceId | null
];

export type GiftState = {
  slots: GiftSlots;
  message: string;
  recipient: string;
  stage: GiftStage;
};

export type GiftAction =
  | { type: "ADD"; id: FragranceId }
  | { type: "REMOVE"; index: number }
  | { type: "MESSAGE"; value: string }
  | { type: "RECIPIENT"; value: string }
  | { type: "PERSONALISE" }
  | { type: "WRAP" }
  | { type: "READY" }
  | { type: "EDIT" }
  | { type: "ADDING" }
  | { type: "ADD_FAILED" }
  | { type: "RESET" };

export type GiftBundleItem = {
  fragranceId: FragranceId;
  fragranceName: string;
  variantId: string;
  volume: string;
  unitPrice: number;
  quantity: number;
};

export type GiftBundle = {
  type: "custom-perfume-gift";
  bundleId: string;
  items: GiftBundleItem[];
  personalization: {
    recipient: string;
    message: string;
  };
  packaging: "ivory-gold";
  totalPrice: number;
};

export type GiftValidationResult =
  | { ok: true; bundle: GiftBundle }
  | { ok: false; reason: string; unavailableIds?: FragranceId[] };

export interface LaunchOrigin {
  /** Normalized device coordinates (-1..1) of the clicked thumbnail */
  ndcX: number;
  ndcY: number;
  slotIndex: number;
  fragranceId: FragranceId;
  tick: number;
}

export const GIFT_SET_VOLUME = "30 ml" as const;
export const MAX_RECIPIENT_LENGTH = 40;
export const MAX_MESSAGE_LENGTH = 120;

export const GIFT_COLORS = {
  deepBurgundy: "#351218",
  darkWine: "#260C12",
  velvetCrimson: "#5B1929",
  warmIvory: "#F3EBDD",
  champagneGold: "#C7A56B",
  softCream: "#FFF9F0",
  mutedText: "#CFBDB1",
} as const;
