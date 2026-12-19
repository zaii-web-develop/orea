"use client";

import React from "react";
import {
  COLLECTION_GALLERY_ORDER,
  getParfumById,
} from "@/data/products/parfumCollection";
import { OptimizedMedia } from "@/components/media/OptimizedMedia";
import { getFragranceAssets } from "@/lib/assets/assetManifest";
import { FragranceId, GiftSlots } from "@/lib/gifting/giftTypes";
import {
  DEFAULT_GIFT_INVENTORY,
  getGiftVariant,
  getRemainingInventory,
  getSelectedCountForFragrance,
} from "@/lib/gifting/giftValidation";

interface GiftProductSelectorProps {
  slots: GiftSlots;
  disabled: boolean;
  inventoryMap?: Record<FragranceId, number>;
  layout?: "desktop" | "mobile";
  onSelect: (id: FragranceId, sourceEl: HTMLElement | null) => void;
}

export function GiftProductSelector({
  slots,
  disabled,
  inventoryMap = DEFAULT_GIFT_INVENTORY,
  layout = "desktop",
  onSelect,
}: GiftProductSelectorProps) {
  const isFull = slots.every(Boolean);

  return (
    <div
      role="group"
      aria-label="Choose three ORÉA fragrances"
      className={
        layout === "mobile"
          ? "flex gap-3 overflow-x-auto pb-2 pt-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          : "grid grid-cols-4 gap-x-3 gap-y-4 xl:gap-x-4"
      }
    >
      {COLLECTION_GALLERY_ORDER.map((id) => {
        const def = getParfumById(id);
        const variant = getGiftVariant(def);
        const count = getSelectedCountForFragrance(slots, id);
        const remaining = getRemainingInventory(id, slots, inventoryMap);
        const isOutOfStock = remaining <= 0;
        const isBtnDisabled = disabled || isFull || isOutOfStock;

        return (
          <button
            key={id}
            type="button"
            data-gift-fragrance={id}
            disabled={isBtnDisabled}
            onClick={(e) => onSelect(id, e.currentTarget)}
            aria-label={`Select ${def.name} (${variant.volume}, €${variant.price})${
              count > 0 ? `, selected ${count} times` : ""
            }${isOutOfStock ? ", unavailable" : ""}`}
            className={`group relative flex flex-col items-center text-center transition-all duration-300 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#C7A56B] ${
              layout === "mobile" ? "w-[86px] shrink-0" : "w-full"
            } ${
              isBtnDisabled && count === 0
                ? "cursor-not-allowed opacity-45"
                : "cursor-pointer"
            }`}
          >
            {/* Compact frameless transparent bottle stage — no heavy card box */}
            <div
              className={`relative flex aspect-[4/5] w-full items-center justify-center rounded-sm transition-all duration-300 ${
                count > 0
                  ? "bg-[radial-gradient(circle_at_50%_60%,rgba(199,165,107,0.22)_0%,rgba(199,165,107,0)_72%)]"
                  : "group-hover:bg-[radial-gradient(circle_at_50%_60%,rgba(243,235,221,0.12)_0%,rgba(243,235,221,0)_70%)]"
              }`}
            >
              <OptimizedMedia
                src={getFragranceAssets(id).mainImage}
                fallbackSrc={getFragranceAssets(id).fallbackImage}
                alt={def.name}
                width={640}
                height={800}
                priority
                style={{
                  WebkitMaskImage:
                    "linear-gradient(to bottom, black 0%, black 78%, transparent 88%)",
                  maskImage:
                    "linear-gradient(to bottom, black 0%, black 78%, transparent 88%)",
                }}
                className="pointer-events-none h-[88%] w-[88%] object-contain transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-105"
              />

              {/* Subtle champagne-gold count indicator when selected */}
              {count > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute right-1 top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full border border-[#C7A56B] bg-[#260C12]/90 px-1 text-[10px] font-medium text-[#F3EBDD]"
                >
                  {count}
                </span>
              )}

              {isOutOfStock && count === 0 && (
                <span className="absolute inset-x-1 bottom-2 rounded-sm bg-[#260C12]/85 py-0.5 text-[9px] uppercase tracking-[0.16em] text-[#CFBDB1]">
                  Unavailable
                </span>
              )}
            </div>

            {/* Delicate gold underline when selected */}
            <span
              aria-hidden="true"
              className={`mt-1 h-px w-8 transition-all duration-300 ${
                count > 0
                  ? "bg-[#C7A56B] opacity-100"
                  : "bg-[#F3EBDD]/20 opacity-40 group-hover:bg-[#C7A56B]/60 group-hover:opacity-100"
              }`}
            />

            <span className="mt-1.5 line-clamp-1 font-editorial text-[14px] leading-tight text-[#F3EBDD] transition-colors group-hover:text-[#FFF9F0]">
              {def.name.replace("ORÉA ", "")}
            </span>
            <span className="mt-0.5 text-[10px] tracking-[0.12em] text-[#CFBDB1]/75">
              €{variant.price}
            </span>
          </button>
        );
      })}
    </div>
  );
}
