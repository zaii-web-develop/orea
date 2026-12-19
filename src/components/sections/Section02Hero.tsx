"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown } from "lucide-react";
import { useExperience } from "@/context/ExperienceContext";
import { OREA_COLLECTION } from "@/data/products/oreaCollection";

gsap.registerPlugin(ScrollTrigger);

export function Section02Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const { activeFlavor, setActiveFlavorId, setActiveChapter, stateRef } =
    useExperience();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "+=140%",
        pin: true,
        scrub: 0.7,
        anticipatePin: 1,
        onEnter: () => setActiveChapter("hero"),
        onEnterBack: () => setActiveChapter("hero"),
        onUpdate: (self) => {
          const p = self.progress;
          stateRef.current.activeChapter = "hero";
          stateRef.current.heroProgress = p;
          stateRef.current.showPersistentBottle = true;
          // Bottle settles from gently elevated cap-open commercial hero into poised center-right
          stateRef.current.targetPos = [p * 0.42, -1.48 + p * 0.08, 0];
          stateRef.current.targetRot = [0.02, -0.22 + p * 0.65, -0.02 * (1 - p)];
          stateRef.current.targetScale = 0.92 - p * 0.04;
          stateRef.current.capLift = Math.max(0, 0.18 * (1 - p * 1.6));
          stateRef.current.anatomyExplode = 0;
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [setActiveChapter, stateRef]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative flex h-screen w-full flex-col justify-between overflow-hidden bg-[#F8F5EF] px-6 pb-10 pt-28 text-[#211814] md:px-12"
    >
      {/* Monumental editorial background wordmark behind persistent 3D bottle */}
      <div
        className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center select-none"
        aria-hidden="true"
      >
        <h1 className="font-editorial text-[24vw] leading-none tracking-[0.04em] text-[#211814]/[0.075]">
          ORÉA
        </h1>
      </div>

      {/* Subtle warm radial studio illumination */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: `radial-gradient(circle at 50% 48%, ${activeFlavor.accent}18 0%, rgba(248,245,239,0) 62%)`,
        }}
      />

      {/* Top-left / Bottom-left editorial copy */}
      <div className="relative z-30 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between">
        <div className="max-w-sm pt-6 md:pt-12">
          <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#211814]/55">
            01 / 12 · Botanical Collection
          </p>
          <h2 className="font-editorial mt-4 text-5xl font-light leading-[0.98] tracking-[-0.02em] md:text-7xl">
            A world within
            <br />
            <span className="italic">a drop.</span>
          </h2>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-[#211814]/70">
            Five luminous botanical expressions suspended inside an
            architectural crystal vessel. Sculpted for light, clarity, and
            quiet ritual.
          </p>
        </div>

        {/* Bottom bar: 5-flavor live switcher + scroll cue */}
        <div className="flex flex-col items-start justify-between gap-6 border-t border-[#211814]/12 pt-6 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-2.5">
            {OREA_COLLECTION.map((flavor) => {
              const isActive = flavor.id === activeFlavor.id;
              return (
                <button
                  key={flavor.id}
                  type="button"
                  onClick={() => setActiveFlavorId(flavor.id)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] uppercase tracking-[0.18em] transition-all ${
                    isActive
                      ? "border-[#211814] bg-[#211814] text-[#F8F5EF]"
                      : "border-[#211814]/15 bg-[#FFFDF9]/80 text-[#211814]/70 hover:border-[#211814]/45"
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: flavor.accent }}
                  />
                  <span>{flavor.name}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.24em] text-[#211814]/60">
            <span>Scroll to explore</span>
            <ArrowDown className="h-3.5 w-3.5" />
          </div>
        </div>
      </div>
    </section>
  );
}
