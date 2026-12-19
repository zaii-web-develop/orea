"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useExperience } from "@/context/ExperienceContext";

gsap.registerPlugin(ScrollTrigger);

export function Section07Velocity() {
  const sectionRef = useRef<HTMLElement>(null);
  const [energy, setEnergy] = useState(0);
  const { activeFlavor, setActiveChapter, stateRef, reducedMotion } =
    useExperience();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        scrub: 0.4,
        onEnter: () => setActiveChapter("velocity"),
        onEnterBack: () => setActiveChapter("velocity"),
        onUpdate: (self) => {
          const p = self.progress;
          // Bell-curve kinetic peak at middle of transition, snapping to 0 (sharp!) at edges
          const peak = reducedMotion ? 0 : Math.sin(p * Math.PI);
          setEnergy(peak);
          stateRef.current.activeChapter = "velocity";
          stateRef.current.velocityProgress = p;
          stateRef.current.showPersistentBottle = true;
          stateRef.current.targetPos = [0, -1.35, -peak * 0.8];
          stateRef.current.targetRot = [0.08 * peak, p * Math.PI * 2.2, 0];
          stateRef.current.targetScale = 1.0 + peak * 0.16;
          stateRef.current.capLift = 0;
          stateRef.current.anatomyExplode = 0;
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [setActiveChapter, stateRef, reducedMotion]);

  return (
    <section
      id="velocity"
      ref={sectionRef}
      className="relative flex min-h-[82vh] w-full items-center justify-center overflow-hidden bg-[#141110] px-6 py-24 text-[#F8F5EF] md:px-12"
    >
      {/* Directional kinetic light streaks — gracefully static when reduced-motion */}
      <div
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
        aria-hidden="true"
      >
        {[18, 32, 48, 66, 82].map((top, i) => (
          <div
            key={top}
            className="absolute left-0 right-0 h-px"
            style={{
              top: `${top}%`,
              background: `linear-gradient(90deg, transparent 0%, ${activeFlavor.accent} 50%, transparent 100%)`,
              opacity: 0.12 + energy * 0.48,
              transform: `scaleX(${0.4 + energy * 0.9}) translateX(${
                (i % 2 === 0 ? 1 : -1) * energy * 60
              }px)`,
            }}
          />
        ))}
      </div>

      <div className="relative z-30 mx-auto max-w-4xl text-center">
        <p className="text-[11px] uppercase tracking-[0.34em] text-[#F8F5EF]/50">
          06 / 12 · Kinetic Transition
        </p>
        <h2
          className="font-editorial mt-5 text-5xl font-light tracking-tight md:text-8xl"
          style={{
            letterSpacing: `${-0.02 + energy * 0.08}em`,
            transition: "letter-spacing 120ms linear",
          }}
        >
          Suspended in <span className="italic">Motion.</span>
        </h2>
        <p className="mx-auto mt-5 max-w-md text-xs uppercase tracking-[0.26em] text-[#F8F5EF]/55">
          Entering the studio pour sequence
        </p>
      </div>
    </section>
  );
}
