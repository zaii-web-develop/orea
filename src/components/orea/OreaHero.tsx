"use client";

import React, { useRef, useState } from "react";
import { ArrowRight, Pause, Play } from "lucide-react";
import type Lenis from "lenis";

export function OreaHero() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);

  const scrollToPour = () => {
    const el = document.querySelector("#sec-pour");
    if (!el) return;
    const lenis = (window as unknown as { __solisLenis?: Lenis }).__solisLenis;
    if (lenis) {
      lenis.scrollTo(el as HTMLElement, { offset: -64, duration: 1.3 });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const toggleVideo = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  return (
    <section
      id="sec-hero"
      className="relative flex min-h-[calc(100vh-4rem)] w-full flex-col justify-between overflow-hidden bg-[#FAF4EE] px-6 py-10 md:px-10 md:py-12"
    >
      {/* Full-bleed Blender Cinema Hero Intro Video */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#FAF4EE]">
        <video
          ref={videoRef}
          src="/videos/orea-hero-intro.mp4"
          autoPlay
          muted
          playsInline
          loop
          preload="auto"
          className="h-full w-full object-cover object-center"
        />

        {/* Soft warm porcelain left scrim for effortless headline contrast without touching the bottle */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#FAF4EE]/88 via-[#FAF4EE]/38 to-transparent" />

        {/* Subtle warm top veil to blend cleanly under the sticky porcelain navbar */}
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#FAF4EE]/55 to-transparent" />

        {/* Effortless bottom gradient fade into Section 02 (#F5ECE2) */}
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent via-[#F5ECE2]/55 to-[#F5ECE2]" />
      </div>

      {/* Top Editorial Metadata Row */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] items-center justify-between">
        <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#6E5D55]">
          Botanical Elixirs · Taste. Considered.
        </span>
        <span className="hidden border border-[#1F1512]/15 bg-[#FAF4EE]/70 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-[#1F1512] backdrop-blur-sm sm:inline-block">
          Zero-Proof · Cold-Pressed
        </span>
      </div>

      {/* Left-Aligned Editorial Headline, Tagline & Dark Pill CTA (Clear of the Bottle) */}
      <div className="relative z-20 mx-auto my-auto flex w-full max-w-[1440px] items-center py-8">
        <div className="max-w-lg">
          <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#5A1F2A]">
            Batch 042 · Citrus Nectar
          </p>
          <h1 className="mt-3 font-serif text-7xl font-light leading-[0.88] tracking-[0.04em] text-[#1F1512] sm:text-8xl lg:text-[7.5rem]">
            ORÉA
          </h1>
          <p className="mt-4 font-serif text-3xl font-light italic leading-tight text-[#1F1512]/90 md:text-4xl">
            Taste. Considered.
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#574841] md:text-[15px]">
            Modern cold-pressed botanical elixirs steeped with Sicilian blood
            orange, Kashmiri saffron, and wild blossom honey.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={scrollToPour}
              className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-[#1F1512] px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#FAF4EE] shadow-sm transition-colors hover:bg-[#5A1F2A]"
            >
              <span>Discover Now</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Row: Minimal Pause/Play Toggle + Scroll Index */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4">
        <span className="hidden text-[10px] font-medium uppercase tracking-[0.2em] text-[#6E5D55] sm:inline-block">
          330 ML · Small-Batch Architectural Crystal
        </span>

        <div className="ml-auto flex items-center gap-4">
          <button
            type="button"
            onClick={toggleVideo}
            aria-label={isPlaying ? "Pause hero film" : "Play hero film"}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#1F1512]/20 bg-[#FAF4EE]/75 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#1F1512] backdrop-blur-sm transition-colors hover:border-[#1F1512] hover:bg-[#1F1512] hover:text-[#FAF4EE]"
          >
            {isPlaying ? (
              <>
                <Pause className="h-3 w-3" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3 w-3" />
                <span>Play</span>
              </>
            )}
          </button>

          <span className="h-[1px] w-10 bg-[#1F1512]/30" />
          <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#1F1512]">
            01 / 06 · Scroll to Explore
          </span>
        </div>
      </div>
    </section>
  );
}
