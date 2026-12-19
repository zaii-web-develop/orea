"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useExperience } from "@/context/ExperienceContext";

gsap.registerPlugin(ScrollTrigger);

export function Section06BotanicalOrbit() {
  const sectionRef = useRef<HTMLElement>(null);
  const { activeFlavor, setActiveChapter, stateRef } = useExperience();
  const [selectedIdx, setSelectedIdx] = useState(0);

  useEffect(() => {
    setSelectedIdx(0);
  }, [activeFlavor.id]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 65%",
        end: "bottom 35%",
        scrub: 0.7,
        onEnter: () => setActiveChapter("orbit"),
        onEnterBack: () => setActiveChapter("orbit"),
        onUpdate: (self) => {
          const p = self.progress;
          stateRef.current.activeChapter = "orbit";
          stateRef.current.orbitProgress = p;
          stateRef.current.showPersistentBottle = true;
          stateRef.current.targetPos = [0, -1.35, 0];
          stateRef.current.targetRot = [0.03, p * Math.PI * 1.1, 0];
          stateRef.current.targetScale = 0.98;
          stateRef.current.capLift = 0.08 * Math.sin(p * Math.PI);
          stateRef.current.anatomyExplode = 0;
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [setActiveChapter, stateRef]);

  const currentNote =
    activeFlavor.ingredients[selectedIdx] ?? activeFlavor.ingredients[0];

  return (
    <section
      id="orbit"
      ref={sectionRef}
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden px-6 py-28 transition-colors duration-700 md:px-12"
      style={{
        backgroundColor: activeFlavor.surfaceTint,
        color: activeFlavor.inkColor,
      }}
    >
      {/* Orbital hairline rings behind the persistent 3D bottle */}
      <div
        className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
        aria-hidden="true"
      >
        <div className="h-[440px] w-[440px] rounded-full border border-current/12 md:h-[600px] md:w-[600px]" />
        <div className="absolute h-[300px] w-[300px] rounded-full border border-dashed border-current/15 md:h-[420px] md:w-[420px]" />
      </div>

      <div className="relative z-30 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.26em] opacity-55">
              05 / 12 · Botanical Orbit
            </p>
            <h2 className="font-editorial mt-3 text-5xl font-light leading-[1.02] md:text-7xl">
              {activeFlavor.name}
              <br />
              <span className="italic">Botanicals.</span>
            </h2>
          </div>

          <p className="max-w-xs text-xs leading-relaxed opacity-70">
            Select an orbiting botanical note to inspect its origin and sensory
            role within {activeFlavor.name}.
          </p>
        </div>

        {/* Interactive Orbital Ingredient Nodes */}
        <div className="my-12 grid grid-cols-1 items-center gap-8 md:grid-cols-12">
          <div className="flex flex-col gap-3 md:col-span-4">
            {activeFlavor.ingredients.map((note, idx) => {
              const isSelected = idx === selectedIdx;
              return (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`flex items-center justify-between border px-5 py-4 text-left transition-all ${
                    isSelected
                      ? "border-current bg-current/[0.06]"
                      : "border-current/15 hover:border-current/45"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className="h-3.5 w-3.5 rounded-full"
                      style={{ backgroundColor: note.color }}
                    />
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.22em] opacity-55">
                        0{idx + 1} · {note.role}
                      </p>
                      <p className="font-editorial text-2xl">{note.name}</p>
                    </div>
                  </div>
                  <span className="text-[10px] uppercase tracking-[0.2em] opacity-55">
                    {note.origin}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="hidden md:col-span-4 md:block" />

          {/* Active Ingredient Sensory Card */}
          <div className="md:col-span-4">
            <div className="border-t border-current/20 pt-6">
              <div className="flex items-center gap-3">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: currentNote.color }}
                />
                <span className="text-[11px] uppercase tracking-[0.24em] opacity-60">
                  {currentNote.origin} · {currentNote.role}
                </span>
              </div>
              <h3 className="font-editorial mt-3 text-4xl font-light">
                {currentNote.name}
              </h3>
              <p className="mt-3 text-sm leading-relaxed opacity-75">
                {currentNote.description}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3 border-t border-current/12 pt-5 text-xs">
                <div>
                  <span className="uppercase tracking-[0.2em] opacity-50">
                    Aroma:{" "}
                  </span>
                  <span className="opacity-80">
                    {activeFlavor.tastingProfile.aroma}
                  </span>
                </div>
                <div>
                  <span className="uppercase tracking-[0.2em] opacity-50">
                    Finish:{" "}
                  </span>
                  <span className="opacity-80">
                    {activeFlavor.tastingProfile.finish}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
