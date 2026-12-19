"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ParfumId } from "@/data/products/parfumCollection";
import {
  QUIZ_QUESTIONS,
  QuizAnswers,
  computeQuizRecommendation,
} from "@/lib/quiz/fragranceQuizEngine";
import { OptimizedMedia } from "@/components/media/OptimizedMedia";
import { ShopBottleViewer } from "@/components/shop/ShopBottleViewer";
import { WebGLErrorBoundary } from "@/components/media/WebGLErrorBoundary";

interface FragranceQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExploreInUniverse: (id: ParfumId) => void;
  onViewProduct: (id: ParfumId) => void;
}

/**
 * FEATURE 02 — Find Your Signature Fragrance Quiz
 * Fullscreen luxury editorial consultation pausing Lenis while open,
 * smooth GSAP transitions across 4 visual questions, deterministic weighted
 * recommendation, and spotlighted 3D bottle reveal.
 */
export function FragranceQuizModal({
  isOpen,
  onClose,
  onExploreInUniverse,
  onViewProduct,
}: FragranceQuizModalProps) {
  const [step, setStep] = useState<number>(0); // 0..3 = questions, 4 = result reveal
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [hoveredOptBg, setHoveredOptBg] = useState<string | null>(null);
  const [hoveredIsDark, setHoveredIsDark] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
  }, []);

  // Pause underlying Lenis & body scroll while fullscreen consultation is open
  useEffect(() => {
    if (!isOpen) return;

    const lenis = (
      window as unknown as {
        __solisLenis?: { stop: () => void; start: () => void };
      }
    ).__solisLenis;

    lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      lenis?.start();
    };
  }, [isOpen, onClose]);

  // Smooth entrance animation whenever question step changes
  useEffect(() => {
    if (!isOpen || !stageRef.current || reducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        stageRef.current,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.48, ease: "power3.out" }
      );
    }, stageRef);
    return () => ctx.revert();
  }, [isOpen, step, reducedMotion]);

  const result = useMemo(
    () => (step === 4 ? computeQuizRecommendation(answers) : null),
    [step, answers]
  );

  if (!isOpen) return null;

  const isResult = step === 4;
  const currentQ = QUIZ_QUESTIONS[step];
  const bgColor = isResult
    ? "#1A0E12"
    : hoveredOptBg ?? "#F7F4EC";
  const isDark = isResult || hoveredIsDark;

  const handleSelectOption = (optionId: string) => {
    if (!currentQ) return;
    const nextAnswers: QuizAnswers = { ...answers, [currentQ.id]: optionId };
    setAnswers(nextAnswers);
    setHoveredOptBg(null);
    setHoveredIsDark(false);
    setStep((s) => Math.min(4, s + 1));
  };

  const handleBack = () => {
    setHoveredOptBg(null);
    setHoveredIsDark(false);
    setStep((s) => Math.max(0, s - 1));
  };

  const handleReset = () => {
    setAnswers({});
    setHoveredOptBg(null);
    setHoveredIsDark(false);
    setStep(0);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Find Your Signature Scent"
      className="fixed inset-0 z-[80] flex flex-col overflow-y-auto transition-colors duration-700"
      style={{
        backgroundColor: bgColor,
        color: isDark ? "#F7F2EA" : "#211815",
      }}
    >
      {/* Top Minimal Consultation Bar */}
      <div className="relative z-20 flex shrink-0 items-center justify-between px-[5.5vw] py-5 md:py-7">
        <div className="flex items-center gap-5">
          {step > 0 ? (
            <button
              type="button"
              onClick={handleBack}
              className="min-h-[44px] text-[11px] font-medium uppercase tracking-[0.24em] opacity-75 transition-opacity hover:opacity-100 focus:outline-none focus-visible:underline"
            >
              ← Back
            </button>
          ) : (
            <span className="font-editorial text-lg tracking-[0.22em]">ORÉA</span>
          )}
        </div>

        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#B99A61]">
          {isResult ? "YOUR SIGNATURE" : currentQ?.indexLabel}
        </p>

        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close fragrance consultation"
          className="min-h-[44px] text-[11px] font-medium uppercase tracking-[0.24em] opacity-75 transition-opacity hover:opacity-100 focus:outline-none focus-visible:underline"
        >
          Close ✕
        </button>
      </div>

      {/* Thin Progress Hairline */}
      {!isResult && (
        <div className="mx-[5.5vw] h-px bg-current/12">
          <div
            className="h-full bg-[#B99A61] transition-[width] duration-500 ease-out"
            style={{ width: `${((step + 1) / QUIZ_QUESTIONS.length) * 100}%` }}
          />
        </div>
      )}

      {/* Main Content Stage */}
      <div
        ref={stageRef}
        className="relative z-10 flex flex-1 flex-col justify-center px-[5.5vw] py-8 md:py-10"
      >
        {!isResult && currentQ ? (
          <div className="mx-auto w-full max-w-[1440px]">
            <div className="text-center">
              <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#B99A61]">
                {currentQ.eyebrow}
              </p>
              <h2
                className="mt-3 font-editorial font-normal tracking-[-0.03em]"
                style={{ fontSize: "clamp(34px, 4.4vw, 68px)", lineHeight: 1.02 }}
              >
                {currentQ.title}
              </h2>
            </div>

            {/* 4 Side-by-Side Editorial Panels (Desktop) / 2-Col (Mobile) */}
            <div className="mt-8 grid grid-cols-2 gap-3 md:mt-10 md:gap-5 lg:grid-cols-4">
              {currentQ.options.map((opt) => {
                const isSelected = answers[currentQ.id] === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectOption(opt.id)}
                    onMouseEnter={() => {
                      setHoveredOptBg(opt.atmosphereBg);
                      setHoveredIsDark(Boolean(opt.isDark));
                    }}
                    onMouseLeave={() => {
                      setHoveredOptBg(null);
                      setHoveredIsDark(false);
                    }}
                    className={`group relative flex flex-col overflow-hidden text-left transition-all duration-500 ease-out hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B99A61] ${
                      isSelected ? "ring-1 ring-[#B99A61]" : ""
                    }`}
                  >
                    <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#E7DFD2] md:aspect-[4/5]">
                      <OptimizedMedia
                        src={opt.image}
                        fallbackSrc="/collection/signature.webp"
                        alt={opt.label}
                        priority
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#160F0D]/80 via-[#160F0D]/15 to-transparent"
                      />
                      <div className="absolute inset-x-0 bottom-0 p-4 text-[#FFF9F0] md:p-6">
                        <h3 className="font-editorial text-lg font-normal leading-tight md:text-2xl">
                          {opt.label}
                        </h3>
                        <p className="mt-1.5 text-[11px] leading-relaxed text-[#FFF9F0]/78 md:text-xs">
                          {opt.subtitle}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : result ? (
          /* Cinematic Darkened Spotlight Result Reveal */
          <div className="relative mx-auto grid w-full max-w-[1260px] grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Spotlight Ambient Radial */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: `radial-gradient(circle at 30% 48%, ${result.bestMatch.palette.liquidColor}2B 0%, rgba(26,14,18,0) 58%)`,
              }}
            />

            {/* LEFT (5 cols): Live 3D Recommended ORÉA Bottle */}
            <div className="relative h-[360px] w-full md:h-[480px] lg:col-span-5">
              <WebGLErrorBoundary label="Quiz Result 3D Bottle">
                <ShopBottleViewer
                  def={result.bestMatch}
                  mode="detail"
                  cameraPreset="front"
                  presetTick={1}
                  reducedMotion={reducedMotion}
                />
              </WebGLErrorBoundary>
            </div>

            {/* RIGHT (7 cols): Personalized Recommendation & Actions */}
            <div className="relative z-10 lg:col-span-7">
              <p className="text-[11px] font-medium uppercase tracking-[0.32em] text-[#CDAF76]">
                YOUR SIGNATURE SCENT
              </p>
              <h2
                className="mt-3 font-editorial font-normal tracking-[-0.03em] text-[#FFF9F0]"
                style={{ fontSize: "clamp(42px, 5vw, 76px)", lineHeight: 0.98 }}
              >
                {result.bestMatch.name}
              </h2>
              <p className="mt-2 text-xs uppercase tracking-[0.22em] text-[#E5D4BD]/80">
                {result.bestMatch.notes}
              </p>

              <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-[#E9DDD2] md:text-base">
                {result.explanation}
              </p>

              {/* Primary Actions */}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onExploreInUniverse(result.bestMatch.id);
                  }}
                  className="min-h-[46px] rounded-full bg-[#CDAF76] px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#1A0E12] transition-colors hover:bg-[#E2C68F]"
                >
                  Explore fragrance
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onViewProduct(result.bestMatch.id);
                  }}
                  className="min-h-[46px] rounded-full border border-[#FFF9F0]/30 px-7 py-3 text-[11px] font-medium uppercase tracking-[0.22em] text-[#FFF9F0] transition-colors hover:border-[#CDAF76] hover:text-[#CDAF76]"
                >
                  View product
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="min-h-[44px] px-3 text-[11px] uppercase tracking-[0.22em] text-[#E5D4BD]/70 transition-colors hover:text-[#FFF9F0]"
                >
                  Try again
                </button>
              </div>

              {/* Two Alternative Recommendations */}
              <div className="mt-10 border-t border-[#FFF9F0]/14 pt-6">
                <p className="text-[10px] uppercase tracking-[0.26em] text-[#CDAF76]/85">
                  ALSO WORTH EXPLORING
                </p>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {result.alternatives.map((alt) => (
                    <button
                      key={alt.id}
                      type="button"
                      onClick={() => {
                        onClose();
                        onViewProduct(alt.id);
                      }}
                      className="flex items-center justify-between border border-[#FFF9F0]/14 bg-[#FFF9F0]/[0.03] px-4 py-3 text-left transition-colors hover:border-[#CDAF76]/60"
                    >
                      <div>
                        <p className="font-editorial text-lg text-[#FFF9F0]">
                          {alt.name}
                        </p>
                        <p className="text-[11px] text-[#E5D4BD]/70">
                          {alt.notes}
                        </p>
                      </div>
                      <span className="text-xs text-[#CDAF76]" aria-hidden="true">
                        ↗
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
