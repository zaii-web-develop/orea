"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ArrowUpRight } from "lucide-react";
import type Lenis from "lenis";

export function OreaIconicHero() {
  const sectionRef = useRef<HTMLElement | null>(null);

  const scrollToRitual = () => {
    const el = document.querySelector("#sec-ritual") as HTMLElement | null;
    if (!el) return;
    const lenis = (window as unknown as { __solisLenis?: Lenis }).__solisLenis;
    if (lenis) {
      lenis.scrollTo(el, { offset: 0, duration: 1.35 });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || window.scrollY > 40) return;

    const ctx = gsap.context(() => {
      const wordmark = section.querySelector("[data-iconic-wordmark]");
      const copyLines = section.querySelectorAll("[data-iconic-copy]");
      const cue = section.querySelector("[data-iconic-cue]");

      if (wordmark) {
        gsap.fromTo(
          wordmark,
          { yPercent: 105, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 1.05, delay: 0.1, ease: "power3.out" }
        );
      }
      gsap.fromTo(
        copyLines,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.85, stagger: 0.08, delay: 0.45, ease: "power3.out" }
      );
      if (cue) {
        gsap.fromTo(
          cue,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.6, delay: 0.75, ease: "power2.out" }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="sec-hero"
      ref={sectionRef}
      style={{
        background:
          "radial-gradient(ellipse 75% 70% at 62% 52%, #FAF0E6 0%, #F4E2D6 56%, #EBDBCE 100%)",
      }}
      className="relative flex h-[100svh] min-h-[680px] w-full flex-col justify-between overflow-hidden px-[5vw] pt-24 pb-8 antialiased md:pb-10"
    >
      {/* Top Editorial Whisper */}
      <div className="relative z-30 mx-auto flex w-full max-w-[1440px] items-center justify-between">
        <span className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#842C35]">
          Citrus Nectar · Small Batch 042
        </span>
        <span className="hidden text-[10px] font-medium uppercase tracking-[0.22em] text-[#251A16]/65 sm:inline-block">
          Zero-Proof · Cold-Pressed at 12°C
        </span>
      </div>

      {/* Giant Editorial Serif Wordmark spanning ~90% viewport width BEHIND persistent 3D Bottle (z-20) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 flex select-none items-center justify-center px-[3vw]"
      >
        <div className="overflow-hidden pt-4 pb-2">
          <h1
            data-iconic-wordmark
            className="text-center font-serif text-[clamp(5.25rem,23.5vw,23rem)] font-light leading-[0.84] tracking-[0.03em] text-[#251A16]"
          >
            ORÉA
          </h1>
        </div>
      </div>

      {/* Lower-Left Editorial Supporting Block (Clear of right-of-center 3D bottle) */}
      <div className="relative z-30 mx-auto flex w-full max-w-[1440px] flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
        <div className="max-w-[300px]">
          <p
            data-iconic-copy
            className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#842C35]"
          >
            Taste. Considered.
          </p>
          <p
            data-iconic-copy
            className="mt-2.5 text-sm leading-relaxed text-[#251A16]/75"
          >
            Cold-pressed Sicilian blood orange, Kashmiri saffron, and wild
            blossom honey bottled in architectural crystal.
          </p>
          <div data-iconic-copy className="mt-5">
            <button
              type="button"
              onClick={scrollToRitual}
              className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-[#251A16] px-7 py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-[#FAF4EE] transition-colors duration-300 hover:bg-[#842C35]"
            >
              <span>Discover ORÉA</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-[3px] group-hover:-translate-y-[3px]" />
            </button>
          </div>
        </div>

        {/* Miniature Scroll Cue */}
        <div data-iconic-cue className="flex items-center gap-3.5 self-end">
          <span className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#251A16]/70">
            Scroll to Begin ↓
          </span>
          <span className="h-[1px] w-10 bg-[#B97856]" />
          <span className="font-mono text-[10px] tracking-[0.2em] text-[#251A16] tabular-nums">
            01 / 10
          </span>
        </div>
      </div>
    </section>
  );
}
