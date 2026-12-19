"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function OreaMarqueeSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const row1Ref = useRef<HTMLDivElement | null>(null);
  const row2Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      if (row1Ref.current) {
        gsap.fromTo(
          row1Ref.current,
          { xPercent: -6 },
          {
            xPercent: 8,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          }
        );
      }
      if (row2Ref.current) {
        gsap.fromTo(
          row2Ref.current,
          { xPercent: 8 },
          {
            xPercent: -6,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="sec-marquee"
      ref={sectionRef}
      className="relative flex min-h-[86vh] w-full flex-col justify-between overflow-hidden border-t border-[#251A16]/8 bg-[#FAF4EE] py-16 antialiased md:py-20"
    >
      {/* Top index */}
      <div className="relative z-30 mx-auto flex w-full max-w-[1440px] items-center justify-between px-[5vw]">
        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-[#842C35] tabular-nums">
          05 / 10 · Kinetic Craft
        </span>
        <span className="text-[10px] uppercase tracking-[0.2em] text-[#89796E]">
          Unfiltered · Small-Batch
        </span>
      </div>

      {/* Scroll-Driven Opposite-Direction Muted Terracotta Editorial Typography BEHIND 3D Bottle */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-10 my-auto flex w-full select-none flex-col gap-4 overflow-hidden py-10"
      >
        <div ref={row1Ref} className="whitespace-nowrap will-change-transform">
          <span className="font-serif text-[12vw] font-light uppercase leading-[0.9] tracking-[0.02em] text-[#AF7967] md:text-[9vw]">
            THE ART OF CITRUS. · TASTE. CONSIDERED. · THE ART OF CITRUS. ·{" "}
          </span>
        </div>

        <div ref={row2Ref} className="whitespace-nowrap will-change-transform">
          <span className="font-serif text-[11vw] font-light italic leading-[0.9] tracking-[0.02em] text-[#251A16]/18 md:text-[8vw]">
            COLD PRESSED AT 12°C · ORÉA BOTANICAL ELIXIRS · ZERO PROOF ·{" "}
          </span>
        </div>
      </div>

      {/* Bottom caption */}
      <div className="relative z-30 mx-auto flex w-full max-w-[1440px] items-center justify-between px-[5vw]">
        <p className="max-w-md text-xs leading-relaxed text-[#89796E]">
          Every flacon is weighted with a 24mm solid crystal base and sealed in
          satin-brushed rose copper to preserve fragile citrus oils.
        </p>
        <span className="hidden font-mono text-[11px] font-medium tracking-[0.22em] text-[#251A16] tabular-nums sm:inline">
          05 / 10
        </span>
      </div>
    </section>
  );
}
