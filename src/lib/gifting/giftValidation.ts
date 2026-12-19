import {
  getParfumById,
  ParfumDefinition,
  ParfumVariant,
} from "@/data/products/parfumCollection";
import {
  FragranceId,
  GIFT_SET_VOLUME,
  GiftBundle,
  GiftBundleItem,
  GiftSlots,
  GiftValidationResult,
  MAX_MESSAGE_LENGTH,
  MAX_RECIPIENT_LENGTH,
} from "./giftTypes";

/**
 * Local boutique demonstration stock limits per 30 ml gift-set variant.
 * Allows repeated fragrance selections up to verified stock.
 * Can be overridden in tests via `inventoryOverrides`.
 */
export const DEFAULT_GIFT_INVENTORY: Record<FragranceId, number> = {
  signature: 12,
  "rose-de-soie": 8,
  "oud-nocturne": 6,
  "neroli-verde": 10,
  "iris-lunaire": 9,
  "sel-azur": 11,
  "vanille-ambree": 7,
};

export function getGiftVariant(def: ParfumDefinition): ParfumVariant {
  return (
    def.variants.find((v) => v.volume === GIFT_SET_VOLUME) ?? def.variants[0]
  );
}

export function getSelectedCountForFragrance(
  slots: GiftSlots,
  id: FragranceId
): number {
  return slots.reduce((acc, s) => (s === id ? acc + 1 : acc), 0);
}

export function getRemainingInventory(
  id: FragranceId,
  slots: GiftSlots,
  inventoryMap: Record<FragranceId, number> = DEFAULT_GIFT_INVENTORY
): number {
  const stock = inventoryMap[id] ?? 0;
  const used = getSelectedCountForFragrance(slots, id);
  return Math.max(0, stock - used);
}

export function canAddFragrance(
  id: FragranceId,
  slots: GiftSlots,
  inventoryMap: Record<FragranceId, number> = DEFAULT_GIFT_INVENTORY
): { allowed: boolean; reason?: string } {
  if (!slots.includes(null)) {
    return { allowed: false, reason: "All three gift box slots are filled." };
  }
  const remaining = getRemainingInventory(id, slots, inventoryMap);
  if (remaining <= 0) {
    const def = getParfumById(id);
    return {
      allowed: false,
      reason: `${def.name} (${GIFT_SET_VOLUME}) is currently unavailable.`,
    };
  }
  return { allowed: true };
}

export function calculateGiftTotal(slots: GiftSlots): number {
  return slots.reduce((sum, id) => {
    if (!id) return sum;
    const def = getParfumById(id);
    const variant = getGiftVariant(def);
    return sum + variant.price;
  }, 0);
}

export function validateAndBuildGiftBundle(
  slots: GiftSlots,
  personalization: { recipient: string; message: string },
  inventoryMap: Record<FragranceId, number> = DEFAULT_GIFT_INVENTORY
): GiftValidationResult {
  if (!slots.every((s): s is FragranceId => s !== null)) {
    return {
      ok: false,
      reason: "Please select three fragrances to complete your gift box.",
    };
  }

  const filledSlots = slots as [FragranceId, FragranceId, FragranceId];

  // Aggregate quantities by fragranceId for accurate inventory validation
  const counts = new Map<FragranceId, number>();
  for (const id of filledSlots) {
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }

  const unavailableIds: FragranceId[] = [];
  const items: GiftBundleItem[] = [];

  for (const [fragranceId, quantity] of counts.entries()) {
    const stock = inventoryMap[fragranceId] ?? 0;
    if (stock < quantity) {
      unavailableIds.push(fragranceId);
      continue;
    }
    const def = getParfumById(fragranceId);
    const variant = getGiftVariant(def);
    items.push({
      fragranceId,
      fragranceName: def.name,
      variantId: variant.sku,
      volume: variant.volume,
      unitPrice: variant.price,
      quantity,
    });
  }

  if (unavailableIds.length > 0) {
    const names = unavailableIds
      .map((id) => getParfumById(id).name)
      .join(", ");
    return {
      ok: false,
      reason: `Insufficient boutique stock for: ${names}.`,
      unavailableIds,
    };
  }

  const totalPrice = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  const cleanRecipient = personalization.recipient
    .trim()
    .slice(0, MAX_RECIPIENT_LENGTH);
  const cleanMessage = personalization.message
    .trim()
    .slice(0, MAX_MESSAGE_LENGTH);

  // Deterministic bundle key so identical configurations merge cleanly if desired,
  // while distinct personalizations or trios remain separate line items.
  const sortedSkus = filledSlots
    .map((id) => getGiftVariant(getParfumById(id)).sku)
    .sort()
    .join("+");
  const noteSig = `${cleanRecipient}|${cleanMessage}`
    .split("")
    .reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7)
    .toString(36);

  const bundle: GiftBundle = {
    type: "custom-perfume-gift",
    bundleId: `gift-${sortedSkus}-${noteSig}`,
    items,
    personalization: {
      recipient: cleanRecipient,
      message: cleanMessage,
    },
    packaging: "ivory-gold",
    totalPrice,
  };

  return { ok: true, bundle };
}
