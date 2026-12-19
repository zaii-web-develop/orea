"use client";

import React from "react";

interface GiftProgressProps {
  selectedCount: number;
  className?: string;
}

export function GiftProgress({
  selectedCount,
  className = "",
}: GiftProgressProps) {
  const clamped = Math.max(0, Math.min(3, selectedCount));

  return (
    <div
      className={`flex flex-col items-center gap-2.5 ${className}`}
      aria-live="polite"
    >
      <div className="flex w-full max-w-[320px] items-center justify-between text-[11px] uppercase tracking-[0.24em] text-[#CFBDB1]">
        <span>
          <strong className="font-medium text-[#FFF9F0]">{clamped}</strong> / 3
          selected
        </span>
        <span className="text-[#C7A56B]">
          {clamped === 3 ? "Your trio is ready." : "3 × 30 ml Coffret"}
        </span>
      </div>

      {/* Extremely thin 3-segment champagne-gold progress indicator */}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={3}
        aria-valuenow={clamped}
        aria-label={`${clamped} of 3 fragrances selected`}
        className="grid w-full max-w-[320px] grid-cols-3 gap-2"
      >
        {[0, 1, 2].map((idx) => {
          const filled = idx < clamped;
          return (
            <div
              key={idx}
              className="h-[1.5px] w-full overflow-hidden bg-[#F3EBDD]/15"
            >
              <div
                className="h-full w-full origin-left bg-[#C7A56B] transition-transform duration-700 ease-out"
                style={{
                  transform: filled ? "scaleX(1)" : "scaleX(0)",
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
