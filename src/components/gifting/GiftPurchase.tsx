"use client";

import React, { useRef } from "react";
import { GiftState } from "@/lib/gifting/giftTypes";
import { GiftSummary } from "./GiftSummary";

interface GiftPurchaseProps {
  state: GiftState;
  isSubmitting: boolean;
  addedSuccess: boolean;
  errorMessage: string | null;
  onAddGift: (sourceEl: HTMLElement | null) => void;
  onEditGift: () => void;
  onViewBag: () => void;
  onContinueExploring: () => void;
}

export function GiftPurchase({
  state,
  isSubmitting,
  addedSuccess,
  errorMessage,
  onAddGift,
  onEditGift,
  onViewBag,
  onContinueExploring,
}: GiftPurchaseProps) {
  const ctaRef = useRef<HTMLButtonElement>(null);

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#C4A36A]">
          07 / READY TO PRESENT
        </p>
        <h3 className="font-editorial mt-2 text-[clamp(36px,4vw,58px)] font-normal leading-[0.92] tracking-[-0.025em] text-[#F2E9DC]">
          Wrapped
          <br />
          <span className="italic text-[#FFF9F0]">with love.</span>
        </h3>
        <p className="mt-2 max-w-sm text-[13px] leading-snug text-[#CFBDB1]">
          A little piece of you, beautifully wrapped.
        </p>
      </div>

      <GiftSummary state={state} />

      {errorMessage && (
        <div
          role="alert"
          className="border border-[#C4A36A]/55 bg-[#260C12]/80 px-4 py-2.5 text-[12px] text-[#FFF9F0]"
        >
          {errorMessage}
        </div>
      )}

      {addedSuccess ? (
        <div
          role="status"
          aria-live="polite"
          className="space-y-3 border border-[#C4A36A]/45 bg-[#260C12]/65 p-4"
        >
          <div>
            <p className="font-editorial text-xl text-[#FFF9F0]">
              Your gift has been added.
            </p>
            <p className="mt-0.5 text-[11px] text-[#CFBDB1]">
              Your bespoke ORÉA trio is reserved in your shopping bag.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onViewBag}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center bg-[#F2E9DC] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.22em] text-[#260C12] transition-colors hover:bg-[#FFF9F0]"
            >
              View bag
            </button>
            <button
              type="button"
              onClick={onContinueExploring}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center border border-[#F2E9DC]/30 px-4 py-2 text-[11px] uppercase tracking-[0.2em] text-[#F2E9DC] transition-colors hover:border-[#C4A36A] hover:text-[#FFF9F0]"
            >
              Continue exploring
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          <button
            ref={ctaRef}
            type="button"
            disabled={isSubmitting}
            onClick={() => onAddGift(ctaRef.current)}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 bg-[#F2E9DC] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.24em] text-[#260C12] transition-all hover:bg-[#FFF9F0] disabled:opacity-45"
          >
            <span>{isSubmitting ? "Adding to Bag..." : "Add Gift to Bag"}</span>
            <span aria-hidden="true">→</span>
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onEditGift}
            className="inline-flex min-h-[40px] w-full items-center justify-center border border-[#F2E9DC]/20 px-5 py-2 text-[11px] uppercase tracking-[0.22em] text-[#CFBDB1] transition-colors hover:border-[#C4A36A]/60 hover:text-[#FFF9F0] disabled:opacity-40"
          >
            Edit Gift
          </button>
        </div>
      )}
    </div>
  );
}
