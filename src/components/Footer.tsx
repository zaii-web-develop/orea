"use client";

import React from "react";
import type Lenis from "lenis";

export function Footer() {
  const scrollTo = (selector: string) => {
    const el = document.querySelector(selector);
    if (!el) return;
    const lenis = (window as unknown as { __solisLenis?: Lenis }).__solisLenis;
    if (lenis) {
      lenis.scrollTo(el as HTMLElement, { offset: -64, duration: 1.2 });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <footer className="w-full bg-[#161513] text-[#F4F2EC]">
      <div className="mx-auto max-w-[1440px] px-6 py-20 md:px-10 md:py-24">
        <div className="grid grid-cols-1 gap-12 border-b border-[#F4F2EC]/15 pb-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#B83227]">
              Small-Batch Botanicals
            </p>
            <h2 className="mt-3 font-serif text-4xl font-normal tracking-[0.14em] text-[#FAF9F6]">
              SOLIS
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#F4F2EC]/65">
              Hand-pressed botanical elixirs macerated in stoneware and bottled
              in UV-protective amber glass for slow evening rituals.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#F4F2EC]/45">
                Atelier
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-[#F4F2EC]/80">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo("#editions")}
                    className="cursor-pointer transition-colors hover:text-[#FAF9F6]"
                  >
                    Seasonal Editions
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo("#craft")}
                    className="cursor-pointer transition-colors hover:text-[#FAF9F6]"
                  >
                    The Craft
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo("#collection")}
                    className="cursor-pointer transition-colors hover:text-[#FAF9F6]"
                  >
                    Tasting Box
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#F4F2EC]/45">
                Cellar
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-[#F4F2EC]/80">
                <li>Batch 042 — Active</li>
                <li>Cold Macerated</li>
                <li>330ml Amber Glass</li>
              </ul>
            </div>

            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#F4F2EC]/45">
                Contact
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-[#F4F2EC]/80">
                <li>atelier@solisbotanicals.com</li>
                <li>Provence & Kyoto</li>
                <li>By Appointment</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Colophon */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 text-[11px] uppercase tracking-[0.16em] text-[#F4F2EC]/45 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} SOLIS — Small-Batch Botanicals</p>
          <p>Bottled in Small Runs · Zero Artificial Preservatives</p>
        </div>
      </div>
    </footer>
  );
}
