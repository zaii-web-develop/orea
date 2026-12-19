"use client";

import React, { useState } from "react";
import { Minus, Plus, Check } from "lucide-react";
import { OREA_FLAVOURS } from "@/data/flavours";
import { useCart } from "@/context/CartContext";
import { useFlavour } from "@/context/FlavourContext";

export function OreaShopSection() {
  const { addItem, openCart } = useCart();
  const { setActiveFlavourById } = useFlavour();
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [addedId, setAddedId] = useState<string | null>(null);

  const getQty = (id: string) => quantities[id] ?? 1;
  const setQty = (id: string, delta: number) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max(1, Math.min(12, (prev[id] ?? 1) + delta)),
    }));
  };

  const handleAdd = (flavour: (typeof OREA_FLAVOURS)[number]) => {
    const qty = getQty(flavour.id);
    setActiveFlavourById(flavour.id);
    for (let i = 0; i < qty; i++) {
      addItem({
        id: flavour.id,
        name: flavour.name,
        price: flavour.price,
        subtitle: `${flavour.batchNumber} · ${flavour.volume}`,
      });
    }
    setAddedId(flavour.id);
    window.setTimeout(() => setAddedId(null), 1200);
  };

  return (
    <section
      id="sec-shop"
      className="relative z-30 w-full bg-[#251A16] px-[5vw] py-24 text-[#FAF4EE] antialiased md:py-32"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Editorial Header */}
        <div className="flex flex-col items-start justify-between gap-6 border-b border-[#FAF4EE]/12 pb-10 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.26em] text-[#B97856] tabular-nums">
              09 / 10 · Curated Cellar
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.5rem,5vw,4.5rem)] font-light leading-[0.98] text-[#FAF4EE]">
              RECOMMENDED
              <span className="block italic">FOR YOUR TABLE.</span>
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <p className="max-w-xs text-xs leading-relaxed text-[#FAF4EE]/65">
              Small-batch numbered releases bottled in reusable 330ml
              architectural crystal. Complimentary insulated dispatch on 3+
              bottles.
            </p>
            <button
              type="button"
              onClick={openCart}
              className="hidden shrink-0 cursor-pointer rounded-full border border-[#FAF4EE]/25 px-5 py-2.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#FAF4EE] transition-colors hover:border-[#B97856] hover:bg-[#B97856] sm:inline-flex"
            >
              View Bag
            </button>
          </div>
        </div>

        {/* Crisp Ivory Product Commerce Grid (LUNÉA-inspired dark ground + ivory product columns) */}
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {OREA_FLAVOURS.map((flavour) => {
            const qty = getQty(flavour.id);
            const isAdded = addedId === flavour.id;
            return (
              <article
                key={flavour.id}
                className="flex flex-col justify-between rounded-[20px] bg-[#FAF4EE] p-6 text-[#251A16]"
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[#89796E]">
                    <span className="font-mono tabular-nums">
                      {flavour.number} · {flavour.batchNumber}
                    </span>
                    <span>{flavour.volume}</span>
                  </div>

                  <div className="my-5 flex h-52 items-center justify-center rounded-2xl bg-[#F4E2D6]/35 p-4">
                    <img
                      src={flavour.bottleImagePath}
                      alt={`ORÉA ${flavour.name} 330ml crystal bottle`}
                      loading="lazy"
                      className="h-44 w-44 object-contain transition-transform duration-500 hover:scale-105"
                    />
                  </div>

                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-serif text-2xl font-light text-[#251A16]">
                      {flavour.name}
                    </h3>
                    <span className="font-serif text-xl text-[#251A16]">
                      ${flavour.price}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#89796E]">
                    {flavour.tastingNotesLine}
                  </p>
                </div>

                {/* Quantity Selector + Add to Bag */}
                <div className="mt-6 flex items-center gap-3 border-t border-[#251A16]/10 pt-4">
                  <div className="inline-flex items-center rounded-full border border-[#251A16]/20 px-2 py-1">
                    <button
                      type="button"
                      onClick={() => setQty(flavour.id, -1)}
                      aria-label={`Decrease quantity for ${flavour.name}`}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#251A16]/70 hover:text-[#251A16]"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-6 text-center font-mono text-xs tabular-nums">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty(flavour.id, 1)}
                      aria-label={`Increase quantity for ${flavour.name}`}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#251A16]/70 hover:text-[#251A16]"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAdd(flavour)}
                    className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full py-2.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#FAF4EE] transition-colors ${
                      isAdded
                        ? "bg-[#842C35]"
                        : "bg-[#251A16] hover:bg-[#842C35]"
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Added</span>
                      </>
                    ) : (
                      <span>Add to Bag — ${flavour.price * qty}</span>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
