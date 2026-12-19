"use client";

import React, { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Plus, Check } from "lucide-react";
import { OREA_FLAVOURS } from "@/data/flavours";
import { useCart } from "@/context/CartContext";
import { useFlavour } from "@/context/FlavourContext";

export function OreaCarouselSection() {
  const { addItem } = useCart();
  const { activeFlavour, setActiveFlavourById } = useFlavour();
  const [centerIndex, setCenterIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const draggingRef = useRef(false);
  const startXRef = useRef(0);
  const didDragRef = useRef(false);

  const total = OREA_FLAVOURS.length;

  const stepTo = (nextIdx: number) => {
    const wrapped = ((nextIdx % total) + total) % total;
    setCenterIndex(wrapped);
    setActiveFlavourById(OREA_FLAVOURS[wrapped].id);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    didDragRef.current = false;
    startXRef.current = e.clientX;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - startXRef.current;
    if (Math.abs(dx) > 6) didDragRef.current = true;
    setDragOffset(dx);
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (dragOffset < -55) {
      stepTo(centerIndex + 1);
    } else if (dragOffset > 55) {
      stepTo(centerIndex - 1);
    }
    setDragOffset(0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowRight") stepTo(centerIndex + 1);
    else if (e.key === "ArrowLeft") stepTo(centerIndex - 1);
  };

  const active = OREA_FLAVOURS[centerIndex] ?? activeFlavour;

  return (
    <section
      id="sec-carousel"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="relative w-full overflow-hidden bg-[#201612] px-[5vw] py-28 text-[#FAF4EE] antialiased focus:outline-none md:py-36"
    >
      <div className="relative z-30 mx-auto max-w-[1440px]">
        {/* Editorial Header */}
        <div className="flex flex-col items-center text-center">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.26em] text-[#B97856] tabular-nums">
            04 / 10 · The Collection
          </p>
          <h2 className="mt-4 font-serif text-[clamp(2.8rem,6vw,5.5rem)] font-light leading-[0.96] tracking-[-0.015em] text-[#FAF4EE]">
            THE COLLECTION
          </h2>
          <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.22em] text-[#FAF4EE]/55 tabular-nums">
            {String(centerIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")} · {active.name}
          </p>
        </div>

        {/* Interactive Curved 3D Arc Carousel (LUNÉA-inspired -13° / -6° / 0° / +6° / +13° arc) */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="relative mt-16 flex h-[470px] w-full cursor-grab items-center justify-center select-none active:cursor-grabbing sm:h-[510px]"
        >
          {OREA_FLAVOURS.map((flavour, idx) => {
            let rel = ((idx - centerIndex + total) % total);
            if (rel > total / 2) rel -= total;
            const liveRel = rel + dragOffset / 280;

            const absRel = Math.abs(liveRel);
            const isCenter = Math.abs(rel) === 0;
            const translateX = liveRel * 255;
            const translateY = Math.pow(absRel, 1.7) * 32;
            const rotateZ = liveRel * 6.5; // ~ -13°, -6.5°, 0°, +6.5°, +13°
            const scale = Math.max(0.76, 1.0 - absRel * 0.085);
            const opacity = absRel > 2.6 ? 0 : Math.max(0.28, 1.0 - absRel * 0.24);
            const zIndex = 20 - Math.round(absRel * 5);

            return (
              <article
                key={flavour.id}
                onClick={() => {
                  if (didDragRef.current) return;
                  stepTo(idx);
                }}
                style={{
                  transform: `translate3d(${translateX.toFixed(1)}px, ${translateY.toFixed(1)}px, 0) rotate(${rotateZ.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
                  opacity,
                  zIndex,
                }}
                className={`absolute flex w-[235px] cursor-pointer flex-col justify-between rounded-[22px] bg-[#FAF4EE] p-4 text-[#251A16] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:w-[258px] ${
                  isCenter ? "ring-1 ring-[#B97856]/70" : "opacity-85"
                }`}
              >
                {/* Top Index + Price */}
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#89796E] tabular-nums">
                    {flavour.number} · {flavour.tintLabel}
                  </span>
                  <span className="font-serif text-lg text-[#251A16]">
                    ${flavour.price}
                  </span>
                </div>

                {/* Product Bottle Visual */}
                <div className="my-3 flex h-48 items-center justify-center">
                  <img
                    src={flavour.bottleImagePath}
                    alt={`ORÉA ${flavour.name} botanical elixir`}
                    draggable={false}
                    className={`h-44 w-44 object-contain transition-transform duration-500 ${
                      isCenter ? "-translate-y-1.5 scale-105" : ""
                    }`}
                  />
                </div>

                {/* Bottom Details */}
                <div className="border-t border-[#251A16]/10 pt-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-2xl font-light text-[#251A16]">
                      {flavour.name}
                    </h3>
                    {activeFlavour.id === flavour.id && (
                      <span className="inline-flex items-center gap-1 text-[9px] font-medium uppercase tracking-[0.14em] text-[#842C35]">
                        <Check className="h-3 w-3" />
                        Active
                      </span>
                    )}
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#89796E]">
                    {flavour.tastingNotesLine}
                  </p>
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      stepTo(idx);
                      addItem({
                        id: flavour.id,
                        name: flavour.name,
                        price: flavour.price,
                        subtitle: `${flavour.batchNumber} · ${flavour.volume}`,
                      });
                    }}
                    className="mt-3.5 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#251A16] py-2.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#FAF4EE] transition-colors hover:bg-[#842C35]"
                  >
                    <Plus className="h-3 w-3" />
                    <span>Add to Bag</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Minimal Navigation Controls + Dot Progress */}
        <div className="mt-8 flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={() => stepTo(centerIndex - 1)}
            aria-label="Previous elixir"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#FAF4EE]/20 text-[#FAF4EE] transition-colors hover:border-[#B97856] hover:bg-[#B97856]"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2">
            {OREA_FLAVOURS.map((f, i) => (
              <button
                key={f.id}
                type="button"
                onClick={() => stepTo(i)}
                aria-label={`Select ${f.name}`}
                className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                  i === centerIndex
                    ? "w-7 bg-[#B97856]"
                    : "w-1.5 bg-[#FAF4EE]/25 hover:bg-[#FAF4EE]/55"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => stepTo(centerIndex + 1)}
            aria-label="Next elixir"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#FAF4EE]/20 text-[#FAF4EE] transition-colors hover:border-[#B97856] hover:bg-[#B97856]"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
