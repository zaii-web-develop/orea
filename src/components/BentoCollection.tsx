"use client";

import React from "react";
import { ArrowUpRight, Plus } from "lucide-react";
import { EXTRA_PRODUCTS } from "@/data/editions";
import { useCart } from "@/context/CartContext";
import type Lenis from "lenis";

export function BentoCollection() {
  const { addItem } = useCart();

  const scrollToCraft = () => {
    const el = document.querySelector("#craft");
    if (!el) return;
    const lenis = (window as unknown as { __solisLenis?: Lenis }).__solisLenis;
    if (lenis) {
      lenis.scrollTo(el as HTMLElement, { offset: -64, duration: 1.2 });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="collection"
      className="w-full border-t border-[#D8D4CA] bg-[#F4F2EC] py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        {/* Section Heading */}
        <div className="flex flex-col items-start justify-between gap-4 pb-12 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#B83227]">
              Curated Offerings & Journal
            </p>
            <h2 className="mt-2 font-serif text-4xl font-normal tracking-[-0.01em] text-[#161513] md:text-5xl">
              Atelier Editions
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#5C5852]">
            Numbered releases, tasting sets, and field monographs printed in
            limited seasonal runs.
          </p>
        </div>

        {/* 3 Rounded Borderless Editorial Showcase Cards (Élan Nocturne style) */}
        <div
          id="journal"
          className="grid grid-cols-1 gap-6 lg:grid-cols-12"
        >
          {/* Card 1: Discovery Tasting Box (Wide Editorial Feature) */}
          <article className="group flex flex-col justify-between overflow-hidden rounded-[26px] bg-[#FAF9F6] p-8 transition-transform duration-500 hover:-translate-y-1 md:p-11 lg:col-span-7">
            <div className="flex items-start justify-between gap-4">
              <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#7A756D]">
                01 · Complete Set
              </span>
              <span className="font-serif text-2xl text-[#161513]">
                ${EXTRA_PRODUCTS.tastingBox.price}
              </span>
            </div>

            {/* Minimalist architectural typographic visual */}
            <div className="my-10 flex items-center justify-between gap-6 border-y border-[#D8D4CA] py-10">
              <div className="space-y-1">
                <p className="font-display text-5xl uppercase leading-none tracking-tight text-[#161513] transition-colors duration-500 group-hover:text-[#B83227] md:text-6xl">
                  3 × 330ML
                </p>
                <p className="text-xs uppercase tracking-[0.18em] text-[#7A756D]">
                  Blood Orange · Smoked Ginger · Bergamot Fig
                </p>
              </div>
              <div className="hidden h-20 w-20 shrink-0 items-center justify-center rounded-full border border-[#D8D4CA] text-[10px] font-medium uppercase tracking-[0.16em] text-[#161513] sm:flex">
                Linen Box
              </div>
            </div>

            <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <h3 className="font-serif text-3xl font-normal text-[#161513]">
                  Discovery Tasting Box
                </h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-[#5C5852]">
                  All three cold-macerated autumn editions presented in an
                  unbleached linen presentation case with embossed tasting
                  cards.
                </p>
              </div>
              <button
                type="button"
                onClick={() => addItem(EXTRA_PRODUCTS.tastingBox)}
                className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#161513] px-5 py-3 text-[11px] font-medium uppercase tracking-[0.15em] text-[#FAF9F6] transition-colors hover:bg-[#B83227]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add to Bag</span>
              </button>
            </div>
          </article>

          {/* Right Column Stack: Card 2 (Atelier Process) & Card 3 (Seasonal Reserve) */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            {/* Card 2: The Atelier Process */}
            <article className="group flex flex-1 flex-col justify-between rounded-[26px] bg-[#EAE6DC] p-8 transition-transform duration-500 hover:-translate-y-1 md:p-9">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#5C5852]">
                  02 · Journal Monograph
                </span>
                <span className="text-[10px] uppercase tracking-[0.18em] text-[#7A756D]">
                  Issue IV
                </span>
              </div>

              <div className="my-7">
                <h3 className="font-serif text-3xl font-normal text-[#161513]">
                  The Atelier Process
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#5C5852]">
                  Inside our 72-hour stoneware cold maceration cellar—why we
                  press whole Sicilian rinds at 14°C and never pasteurize our
                  aromatics.
                </p>
              </div>

              <button
                type="button"
                onClick={scrollToCraft}
                className="inline-flex w-fit cursor-pointer items-center gap-2 border-b border-[#161513] pb-1 text-[11px] font-medium uppercase tracking-[0.16em] text-[#161513] transition-colors hover:border-[#B83227] hover:text-[#B83227]"
              >
                <span>Read Field Notes</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </article>

            {/* Card 3: Seasonal Reserve */}
            <article className="group flex flex-1 flex-col justify-between rounded-[26px] bg-[#FAF9F6] p-8 transition-transform duration-500 hover:-translate-y-1 md:p-9">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.22em] text-[#B83227]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#B83227]" />
                  03 · Numbered Cellar
                </span>
                <span className="font-serif text-2xl text-[#161513]">
                  ${EXTRA_PRODUCTS.seasonalReserve.price}
                </span>
              </div>

              <div className="my-6">
                <h3 className="font-serif text-3xl font-normal text-[#161513]">
                  Seasonal Reserve
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5C5852]">
                  750ml table bottle aged on toasted cedar and wild bitter
                  orange blossom. Strictly 400 hand-numbered bottles.
                </p>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-[11px] uppercase tracking-[0.14em] text-[#7A756D]">
                  750ml · 400 Produced
                </span>
                <button
                  type="button"
                  onClick={() => addItem(EXTRA_PRODUCTS.seasonalReserve)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#161513] px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#161513] transition-colors hover:bg-[#161513] hover:text-[#FAF9F6]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Reserve</span>
                </button>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
