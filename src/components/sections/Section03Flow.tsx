"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useExperience } from "@/context/ExperienceContext";

gsap.registerPlugin(ScrollTrigger);

export function Section03Flow() {
  const sectionRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const { activeFlavor, setActiveChapter, stateRef } = useExperience();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const path = pathRef.current;
      const len = path ? path.getTotalLength() : 1600;
      if (path) {
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      }

      ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        scrub: 0.7,
        onEnter: () => setActiveChapter("flow"),
        onEnterBack: () => setActiveChapter("flow"),
        onUpdate: (self) => {
          const p = self.progress;
          stateRef.current.activeChapter = "flow";
          stateRef.current.flowProgress = p;
          stateRef.current.showPersistentBottle = true;
          stateRef.current.targetPos = [
            0.55 - p * 1.1,
            -1.34 + Math.sin(p * Math.PI) * 0.14,
            0.1,
          ];
          stateRef.current.targetRot = [
            0.04,
            0.4 + p * Math.PI * 0.75,
            Math.sin(p * Math.PI) * 0.08,
          ];
          stateRef.current.targetScale = 1.02;
          stateRef.current.capLift = 0;
          stateRef.current.anatomyExplode = 0;

          if (path) {
            path.style.strokeDashoffset = String(len * (1 - p));
          }
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [setActiveChapter, stateRef]);

  return (
    <section
      id="flow"
      ref={sectionRef}
      className="relative flex min-h-screen w-full items-center overflow-hidden bg-[#FFFDF9] px-6 py-28 text-[#211814] md:px-12"
    >
      {/* Sculptural continuous nectar ribbon */}
      <svg
        viewBox="0 0 1440 760"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full opacity-55"
        aria-hidden="true"
      >
        <path
          ref={pathRef}
          d="M-60 580 C 260 540, 380 180, 720 340 C 1040 490, 1180 140, 1520 220"
          stroke={activeFlavor.accent}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M-60 610 C 260 570, 380 210, 720 370 C 1040 520, 1180 170, 1520 250"
          stroke={activeFlavor.accent}
          strokeOpacity="0.18"
          strokeWidth="1"
        />
      </svg>

      <div className="relative z-30 mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#211814]/50">
            02 / 12 · The Flow
          </p>
          <h2 className="font-editorial mt-5 text-5xl font-light leading-[1.04] md:text-7xl">
            From the fruit.
            <br />
            <span className="italic">Through the light.</span>
            <br />
            Into the glass.
          </h2>
        </div>

        <div className="md:col-span-4 md:col-start-9">
          <div className="border-t border-[#211814]/15 pt-6">
            <p className="text-xs uppercase tracking-[0.22em] text-[#211814]/50">
              Current Expression · {activeFlavor.index}
            </p>
            <h3 className="font-editorial mt-2 text-3xl font-normal">
              {activeFlavor.name}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#211814]/70">
              {activeFlavor.tagline} {activeFlavor.environment}
            </p>
            <div className="mt-6 flex items-center gap-3 text-[11px] uppercase tracking-[0.2em] text-[#211814]/55">
              <span>{activeFlavor.volume}</span>
              <span>·</span>
              <span>{activeFlavor.cap.label}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
