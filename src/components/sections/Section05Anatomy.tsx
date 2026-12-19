"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BOTTLE_ANATOMY_CALLOUTS } from "@/data/products/oreaCollection";
import { useExperience } from "@/context/ExperienceContext";

gsap.registerPlugin(ScrollTrigger);

export function Section05Anatomy() {
  const sectionRef = useRef<HTMLElement>(null);
  const [revealCount, setRevealCount] = useState(0);
  const [progressPct, setProgressPct] = useState(0);
  const { activeFlavor, setActiveChapter, stateRef } = useExperience();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "+=260%",
        pin: true,
        scrub: 0.75,
        anticipatePin: 1,
        onEnter: () => setActiveChapter("anatomy"),
        onEnterBack: () => setActiveChapter("anatomy"),
        onUpdate: (self) => {
          const p = self.progress;
          setProgressPct(Math.round(p * 100));

          // Explode cleanly 0 -> 1 between 0.05..0.75, hold 0.75..0.85, reassemble cleanly 0.85..1.0
          let explode = 0;
          if (p < 0.75) {
            explode = Math.min(1, Math.max(0, (p - 0.04) / 0.58));
          } else if (p < 0.86) {
            explode = 1;
          } else {
            explode = Math.max(0, 1 - (p - 0.86) / 0.14);
          }

          const count =
            p < 0.12
              ? 0
              : p < 0.28
              ? 1
              : p < 0.44
              ? 2
              : p < 0.60
              ? 3
              : p < 0.74
              ? 4
              : p < 0.90
              ? 5
              : 0;
          setRevealCount(count);

          stateRef.current.activeChapter = "anatomy";
          stateRef.current.anatomyProgress = p;
          stateRef.current.anatomyExplode = explode;
          stateRef.current.showPersistentBottle = true;
          stateRef.current.targetPos = [0, -1.46 - explode * 0.18, 0];
          stateRef.current.targetRot = [0.04, p * 0.55 - 0.25, 0];
          stateRef.current.targetScale = 0.80;
          stateRef.current.capLift = 0;
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [setActiveChapter, stateRef]);

  return (
    <section
      id="anatomy"
      ref={sectionRef}
      className="relative flex h-screen w-full flex-col justify-between overflow-hidden bg-[#101010] px-6 py-24 text-[#F8F5EF] md:px-12"
    >
      {/* Subtle studio rim glow behind exploded bottle */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${activeFlavor.accent}1C 0%, rgba(16,16,16,0) 58%)`,
        }}
      />

      {/* Top Header */}
      <div className="relative z-30 mx-auto flex w-full max-w-[1440px] items-start justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#F8F5EF]/50">
            04 / 12 · Product Anatomy
          </p>
          <h2 className="font-editorial mt-2 text-4xl font-light md:text-6xl">
            Made in <span className="italic">detail.</span>
          </h2>
        </div>

        <div className="hidden text-right md:block">
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#F8F5EF]/45">
            Assembly Separation
          </p>
          <p className="font-editorial mt-1 text-2xl text-[#E8D7BC]">
            {progressPct}%
          </p>
        </div>
      </div>

      {/* Architectural Technical Callouts (Left & Right of Centered Persistent Bottle) */}
      <div className="pointer-events-none relative z-30 mx-auto my-auto grid w-full max-w-[1440px] grid-cols-1 gap-4 md:grid-cols-12">
        <div className="flex flex-col justify-center gap-8 md:col-span-4">
          {BOTTLE_ANATOMY_CALLOUTS.filter((c) => c.side === "left").map(
            (callout) => {
              const idx = BOTTLE_ANATOMY_CALLOUTS.findIndex(
                (x) => x.id === callout.id
              );
              const active = idx < revealCount;
              return (
                <div
                  key={callout.id}
                  className={`transition-all duration-500 ${
                    active
                      ? "translate-y-0 opacity-100"
                      : "translate-y-4 opacity-0"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-medium tracking-[0.24em] text-[#E89A32]">
                      {callout.code}
                    </span>
                    <span className="h-px flex-1 bg-[#F8F5EF]/25" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#E89A32]" />
                  </div>
                  <h3 className="font-editorial mt-2.5 text-2xl font-normal">
                    {callout.title}
                  </h3>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-[#F8F5EF]/50">
                    {callout.material}
                  </p>
                  <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#F8F5EF]/70">
                    {callout.detail}
                  </p>
                </div>
              );
            }
          )}
        </div>

        <div className="hidden md:col-span-4 md:block" />

        <div className="flex flex-col justify-center gap-6 md:col-span-4">
          {BOTTLE_ANATOMY_CALLOUTS.filter((c) => c.side === "right").map(
            (callout) => {
              const idx = BOTTLE_ANATOMY_CALLOUTS.findIndex(
                (x) => x.id === callout.id
              );
              const active = idx < revealCount;
              return (
                <div
                  key={callout.id}
                  className={`text-left transition-all duration-500 md:text-right ${
                    active
                      ? "translate-y-0 opacity-100"
                      : "translate-y-4 opacity-0"
                  }`}
                >
                  <div className="flex items-center gap-3 md:flex-row-reverse">
                    <span className="text-[10px] font-medium tracking-[0.24em] text-[#E89A32]">
                      {callout.code}
                    </span>
                    <span className="h-px flex-1 bg-[#F8F5EF]/25" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#E89A32]" />
                  </div>
                  <h3 className="font-editorial mt-2.5 text-2xl font-normal">
                    {callout.title}
                  </h3>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-[#F8F5EF]/50">
                    {callout.material}
                  </p>
                  <p className="mt-2 ml-auto max-w-xs text-xs leading-relaxed text-[#F8F5EF]/70">
                    {callout.detail}
                  </p>
                </div>
              );
            }
          )}
        </div>
      </div>

      {/* Bottom scrub progress hairline */}
      <div className="relative z-30 mx-auto w-full max-w-[1440px]">
        <div className="h-px w-full bg-[#F8F5EF]/15">
          <div
            className="h-full bg-[#E89A32] transition-all duration-150"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
    </section>
  );
}
