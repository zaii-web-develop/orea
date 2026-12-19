"use client";

import React from "react";
import { ArrowRight } from "lucide-react";
import type Lenis from "lenis";

const RITUAL_ANNOTATIONS = [
  {
    num: "01",
    title: "Crystal vessel.",
    detail:
      "Heavy 24mm sculpted crystal base engineered for luminous refraction and tactile table presence.",
  },
  {
    num: "02",
    title: "Citrus nectar.",
    detail:
      "Cold-pressed Sicilian blood orange, saffron stigmas, and raw blossom honey macerated at 12°C.",
  },
  {
    num: "03",
    title: "Copper closure.",
    detail:
      "Precision-machined brushed rose-copper cap sealing volatile botanical oils with a crisp tactile twist.",
  },
];

export function OreaPourSection() {
  const scrollToGoldenPour = () => {
    const el = document.querySelector("#sec-golden-pour") as HTMLElement | null;
    if (!el) return;
    const lenis = (window as unknown as { __solisLenis?: Lenis }).__solisLenis;
    if (lenis) {
      lenis.scrollTo(el, { offset: 0, duration: 1.3 });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="sec-ritual"
      className="relative flex min-h-screen w-full items-center border-t border-[#251A16]/8 bg-[#FAF4EE] px-[5vw] py-24 antialiased"
    >
      <div className="relative z-30 mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-12 lg:grid-cols-12">
        {/* Left: Editorial Headline + Brief Craft Story */}
        <div className="lg:col-span-4">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-[#842C35] tabular-nums">
            02 / 10 · The Ritual
          </p>
          <h2 className="mt-4 font-serif text-[clamp(2.8rem,5vw,4.75rem)] font-light leading-[0.96] tracking-[-0.015em] text-[#251A16]">
            THE RITUAL
            <span className="block italic">BEGINS.</span>
          </h2>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-[#89796E]">
            Crafted for the quiet hour between dusk and dinner. As the
            rose-copper cap seats cleanly onto the crystal neck, every aromatic
            note of cold-pressed Mediterranean citrus is preserved intact.
          </p>
          <button
            type="button"
            onClick={scrollToGoldenPour}
            className="group mt-7 inline-flex cursor-pointer items-center gap-2 border-b border-[#251A16]/40 pb-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#251A16] transition-colors hover:border-[#842C35] hover:text-[#842C35]"
          >
            <span>Witness the Golden Pour</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </div>

        {/* Center Spacer reserved for the persistent 3D ORÉA Bottle */}
        <div className="hidden h-[460px] lg:col-span-4 lg:block" />

        {/* Right: 3 Minimal Product Annotations with Fine Dividers (Zero Cards) */}
        <div className="lg:col-span-4">
          <div className="divide-y divide-[#251A16]/12 border-y border-[#251A16]/12">
            {RITUAL_ANNOTATIONS.map((note) => (
              <div key={note.num} className="py-6">
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-[11px] font-medium tracking-[0.2em] text-[#B97856] tabular-nums">
                    {note.num}
                  </span>
                  <h3 className="font-serif text-2xl font-light text-[#251A16]">
                    {note.title}
                  </h3>
                </div>
                <p className="mt-2.5 pl-9 text-xs leading-relaxed text-[#89796E]">
                  {note.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
