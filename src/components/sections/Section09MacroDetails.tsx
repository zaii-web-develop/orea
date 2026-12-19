"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MACRO_CHAPTERS } from "@/data/products/oreaCollection";
import { useExperience } from "@/context/ExperienceContext";

gsap.registerPlugin(ScrollTrigger);

export function Section09MacroDetails() {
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
          setActiveChapter("macro");
          stateRef.current.activeChapter = "macro";
          stateRef.current.showPersistentBottle = false;
        },
        onEnterBack: () => {
          setActiveChapter("macro");
          stateRef.current.activeChapter = "macro";
          stateRef.current.showPersistentBottle = false;
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [setActiveChapter, stateRef]);

  return (
    <section
      id="detail"
      ref={sectionRef}
      className="relative w-full bg-[#FFFDF9] px-6 py-28 text-[#211814] md:px-12"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="max-w-2xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#211814]/50">
            08 / 12 · The Beauty of Detail
          </p>
          <h2 className="font-editorial mt-4 text-5xl font-light leading-[1.0] md:text-7xl">
            Crafted to withstand
            <br />
            <span className="italic">the closest inspection.</span>
          </h2>
        </div>

        <div className="mt-20 space-y-24">
          {MACRO_CHAPTERS.map((chapter, idx) => {
            const reversed = idx % 2 === 1;
            return (
              <article
                key={chapter.id}
                className="grid grid-cols-1 items-center gap-10 border-t border-[#211814]/12 pt-14 md:grid-cols-12 md:gap-14"
              >
                <div
                  className={`md:col-span-7 ${
                    reversed ? "md:order-2" : "md:order-1"
                  }`}
                >
                  <div className="overflow-hidden bg-[#E8E1D6]">
                    <img
                      src={chapter.image}
                      alt={`ORÉA ${chapter.title} macro photography`}
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                    />
                  </div>
                </div>

                <div
                  className={`md:col-span-5 ${
                    reversed ? "md:order-1" : "md:order-2"
                  }`}
                >
                  <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#211814]/50">
                    {chapter.index} · {chapter.title}
                  </p>
                  <h3 className="font-editorial mt-4 text-4xl font-light leading-[1.08] md:text-5xl">
                    {chapter.headline}
                  </h3>
                  <p className="mt-5 max-w-md text-sm leading-relaxed text-[#211814]/70">
                    {chapter.caption}
                  </p>
                  <p className="mt-8 inline-block border-t border-[#211814]/20 pt-3 text-[11px] uppercase tracking-[0.22em] text-[#211814]/55">
                    {chapter.metric}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
