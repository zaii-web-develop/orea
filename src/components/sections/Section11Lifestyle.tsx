"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LIFESTYLE_SCENES } from "@/data/products/oreaCollection";
import { useExperience } from "@/context/ExperienceContext";

gsap.registerPlugin(ScrollTrigger);

export function Section11Lifestyle() {
  const sectionRef = useRef<HTMLElement>(null);
  const { setActiveChapter, stateRef } = useExperience();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 65%",
        end: "bottom 35%",
        onEnter: () => {
          setActiveChapter("lifestyle");
          stateRef.current.activeChapter = "lifestyle";
          stateRef.current.showPersistentBottle = false;
        },
        onEnterBack: () => {
          setActiveChapter("lifestyle");
          stateRef.current.activeChapter = "lifestyle";
          stateRef.current.showPersistentBottle = false;
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [setActiveChapter, stateRef]);

  return (
    <section
      id="lifestyle"
      ref={sectionRef}
      className="relative w-full bg-[#E8E1D6]/45 px-6 py-28 text-[#211814] md:px-12"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="max-w-2xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#211814]/50">
            10 / 12 · Lifestyle Campaign
          </p>
          <h2 className="font-editorial mt-4 text-5xl font-light leading-[1.02] md:text-7xl">
            From first sun
            <br />
            <span className="italic">to velvet nocturne.</span>
          </h2>
        </div>

        {/* Asymmetric editorial grid with sculptural arch / pill / wide masks */}
        <div className="mt-16 grid grid-cols-1 gap-10 md:grid-cols-12">
          {LIFESTYLE_SCENES.map((scene, idx) => {
            const colSpan =
              idx === 0
                ? "md:col-span-7"
                : idx === 1
                ? "md:col-span-5 md:mt-20"
                : idx === 2
                ? "md:col-span-5"
                : "md:col-span-7 md:mt-14";

            const maskClass =
              scene.maskShape === "arch"
                ? "rounded-t-[260px]"
                : scene.maskShape === "pill"
                ? "rounded-[140px]"
                : "";

            return (
              <figure key={scene.id} className={`${colSpan} flex flex-col`}>
                <div className={`overflow-hidden bg-[#211814]/10 ${maskClass}`}>
                  <img
                    src={scene.image}
                    alt={`${scene.title} — ORÉA campaign`}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                  />
                </div>
                <figcaption className="mt-5 flex flex-col gap-1.5">
                  <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#211814]/50">
                    {scene.code}
                  </p>
                  <h3 className="font-editorial text-3xl font-light">
                    {scene.title}
                  </h3>
                  <p className="max-w-md text-xs leading-relaxed text-[#211814]/70">
                    {scene.caption}
                  </p>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
