"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import type Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

export function BrandRevealSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const wordmarkRef = useRef<HTMLDivElement | null>(null);

  const scrollToAnatomy = () => {
    const el = document.querySelector("#sec-anatomy") as HTMLElement | null;
    if (!el) return;
    const lenis = (window as unknown as { __solisLenis?: Lenis }).__solisLenis;
    if (lenis) {
      lenis.scrollTo(el, { offset: 0, duration: 1.3 });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      if (wordmarkRef.current) {
        gsap.fromTo(
          wordmarkRef.current,
          { yPercent: 12, opacity: 0.75 },
          {
            yPercent: -10,
            opacity: 1,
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
      id="sec-pour-begins"
      ref={sectionRef}
      className="relative flex min-h-[110vh] w-full flex-col justify-between overflow-hidden border-t border-[#201915]/10 bg-[#F3E9DC] px-[5vw] py-20 antialiased md:py-24"
    >
      {/* Top Index */}
      <div className="relative z-30 mx-auto flex w-full max-w-[1440px] items-center justify-between">
        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-[#741D29] tabular-nums">
          02 / 10 · The Art of Nectar
        </span>
        <span className="hidden text-[10px] uppercase tracking-[0.22em] text-[#201915]/60 sm:inline">
          330 ML · Architectural Crystal
        </span>
      </div>

      {/* Oversized Editorial Serif Typography BEHIND the central persistent 3D Bottle (z-20) */}
      <div
        ref={wordmarkRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 flex select-none items-center justify-center"
      >
        <span className="font-serif text-[clamp(6.5rem,22vw,21rem)] font-light leading-[0.82] tracking-[0.04em] text-[#201915]/14">
          ORÉA
        </span>
      </div>

      {/* Asymmetric Editorial Split Flanking the Floating 3D Bottle */}
      <div className="relative z-30 mx-auto my-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-12 py-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="font-serif text-[clamp(3rem,6.2vw,6.25rem)] font-light leading-[0.94] tracking-[-0.015em] text-[#201915]">
            The Pour
            <span className="block italic">Begins.</span>
          </h2>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-[#201915]/70 md:text-[15px]">
            Sculpted with a 24mm solid crystal base and filled with cold-pressed
            Sicilian blood orange, Kashmiri saffron, and unfiltered wild blossom
            honey—never pasteurized, never rushed.
          </p>
          <button
            type="button"
            onClick={scrollToAnatomy}
            className="group mt-7 inline-flex cursor-pointer items-center gap-2.5 border-b border-[#201915]/40 pb-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#201915] transition-colors hover:border-[#741D29] hover:text-[#741D29]"
          >
            <span>Inspect Bottle Anatomy</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </div>

        {/* Center open column for persistent 3D Bottle (18° showcase rotation) */}
        <div className="hidden h-[440px] lg:col-span-4 lg:block" />

        {/* Right: Restrained Craft Specifications */}
        <div className="lg:col-span-4">
          <div className="divide-y divide-[#201915]/12 border-y border-[#201915]/12">
            {[
              { num: "01", label: "Cold-Pressed at 12°C", note: "Preserves volatile citrus oils without heat bitterness." },
              { num: "02", label: "Zero-Proof Aperitif", note: "Structured botanical depth with 0.0% ABV." },
              { num: "03", label: "Small Batch 042", note: "Numbered runs of 600 reusable crystal flacons." },
            ].map((item) => (
              <div key={item.num} className="py-5">
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-[#B97150] tabular-nums">
                    {item.num}
                  </span>
                  <h3 className="font-serif text-xl font-light text-[#201915]">
                    {item.label}
                  </h3>
                </div>
                <p className="mt-1.5 pl-8 text-xs leading-relaxed text-[#201915]/65">
                  {item.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="relative z-30 mx-auto flex w-full max-w-[1440px] items-center justify-between text-[10px] uppercase tracking-[0.2em] text-[#201915]/60">
        <span>Serve Chilled Over Clear Ice</span>
        <span className="font-mono text-[#201915] tabular-nums">02 / 10</span>
      </div>
    </section>
  );
}
