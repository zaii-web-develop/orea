"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ABOUT_ASSETS } from "@/lib/assets/assetManifest";
import { OptimizedMedia } from "@/components/media/OptimizedMedia";

gsap.registerPlugin(ScrollTrigger);

interface FinalBrandRevealChapterProps {
  reducedMotion: boolean;
}

/**
 * Chapter 05 — The Final Brand Reveal
 * Monumental warm porcelain finale displaying all seven ORÉA creations
 * in commercial formation backed by the oversized ORÉA wordmark, with a
 * Lenis-coordinated return CTA to Section 06 — The Collection.
 */
export function FinalBrandRevealChapter({
  reducedMotion,
}: FinalBrandRevealChapterProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !frameRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        frameRef.current,
        { scale: 0.92, y: 28 },
        {
          scale: 1,
          y: 0,
          ease: "power2.out",
          scrollTrigger: {
            id: "orea-about-finale",
            trigger: sectionRef.current,
            start: "top 82%",
            end: "center center",
            scrub: 0.6,
            refreshPriority: 28,
          },
        }
      );

      if (imgRef.current) {
        gsap.fromTo(
          imgRef.current,
          { scale: 1.09 },
          {
            scale: 1.0,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.7,
              refreshPriority: 27,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const scrollToCollection = () => {
    const target = document.getElementById("collection-shop");
    if (!target) return;
    const lenis = (
      window as unknown as {
        __solisLenis?: {
          scrollTo: (
            t: HTMLElement | number,
            opts?: { duration?: number }
          ) => void;
        };
      }
    ).__solisLenis;
    if (lenis) {
      lenis.scrollTo(target, { duration: 1.6 });
    } else {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-[#F7F4EC] px-[5.5vw] pb-28 pt-24 text-[#211815] md:pb-36 md:pt-32"
    >
      {/* Monumental Subtle Background ORÉA Wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-10 flex justify-center overflow-hidden select-none"
      >
        <span
          className="font-editorial font-normal tracking-[-0.04em] text-[#211815]/[0.045]"
          style={{ fontSize: "clamp(120px, 23vw, 360px)", lineHeight: 0.85 }}
        >
          ORÉA
        </span>
      </div>

      <div className="relative z-10 mx-auto max-w-[1380px]">
        {/* Editorial Heading */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.32em] text-[#8E6F3E]">
            05 / THE COMPLETE HOUSE
          </p>
          <h3
            className="mt-5 font-editorial font-normal tracking-[-0.04em] text-[#211815]"
            style={{ fontSize: "clamp(48px, 6.8vw, 112px)", lineHeight: 0.94 }}
          >
            Seven expressions.
            <span className="block italic text-[#3A281E]">One ORÉA.</span>
          </h3>
        </div>

        {/* Expanding Commercial 7-Perfume Formation */}
        <div
          ref={frameRef}
          className="relative mt-12 overflow-hidden bg-[#EFE8DA] shadow-[0_32px_90px_-30px_rgba(33,24,21,0.22)] md:mt-16"
        >
          <div className="aspect-[4/5] w-full md:aspect-[16/9]">
            <OptimizedMedia
              ref={imgRef}
              src={
                isMobile
                  ? ABOUT_ASSETS.sevenExpressionsMobile
                  : ABOUT_ASSETS.sevenExpressionsDesktop
              }
              fallbackSrc={ABOUT_ASSETS.signatureSanctuary}
              alt="All seven original ORÉA Eau de Parfum creations arranged across sculpted travertine platforms"
              width={isMobile ? 900 : 1600}
              height={isMobile ? 1125 : 900}
              className="h-full w-full object-cover will-change-transform"
            />
          </div>
        </div>

        {/* Final Discover CTA */}
        <div className="mt-12 flex flex-col items-center justify-center text-center">
          <p className="max-w-md text-[15px] leading-relaxed text-[#5C5044]">
            Each composition is crafted as an intimate architectural object —
            meant to be held, kept, and remembered.
          </p>
          <button
            type="button"
            onClick={scrollToCollection}
            className="group mt-7 inline-flex items-center gap-3 border-b border-[#211815]/40 pb-2 text-[12px] font-medium uppercase tracking-[0.26em] text-[#211815] transition-colors hover:border-[#B99A61] hover:text-[#8E6F3E]"
          >
            <span>Discover the collection</span>
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            >
              ↗
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
