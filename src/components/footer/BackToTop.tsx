"use client";

import React, { useCallback } from "react";

interface BackToTopProps {
  reducedMotion?: boolean;
  className?: string;
}

export function BackToTop({
  reducedMotion = false,
  className = "",
}: BackToTopProps) {
  const handleBackToTop = useCallback(() => {
    const lenis = (
      window as unknown as {
        __solisLenis?: {
          scrollTo: (
            target: number,
            opts?: { duration?: number; immediate?: boolean }
          ) => void;
        };
      }
    ).__solisLenis;

    if (reducedMotion) {
      if (lenis) {
        lenis.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo({ top: 0, behavior: "auto" });
      }
      return;
    }

    if (lenis) {
      lenis.scrollTo(0, { duration: 2.1 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [reducedMotion]);

  return (
    <button
      type="button"
      onClick={handleBackToTop}
      aria-label="Back to top of ORÉA experience"
      className={`group inline-flex min-h-[44px] items-center gap-3 text-[11px] font-medium uppercase tracking-[0.24em] text-[#C8B8AE] transition-colors duration-300 hover:text-[#F5EEE3] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A66B] ${className}`}
    >
      <span>Back to top</span>
      <span
        aria-hidden="true"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F5EEE3]/22 text-[#F5EEE3] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:border-[#C9A66B] group-hover:text-[#C9A66B]"
      >
        <span className="inline-block text-[13px] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5">
          ↑
        </span>
      </span>
    </button>
  );
}
