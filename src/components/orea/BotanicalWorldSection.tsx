"use client";

import React, { useState } from "react";
import { EXPLODED_INGREDIENTS } from "@/data/orea";

export function BotanicalWorldSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const selected = EXPLODED_INGREDIENTS[activeIdx] ?? EXPLODED_INGREDIENTS[0];

  return (
    <section
      id="sec-botanical"
      className="relative flex min-h-[92vh] w-full flex-col justify-between overflow-hidden border-t border-[#201915]/10 bg-[#FAF4EE] px-[5vw] py-24 antialiased md:py-28"
    >
      {/* Top Metadata */}
      <div className="relative z-30 mx-auto flex w-full max-w-[1440px] flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.26em] text-[#656746] tabular-nums">
            04 / 10 · Botanical World
          </p>
          <h2 className="mt-3 font-serif text-[clamp(3rem,6.2vw,6rem)] font-light leading-[0.94] tracking-[-0.015em] text-[#201915]">
            Nature,
            <span className="block italic">in detail.</span>
          </h2>
        </div>
        <p className="max-w-sm text-xs leading-relaxed text-[#201915]/65 sm:text-sm">
          Four whole-botanical infusions macerated cold at 12°C—never boiled,
          never concentrated, preserving the living aromatics of the harvest.
        </p>
      </div>

      {/* Asymmetric Spatial Ingredient Exploration (Unobstructed center for persistent 3D Bottle) */}
      <div className="relative z-30 mx-auto my-14 grid w-full max-w-[1440px] grid-cols-1 items-center gap-10 lg:grid-cols-12">
        {/* Left: Interactive Orbital Botanical Selectors */}
        <div className="flex flex-col gap-3 lg:col-span-4">
          {EXPLODED_INGREDIENTS.map((ing, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={ing.num}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`group flex cursor-pointer items-center justify-between border-b py-4 text-left transition-all duration-300 ${
                  active
                    ? "border-[#741D29] pl-2 text-[#201915]"
                    : "border-[#201915]/12 text-[#201915]/55 hover:text-[#201915]"
                }`}
              >
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-[#B97150] tabular-nums">
                    {ing.num}
                  </span>
                  <span className="font-serif text-2xl font-light">
                    {ing.name}
                  </span>
                </div>
                <span className="text-[10px] uppercase tracking-[0.18em] text-[#656746]">
                  {ing.origin}
                </span>
              </button>
            );
          })}
        </div>

        {/* Center Spacer for Persistent 3D Bottle */}
        <div className="hidden h-[420px] lg:col-span-4 lg:block" />

        {/* Right: Focused Verified Botanical Note */}
        <div className="lg:col-span-4">
          <div className="border-t border-[#201915]/15 pt-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#741D29] tabular-nums">
              {selected.num} · {selected.origin}
            </p>
            <h3 className="mt-3 font-serif text-3xl font-light text-[#201915] md:text-4xl">
              {selected.name}
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-[#201915]/70">
              {selected.detail}
            </p>
            <div className="mt-6 flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-[#656746]">
              <span className="h-2 w-2 rounded-full bg-[#D98929]" />
              <span>Cold-Macerated Whole Botanical</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="relative z-30 mx-auto flex w-full max-w-[1440px] items-center justify-between border-t border-[#201915]/10 pt-5 text-[10px] uppercase tracking-[0.2em] text-[#201915]/60">
        <span>Zero Artificial Extracts · Zero Refined Cane Sugar</span>
        <span className="font-mono text-[#201915] tabular-nums">04 / 10</span>
      </div>
    </section>
  );
}
