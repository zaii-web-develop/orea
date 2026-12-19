"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { OREA_COLLECTION } from "@/data/products/oreaCollection";
import { useExperience } from "@/context/ExperienceContext";
import { useCart } from "@/context/CartContext";

gsap.registerPlugin(ScrollTrigger);

export function Section04FlavorUniverse() {
  const sectionRef = useRef<HTMLElement>(null);
  const { activeFlavor, activeFlavorId, setActiveFlavorId, setActiveChapter, stateRef } =
    useExperience();
  const { addItem } = useCart();

  const activeIdx = OREA_COLLECTION.findIndex((f) => f.id === activeFlavorId);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 65%",
        end: "bottom 35%",
        onEnter: () => {
          setActiveChapter("universe");
          stateRef.current.activeChapter = "universe";
          stateRef.current.showPersistentBottle = false;
        },
        onEnterBack: () => {
          setActiveChapter("universe");
          stateRef.current.activeChapter = "universe";
          stateRef.current.showPersistentBottle = false;
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [setActiveChapter, stateRef]);

  const stepFlavor = (delta: number) => {
    const next =
      (activeIdx + delta + OREA_COLLECTION.length) % OREA_COLLECTION.length;
    setActiveFlavorId(OREA_COLLECTION[next].id);
  };

  return (
    <section
      id="universe"
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden px-6 py-28 transition-colors duration-700 md:px-12"
      style={{
        backgroundColor: activeFlavor.surfaceBg,
        color: activeFlavor.inkColor,
      }}
    >
      {/* Oversized curved-feel background title */}
      <div
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center select-none"
        aria-hidden="true"
      >
        <p className="font-editorial text-[18vw] leading-none opacity-[0.06]">
          {activeFlavor.name}
        </p>
      </div>

      <div className="relative z-10 mx-auto flex max-w-[1440px] flex-col">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.26em] opacity-55">
              03 / 12 · The Flavor Universe
            </p>
            <h2 className="font-editorial mt-3 text-5xl font-light leading-none md:text-7xl">
              Five Botanical Worlds.
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => stepFlavor(-1)}
              aria-label="Previous flavor"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-current/20 transition-colors hover:border-current"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[64px] text-center text-xs uppercase tracking-[0.24em] opacity-65">
              {activeFlavor.index} / 05
            </span>
            <button
              type="button"
              onClick={() => stepFlavor(1)}
              aria-label="Next flavor"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-current/20 transition-colors hover:border-current"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 5-Bottle Spatial Arc Arrangement */}
        <div className="relative mt-14 flex min-h-[460px] items-center justify-center py-6 md:min-h-[520px]">
          <div className="flex w-full items-center justify-center gap-3 md:gap-6">
            {OREA_COLLECTION.map((flavor, idx) => {
              let offset = idx - activeIdx;
              if (offset > 2) offset -= OREA_COLLECTION.length;
              if (offset < -2) offset += OREA_COLLECTION.length;

              const isCenter = offset === 0;
              const abs = Math.abs(offset);
              const yShift = abs * abs * 22;
              const rot = offset * 8;
              const scale = isCenter ? 1.08 : abs === 1 ? 0.86 : 0.72;
              const opacity = isCenter ? 1 : abs === 1 ? 0.78 : 0.45;

              return (
                <button
                  key={flavor.id}
                  type="button"
                  onClick={() => setActiveFlavorId(flavor.id)}
                  style={{
                    transform: `translateY(${yShift}px) rotate(${rot}deg) scale(${scale})`,
                    opacity,
                    zIndex: 10 - abs,
                  }}
                  className={`group relative flex flex-col items-center transition-all duration-700 ease-out focus:outline-none ${
                    abs === 2 ? "hidden md:flex" : "flex"
                  }`}
                >
                  <div
                    className="relative aspect-[4/5] w-36 overflow-hidden rounded-t-[999px] rounded-b-2xl border transition-all duration-500 sm:w-44 md:w-56"
                    style={{
                      borderColor: isCenter
                        ? `${flavor.accent}88`
                        : "rgba(128,128,128,0.18)",
                      backgroundColor: flavor.surfaceTint,
                    }}
                  >
                    <img
                      src={flavor.studioStill}
                      alt={`ORÉA ${flavor.name} sculptural bottle`}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <span className="mt-4 text-[10px] uppercase tracking-[0.24em] opacity-60">
                    {flavor.index}
                  </span>
                  <span className="font-editorial mt-0.5 text-xl md:text-2xl">
                    {flavor.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Flavor Editorial Strip */}
        <div className="mt-8 grid grid-cols-1 items-end gap-8 border-t border-current/15 pt-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="text-[11px] uppercase tracking-[0.24em] opacity-55">
              {activeFlavor.subtitle}
            </p>
            <h3 className="font-editorial mt-2 text-4xl font-light md:text-5xl">
              {activeFlavor.name}
            </h3>
            <p className="mt-3 max-w-md text-sm leading-relaxed opacity-75">
              {activeFlavor.tagline} {activeFlavor.tastingProfile.palate}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 md:col-span-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] opacity-50">
                Closure Finish
              </p>
              <p className="mt-1 text-sm font-medium">
                {activeFlavor.cap.label}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] opacity-50">
                Format
              </p>
              <p className="mt-1 text-sm font-medium">
                {activeFlavor.volume} · €{activeFlavor.price}
              </p>
            </div>
          </div>

          <div className="flex md:col-span-3 md:justify-end">
            <button
              type="button"
              onClick={() =>
                addItem({
                  id: activeFlavor.id,
                  name: `ORÉA ${activeFlavor.name}`,
                  subtitle: `${activeFlavor.volume} · ${activeFlavor.cap.label}`,
                  price: activeFlavor.price,
                })
              }
              className="rounded-full border border-current px-7 py-3 text-[11px] font-medium uppercase tracking-[0.22em] transition-colors hover:bg-current hover:text-[#101010]"
              style={{
                backgroundColor: activeFlavor.accent,
                borderColor: activeFlavor.accent,
                color: "#14100E",
              }}
            >
              Add {activeFlavor.name} · €{activeFlavor.price}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
