"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUp } from "lucide-react";
import { OREA_COLLECTION } from "@/data/products/oreaCollection";
import { OreaWordmark } from "@/components/brand/OreaBrand";
import { useExperience } from "@/context/ExperienceContext";

gsap.registerPlugin(ScrollTrigger);

export function Section13Finale() {
  const sectionRef = useRef<HTMLElement>(null);
  const { setActiveChapter, setActiveFlavorId, stateRef } = useExperience();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 65%",
        onEnter: () => {
          setActiveChapter("finale");
          stateRef.current.activeChapter = "finale";
          stateRef.current.showPersistentBottle = false;
        },
        onEnterBack: () => {
          setActiveChapter("finale");
          stateRef.current.activeChapter = "finale";
          stateRef.current.showPersistentBottle = false;
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [setActiveChapter, stateRef]);

  const scrollToTop = () => {
    const lenis = (
      window as unknown as { __solisLenis?: { scrollTo: (y: number) => void } }
    ).__solisLenis;
    if (lenis) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer
      id="finale"
      ref={sectionRef}
      className="relative w-full bg-[#101010] px-6 pb-14 pt-28 text-[#F8F5EF] md:px-12"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="text-center">
          <p className="text-[11px] uppercase tracking-[0.3em] text-[#F8F5EF]/45">
            12 / 12 · The Complete Collection
          </p>
          <h2 className="font-editorial mt-4 text-4xl font-light md:text-6xl">
            A world within <span className="italic">a drop.</span>
          </h2>
        </div>

        {/* 5-Bottle Sculptural Campaign Lineup */}
        <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
          {OREA_COLLECTION.map((flavor) => (
            <button
              key={flavor.id}
              type="button"
              onClick={() => {
                setActiveFlavorId(flavor.id);
                const el = document.querySelector("#shop");
                el?.scrollIntoView({ behavior: "smooth" });
              }}
              className="group flex flex-col items-center text-center focus:outline-none"
            >
              <div className="w-full overflow-hidden border border-[#F8F5EF]/10 bg-[#1B1817]">
                <img
                  src={flavor.studioStill}
                  alt={`ORÉA ${flavor.name}`}
                  loading="lazy"
                  className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <span className="mt-3 text-[10px] uppercase tracking-[0.22em] text-[#F8F5EF]/45">
                {flavor.index}
              </span>
              <span className="font-editorial mt-0.5 text-xl text-[#F8F5EF]/90">
                {flavor.name}
              </span>
            </button>
          ))}
        </div>

        {/* Monumental Wordmark */}
        <div className="mt-20 flex justify-center border-y border-[#F8F5EF]/12 py-14">
          <OreaWordmark className="h-14 w-auto text-[#F8F5EF] sm:h-20 md:h-28" />
        </div>

        {/* Newsletter & Links */}
        <div className="mt-12 grid grid-cols-1 items-end gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#F8F5EF]/50">
              Private Releases & Atelier Notes
            </p>
            <form
              onSubmit={handleSubscribe}
              className="mt-4 flex items-center gap-3 border-b border-[#F8F5EF]/25 pb-2.5"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                aria-label="Email address"
                className="w-full bg-transparent text-sm text-[#F8F5EF] placeholder:text-[#F8F5EF]/35 focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 text-[11px] uppercase tracking-[0.22em] text-[#E89A32] hover:opacity-80"
              >
                Join
              </button>
            </form>
            {subscribed && (
              <p className="mt-2 text-xs text-[#E89A32]">
                Recorded locally for this preview session.
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-6 text-[11px] uppercase tracking-[0.2em] text-[#F8F5EF]/55 md:col-span-5 md:justify-center">
            <a href="#hero" className="hover:text-[#F8F5EF]">
              Hero
            </a>
            <a href="#universe" className="hover:text-[#F8F5EF]">
              Universe
            </a>
            <a href="#anatomy" className="hover:text-[#F8F5EF]">
              Anatomy
            </a>
            <a href="#pour" className="hover:text-[#F8F5EF]">
              Pour
            </a>
            <a href="#shop" className="hover:text-[#F8F5EF]">
              Shop
            </a>
          </div>

          <div className="flex md:col-span-2 md:justify-end">
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-2 rounded-full border border-[#F8F5EF]/20 px-4 py-2 text-[10px] uppercase tracking-[0.22em] text-[#F8F5EF]/75 transition-colors hover:border-[#F8F5EF] hover:text-[#F8F5EF]"
            >
              <span>Top</span>
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-2 text-[10px] uppercase tracking-[0.2em] text-[#F8F5EF]/35 sm:flex-row">
          <p>© {new Date().getFullYear()} ORÉA · Botanical Collection</p>
          <p>A World Within a Drop</p>
        </div>
      </div>
    </footer>
  );
}
