"use client";

import React from "react";
import { ArrowUp } from "lucide-react";
import type Lenis from "lenis";

export function OreaFooter() {
  const scrollTo = (selector: string) => {
    const el = document.querySelector(selector);
    if (!el) return;
    const lenis = (window as unknown as { __solisLenis?: Lenis }).__solisLenis;
    if (lenis) {
      lenis.scrollTo(el as HTMLElement, { offset: 0, duration: 1.3 });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <footer
      id="sec-footer"
      className="relative z-30 w-full border-t border-[#FAF4EE]/10 bg-[#201612] text-[#FAF4EE] antialiased"
    >
      <div className="mx-auto max-w-[1440px] px-[5vw] pt-20 pb-10 md:pt-24">
        {/* Top Minimal Navigation + Atelier Contact + Back to Top */}
        <div className="flex flex-col items-start justify-between gap-10 border-b border-[#FAF4EE]/12 pb-14 md:flex-row md:items-end">
          <div className="flex flex-wrap gap-8 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FAF4EE]/75">
            <button
              type="button"
              onClick={() => scrollTo("#sec-hero")}
              className="cursor-pointer transition-colors hover:text-[#B97856]"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => scrollTo("#sec-ritual")}
              className="cursor-pointer transition-colors hover:text-[#B97856]"
            >
              The Ritual
            </button>
            <button
              type="button"
              onClick={() => scrollTo("#sec-carousel")}
              className="cursor-pointer transition-colors hover:text-[#B97856]"
            >
              Collection
            </button>
            <button
              type="button"
              onClick={() => scrollTo("#sec-ingredients")}
              className="cursor-pointer transition-colors hover:text-[#B97856]"
            >
              Anatomy
            </button>
            <button
              type="button"
              onClick={() => scrollTo("#sec-shop")}
              className="cursor-pointer transition-colors hover:text-[#B97856]"
            >
              Shop
            </button>
          </div>

          <div className="flex items-center gap-6">
            <span className="text-xs text-[#FAF4EE]/60">
              concierge@orea-elixirs.com · Milan
            </span>
            <button
              type="button"
              onClick={() => scrollTo("#sec-hero")}
              aria-label="Back to top"
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#FAF4EE]/20 px-4 py-2 text-[10px] font-medium uppercase tracking-[0.2em] text-[#FAF4EE] transition-colors hover:border-[#B97856] hover:bg-[#B97856]"
            >
              <span>Top</span>
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Giant Editorial Serif Wordmark occupying the lower footer */}
        <div className="py-10 text-center">
          <p className="select-none font-serif text-[23vw] font-light leading-[0.82] tracking-[0.04em] text-[#FAF4EE]/95 md:text-[18vw]">
            ORÉA
          </p>
        </div>

        {/* Colophon */}
        <div className="flex flex-col items-start justify-between gap-3 border-t border-[#FAF4EE]/12 pt-6 text-[10px] uppercase tracking-[0.2em] text-[#FAF4EE]/50 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} ORÉA — Botanical Elixirs</p>
          <p>Taste. Considered.</p>
        </div>
      </div>
    </footer>
  );
}
