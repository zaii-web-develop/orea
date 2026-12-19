"use client";

import React from "react";
import { getParfumById } from "@/data/products/parfumCollection";
import { GiftState } from "@/lib/gifting/giftTypes";
import {
  calculateGiftTotal,
  getGiftVariant,
} from "@/lib/gifting/giftValidation";

interface GiftSummaryProps {
  state: GiftState;
}

export function GiftSummary({ state }: GiftSummaryProps) {
  const total = calculateGiftTotal(state.slots);

  return (
    <div className="space-y-3 border-y border-[#F2E9DC]/15 py-3.5">
      <div className="flex items-baseline justify-between">
        <span className="text-[10px] uppercase tracking-[0.24em] text-[#C4A36A]">
          Your Bespoke Trio · 3 × 30 ml
        </span>
        <span className="font-editorial text-xl text-[#FFF9F0] xl:text-2xl">
          €{total}
        </span>
      </div>

      <ul className="space-y-1.5">
        {state.slots.map((id, idx) => {
          if (!id) return null;
          const def = getParfumById(id);
          const variant = getGiftVariant(def);
          return (
            <li
              key={`${idx}-${id}`}
              className="flex items-center justify-between text-[12px] text-[#F2E9DC]"
            >
              <span className="flex items-center gap-2.5">
                <span className="text-[10px] tracking-[0.2em] text-[#C4A36A]/85">
                  0{idx + 1}
                </span>
                <span className="font-editorial text-[16px]">{def.name}</span>
              </span>
              <span className="text-[11px] text-[#CFBDB1]">
                {variant.volume} · €{variant.price}
              </span>
            </li>
          );
        })}
      </ul>

      {(state.recipient.trim() || state.message.trim()) && (
        <div className="border-t border-[#F2E9DC]/10 pt-2.5 text-[11px] leading-snug text-[#CFBDB1]">
          {state.recipient.trim() && (
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#C4A36A]">
              For {state.recipient.trim()}
            </p>
          )}
          {state.message.trim() && (
            <p className="mt-0.5 italic text-[#F2E9DC]/85">
              “{state.message.trim()}”
            </p>
          )}
        </div>
      )}

      <p className="text-[10px] text-[#CFBDB1]/70">
        Complimentary ivory cotton coffret &amp; champagne-gold satin ribbon ·
        Concept boutique pricing
      </p>
    </div>
  );
}
