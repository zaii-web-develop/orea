"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Plus, Minus, Check } from "lucide-react";
import { OREA_COLLECTION, FlavorId } from "@/data/products/oreaCollection";
import { useExperience } from "@/context/ExperienceContext";
import { useCart } from "@/context/CartContext";

gsap.registerPlugin(ScrollTrigger);

export function Section10CollectionBuilder() {
  const sectionRef = useRef<HTMLElement>(null);
  const { setActiveChapter, stateRef } = useExperience();
  const { addItem } = useCart();

  const [boxSize, setBoxSize] = useState<3 | 5>(5);
  const [counts, setCounts] = useState<Record<FlavorId, number>>({
    "citrus-sol": 1,
    "rose-bloom": 1,
    "verde-mist": 1,
    "noir-berry": 1,
    "luna-white": 1,
  });

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 65%",
        end: "bottom 35%",
        onEnter: () => {
          setActiveChapter("builder");
          stateRef.current.activeChapter = "builder";
          stateRef.current.showPersistentBottle = false;
        },
        onEnterBack: () => {
          setActiveChapter("builder");
          stateRef.current.activeChapter = "builder";
          stateRef.current.showPersistentBottle = false;
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [setActiveChapter, stateRef]);

  const totalSelected = Object.values(counts).reduce((a, b) => a + b, 0);

  const adjust = (id: FlavorId, delta: number) => {
    setCounts((prev) => {
      const nextVal = Math.max(0, prev[id] + delta);
      const nextTotal = totalSelected - prev[id] + nextVal;
      if (nextTotal > boxSize) return prev;
      return { ...prev, [id]: nextVal };
    });
  };

  const handleSizeChange = (size: 3 | 5) => {
    setBoxSize(size);
    if (size === 3) {
      setCounts({
        "citrus-sol": 1,
        "rose-bloom": 1,
        "verde-mist": 1,
        "noir-berry": 0,
        "luna-white": 0,
      });
    } else {
      setCounts({
        "citrus-sol": 1,
        "rose-bloom": 1,
        "verde-mist": 1,
        "noir-berry": 1,
        "luna-white": 1,
      });
    }
  };

  const basePrice = OREA_COLLECTION.reduce(
    (sum, f) => sum + f.price * counts[f.id],
    0
  );
  const boxPrice = Math.round(basePrice * (boxSize === 5 ? 0.9 : 0.94));
  const isComplete = totalSelected === boxSize;

  const traySlots = OREA_COLLECTION.flatMap((f) =>
    Array.from({ length: counts[f.id] }, (_, idx) => ({
      key: `${f.id}-${idx}`,
      flavor: f,
    }))
  );

  const handleAddBox = () => {
    if (!isComplete) return;
    const summary = OREA_COLLECTION.filter((f) => counts[f.id] > 0)
      .map((f) => `${counts[f.id]}× ${f.name}`)
      .join(", ");
    addItem({
      id: `box-${boxSize}-${summary}`,
      name: `ORÉA ${boxSize}-Bottle Curated Box`,
      subtitle: summary,
      price: boxPrice,
    });
  };

  return (
    <section
      id="collection"
      ref={sectionRef}
      className="relative w-full bg-[#F8F5EF] px-6 py-28 text-[#211814] md:px-12"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#211814]/50">
              09 / 12 · Build Your Collection
            </p>
            <h2 className="font-editorial mt-3 text-5xl font-light leading-none md:text-7xl">
              Curate Your <span className="italic">Case.</span>
            </h2>
          </div>

          <div className="inline-flex rounded-full border border-[#211814]/15 bg-[#FFFDF9] p-1">
            {([3, 5] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => handleSizeChange(sz)}
                className={`rounded-full px-5 py-2 text-[11px] uppercase tracking-[0.2em] transition-colors ${
                  boxSize === sz
                    ? "bg-[#211814] text-[#F8F5EF]"
                    : "text-[#211814]/65 hover:text-[#211814]"
                }`}
              >
                {sz}-Bottle Case
              </button>
            ))}
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left: Flavor steppers */}
          <div className="divide-y divide-[#211814]/12 border-y border-[#211814]/12 lg:col-span-6">
            {OREA_COLLECTION.map((flavor) => (
              <div
                key={flavor.id}
                className="flex items-center justify-between py-5"
              >
                <div className="flex items-center gap-4">
                  <span
                    className="h-3.5 w-3.5 rounded-full"
                    style={{ backgroundColor: flavor.accent }}
                  />
                  <div>
                    <p className="font-editorial text-2xl">{flavor.name}</p>
                    <p className="text-xs text-[#211814]/55">
                      {flavor.subtitle} · €{flavor.price}
                    </p>
                  </div>
                </div>

                <div className="inline-flex items-center gap-3 rounded-full border border-[#211814]/15 bg-[#FFFDF9] px-3 py-1.5">
                  <button
                    type="button"
                    onClick={() => adjust(flavor.id, -1)}
                    disabled={counts[flavor.id] === 0}
                    aria-label={`Remove ${flavor.name}`}
                    className="disabled:opacity-25"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-5 text-center text-xs font-medium">
                    {counts[flavor.id]}
                  </span>
                  <button
                    type="button"
                    onClick={() => adjust(flavor.id, 1)}
                    disabled={totalSelected >= boxSize}
                    aria-label={`Add ${flavor.name}`}
                    className="disabled:opacity-25"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Right: Live Visual Architectural Tray */}
          <div className="flex flex-col justify-between bg-[#FFFDF9] p-8 border border-[#211814]/10 lg:col-span-6">
            <div>
              <div className="flex items-center justify-between">
                <p className="text-[11px] uppercase tracking-[0.24em] text-[#211814]/55">
                  Presentation Tray
                </p>
                <p className="text-xs font-medium">
                  {totalSelected} / {boxSize} Selected
                </p>
              </div>

              <div
                className={`mt-8 grid gap-3 ${
                  boxSize === 5 ? "grid-cols-5" : "grid-cols-3"
                }`}
              >
                {Array.from({ length: boxSize }).map((_, idx) => {
                  const slot = traySlots[idx];
                  return (
                    <div
                      key={idx}
                      className="flex aspect-[3/4] flex-col items-center justify-end overflow-hidden border border-[#211814]/12 bg-[#F8F5EF] p-2"
                    >
                      {slot ? (
                        <>
                          <img
                            src={slot.flavor.studioStill}
                            alt={slot.flavor.name}
                            className="h-full w-full object-cover"
                          />
                          <span className="mt-1.5 truncate text-[9px] uppercase tracking-[0.16em] text-[#211814]/70">
                            {slot.flavor.name}
                          </span>
                        </>
                      ) : (
                        <span className="my-auto text-[10px] uppercase tracking-[0.2em] text-[#211814]/30">
                          Empty
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-10 flex flex-col gap-4 border-t border-[#211814]/12 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#211814]/50">
                  Curated Case Total ({boxSize === 5 ? "10%" : "6%"} Box Privilege)
                </p>
                <p className="font-editorial mt-1 text-3xl">€{boxPrice}</p>
              </div>

              <button
                type="button"
                disabled={!isComplete}
                onClick={handleAddBox}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#211814] px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#F8F5EF] transition-opacity hover:opacity-90 disabled:opacity-35"
              >
                {isComplete && <Check className="h-3.5 w-3.5" />}
                <span>
                  {isComplete
                    ? `Add ${boxSize}-Bottle Case`
                    : `Select ${boxSize - totalSelected} More`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
