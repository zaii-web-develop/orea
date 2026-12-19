"use client";

import React, { useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";

const LIFESTYLE_CHAPTERS = [
  {
    num: "01",
    title: "Morning light",
    caption: "Warm Mediterranean daylight across honed natural stone and heavy crystal glass.",
    image: "/frames/hero-pour/frame_0001.webp",
  },
  {
    num: "02",
    title: "The table",
    caption: "Cold-pressed Sicilian blood orange poured slowly over a single clear ice sphere.",
    image: "/frames/hero-pour/frame_0020.webp",
  },
  {
    num: "03",
    title: "The final pour",
    caption: "Sealed in brushed rose-copper to hold every delicate aromatic oil intact.",
    image: "/frames/hero-pour/frame_0036.webp",
  },
];

export function OreaLifestyleSection() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  return (
    <section
      id="sec-lifestyle"
      className="relative z-30 w-full border-t border-[#201915]/10 bg-[#F3E9DC] px-[5vw] py-24 text-[#201915] antialiased md:py-32"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Header */}
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.26em] text-[#741D29] tabular-nums">
              07 / 10 · Life Around the Table
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.8rem,6vw,5.75rem)] font-light leading-[0.94] tracking-[-0.015em] text-[#201915]">
              MADE FOR
              <span className="block italic">THE TABLE.</span>
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#201915] px-6 py-2.5 text-[10px] font-medium uppercase tracking-[0.2em] text-[#FAF4EE] transition-colors hover:bg-[#741D29]"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{playing ? "Pause Film" : "Watch Film"}</span>
            </button>
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? "Unmute film" : "Mute film"}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#201915]/25 text-[#201915] transition-colors hover:border-[#201915]"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Full-Bleed Cinema Film Frame with Curved Editorial Mask */}
        <div className="mt-12 overflow-hidden rounded-t-[140px] rounded-b-[24px] bg-[#FAF4EE] sm:rounded-t-[220px]">
          <div className="relative aspect-[16/9] w-full overflow-hidden">
            <video
              ref={videoRef}
              src="/videos/orea-hero-intro.mp4"
              autoPlay
              muted
              playsInline
              loop
              preload="metadata"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* 3 Distinct Editorial Compositions: 01 Morning light · 02 The table · 03 The final pour */}
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          {LIFESTYLE_CHAPTERS.map((ch) => (
            <figure key={ch.num} className="group flex flex-col">
              <div className="overflow-hidden rounded-[20px] bg-[#FAF4EE]">
                <img
                  src={ch.image}
                  alt={`ORÉA Citrus Nectar — ${ch.title}`}
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <figcaption className="mt-4 border-t border-[#201915]/12 pt-3">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-[#B97150] tabular-nums">
                    {ch.num}
                  </span>
                  <h3 className="font-serif text-xl font-light text-[#201915]">
                    {ch.title}
                  </h3>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#201915]/65">
                  {ch.caption}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
