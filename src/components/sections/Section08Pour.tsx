"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useExperience } from "@/context/ExperienceContext";

gsap.registerPlugin(ScrollTrigger);

const FRAME_COUNT = 36;
const getFrameSrc = (idx: number) =>
  `/sequences/pour/frame_${String(idx + 1).padStart(4, "0")}.webp`;

const STAGES = [
  {
    code: "01",
    label: "The Pour",
    text: "Golden botanical nectar enters the crystal neck in a clean laminar ribbon.",
  },
  {
    code: "02",
    label: "The Rise",
    text: "Warm studio light refracts through the thick optical base as the vessel fills.",
  },
  {
    code: "03",
    label: "The Seal",
    text: "Precision-machined metal descends and seals the silhouette.",
  },
];

export function Section08Pour() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>(
    new Array(FRAME_COUNT).fill(null)
  );
  const currentFrameRef = useRef(0);
  const [posterHidden, setPosterHidden] = useState(false);
  const [stageIdx, setStageIdx] = useState(0);
  const [progressPct, setProgressPct] = useState(0);
  const { setActiveChapter, stateRef } = useExperience();

  const drawFrame = (index: number) => {
    const canvas = canvasRef.current;
    const img = framesRef.current[index];
    if (!canvas || !img || !img.complete || img.naturalWidth === 0) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    const vw = rect.width;
    const vh = rect.height;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;

    // Cover on desktop, protected hybrid-contain on narrow mobile
    const scale =
      vw < 640
        ? Math.min(vw / iw, vh / ih) * 1.15
        : Math.max(vw / iw, vh / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = Math.round((vw - dw) / 2);
    const dy = Math.round((vh - dh) / 2);

    ctx.fillStyle = "#F8F5EF";
    ctx.fillRect(0, 0, vw, vh);
    ctx.drawImage(img, dx, dy, dw, dh);
    setPosterHidden(true);
  };

  // Progressive non-blocking frame preloader
  useEffect(() => {
    let cancelled = false;

    const loadIndex = (idx: number) => {
      if (framesRef.current[idx]) return;
      const img = new Image();
      img.decoding = "async";
      img.src = getFrameSrc(idx);
      img.onload = () => {
        if (cancelled) return;
        framesRef.current[idx] = img;
        if (idx === currentFrameRef.current || idx === 0) {
          drawFrame(currentFrameRef.current);
        }
      };
    };

    // High-priority first frame & key frames
    loadIndex(0);
    loadIndex(FRAME_COUNT - 1);
    for (let i = 1; i < 8; i++) loadIndex(i);

    // Remaining frames progressively
    const timer = setTimeout(() => {
      for (let i = 8; i < FRAME_COUNT - 1; i++) {
        if (!cancelled) loadIndex(i);
      }
    }, 250);

    const onResize = () => drawFrame(currentFrameRef.current);
    window.addEventListener("resize", onResize);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "+=240%",
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
        onEnter: () => {
          setActiveChapter("pour");
          stateRef.current.activeChapter = "pour";
          stateRef.current.showPersistentBottle = false;
        },
        onEnterBack: () => {
          setActiveChapter("pour");
          stateRef.current.activeChapter = "pour";
          stateRef.current.showPersistentBottle = false;
        },
        onUpdate: (self) => {
          const p = self.progress;
          stateRef.current.showPersistentBottle = false;
          setProgressPct(Math.round(p * 100));
          const fIdx = Math.min(
            FRAME_COUNT - 1,
            Math.max(0, Math.round(p * (FRAME_COUNT - 1)))
          );
          if (fIdx !== currentFrameRef.current) {
            currentFrameRef.current = fIdx;
            drawFrame(fIdx);
          }
          setStageIdx(p < 0.38 ? 0 : p < 0.74 ? 1 : 2);
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [setActiveChapter, stateRef]);

  const stage = STAGES[stageIdx];

  return (
    <section
      id="pour"
      ref={sectionRef}
      className="relative h-screen w-full overflow-hidden bg-[#F8F5EF] text-[#211814]"
    >
      {/* Instant first-frame poster until Canvas draws */}
      {!posterHidden && (
        <img
          src={getFrameSrc(0)}
          alt="ORÉA liquid pour sequence opening frame"
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}

      {/* Zero-blur HiDPI Canvas 2D renderer */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
        aria-label="Scroll-scrubbed ORÉA botanical nectar pouring sequence"
      />

      {/* Editorial overlay captions */}
      <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-between px-6 pb-10 pt-28 md:px-12">
        <div className="max-w-md">
          <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#211814]/65">
            07 / 12 · The Pour
          </p>
          <h2 className="font-editorial mt-3 text-5xl font-light leading-[0.98] md:text-7xl">
            {stage.label}.
          </h2>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#211814]/75">
            {stage.text}
          </p>
        </div>

        <div className="flex items-end justify-between border-t border-[#211814]/15 pt-5">
          <div className="flex items-center gap-6">
            {STAGES.map((s, idx) => (
              <div
                key={s.code}
                className={`text-[10px] uppercase tracking-[0.24em] transition-opacity ${
                  idx === stageIdx ? "font-semibold opacity-100" : "opacity-40"
                }`}
              >
                {s.code} · {s.label}
              </div>
            ))}
          </div>
          <span className="font-editorial text-2xl text-[#211814]/75">
            {progressPct}%
          </span>
        </div>
      </div>
    </section>
  );
}
