"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import type Lenis from "lenis";
import { useFrameSequence } from "@/hooks/useFrameSequence";
import { FRAME_COUNT, getFramePath } from "@/utils/frameSequenceCache";
import { heroAssemblyState } from "@/lib/heroAssemblyState";

gsap.registerPlugin(ScrollTrigger);

const PROGRESS_STAGES = [
  { num: "01", label: "VESSEL" },
  { num: "02", label: "POUR" },
  { num: "03", label: "SETTLE" },
  { num: "04", label: "SEAL" },
] as const;

export function HeroPourSequence() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const desktopFillRef = useRef<HTMLDivElement | null>(null);
  const mobileFillRef = useRef<HTMLDivElement | null>(null);

  // Separate wrapper refs for subtle desktop pointer micro-interactions (never touching canvas or GSAP targets)
  const typoParallaxRef = useRef<HTMLDivElement | null>(null);
  const railParallaxRef = useRef<HTMLDivElement | null>(null);
  const ctaBtnRef = useRef<HTMLButtonElement | null>(null);

  const [activeStage, setActiveStage] = useState(0);
  const [ctaInteractive, setCtaInteractive] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const {
    canvasRef,
    containerRef,
    canvasReady,
    sequenceFailed,
    requestFrame,
  } = useFrameSequence(0);

  // Navigate precisely into Section 02 (The Pour Begins) past the Hero pin end using existing Lenis
  const scrollToSectionTwo = () => {
    const secNext = document.querySelector("#sec-pour-begins") as HTMLElement | null;
    if (!secNext) return;
    const lenis = (window as unknown as { __solisLenis?: Lenis }).__solisLenis;
    if (lenis) {
      lenis.scrollTo(secNext, { offset: 0, duration: 1.35 });
    } else {
      secNext.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Subtle desktop-only magnetic CTA response (max 4px translation)
  const handleCtaPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reducedMotion || e.pointerType !== "mouse" || !ctaBtnRef.current) return;
    const rect = ctaBtnRef.current.getBoundingClientRect();
    const dx = Math.max(-4, Math.min(4, (e.clientX - (rect.left + rect.width * 0.5)) * 0.12));
    const dy = Math.max(-4, Math.min(4, (e.clientY - (rect.top + rect.height * 0.5)) * 0.16));
    ctaBtnRef.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handleCtaPointerLeave = () => {
    if (!ctaBtnRef.current) return;
    ctaBtnRef.current.style.transform = "translate3d(0px, 0px, 0)";
  };

  // Subtle desktop-only pointer micro-parallax on typography (max ±3px) & progress rail (max ±1.5px)
  // Never moves, rotates, or distorts the rendered product canvas.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    let rafId: number | null = null;
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };

    const animate = () => {
      rafId = null;
      current.x += (target.x - current.x) * 0.12;
      current.y += (target.y - current.y) * 0.12;

      if (typoParallaxRef.current) {
        typoParallaxRef.current.style.transform = `translate3d(${(current.x * 3.0).toFixed(2)}px, ${(current.y * 2.5).toFixed(2)}px, 0)`;
      }
      if (railParallaxRef.current) {
        railParallaxRef.current.style.transform = `translate3d(${(current.x * -1.5).toFixed(2)}px, ${(current.y * -1.5).toFixed(2)}px, 0)`;
      }

      if (Math.abs(target.x - current.x) > 0.004 || Math.abs(target.y - current.y) > 0.004) {
        rafId = requestAnimationFrame(animate);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !heroAssemblyState.heroOwnsStage) return;
      const rect = section.getBoundingClientRect();
      target.x = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1));
      target.y = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1));
      if (rafId === null) rafId = requestAnimationFrame(animate);
    };

    const onPointerLeave = () => {
      target.x = 0;
      target.y = 0;
      if (rafId === null) rafId = requestAnimationFrame(animate);
    };

    section.addEventListener("pointermove", onPointerMove, { passive: true });
    section.addEventListener("pointerleave", onPointerLeave, { passive: true });

    return () => {
      section.removeEventListener("pointermove", onPointerMove);
      section.removeEventListener("pointerleave", onPointerLeave);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  // Authoritative GSAP ScrollTrigger Timeline (4 Acts + 100% deterministic reversible frame scrub)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setReducedMotion(true);
      setActiveStage(3);
      setCtaInteractive(true);
      heroAssemblyState.heroOwnsStage = false;
      heroAssemblyState.progress = 1;
      requestFrame(FRAME_COUNT - 1);
      return;
    }

    const ctx = gsap.context(() => {
      // Act 01 elements
      const act1Wrap = section.querySelector('[data-act="opening"]');
      const wordmarkLine = section.querySelector("[data-act1-wordmark]");
      const taglineLines = section.querySelectorAll("[data-act1-tagline]");
      const scrollCue = section.querySelector("[data-act1-cue]");

      // Act 02 elements
      const act2Wrap = section.querySelector('[data-act="pour"]');
      const act2Rule = section.querySelector("[data-act2-rule]");
      const act2Lines = section.querySelectorAll("[data-act2-line]");

      // Act 04 elements
      const act4Wrap = section.querySelector('[data-act="finish"]');
      const act4Headline = section.querySelectorAll("[data-act4-headline]");
      const act4Cta = section.querySelector("[data-act4-cta]");

      // Deterministic initial scroll states
      gsap.set(act1Wrap, { opacity: 1, y: 0 });
      gsap.set(act2Wrap, { opacity: 0, y: 16 });
      if (act2Rule) gsap.set(act2Rule, { scaleX: 0, transformOrigin: "left center" });
      gsap.set(act2Lines, { yPercent: 105, opacity: 0 });

      gsap.set(act4Wrap, { opacity: 1 });
      gsap.set(act4Headline, { yPercent: 110, opacity: 0 });
      if (act4Cta) gsap.set(act4Cta, { y: 18, opacity: 0 });

      // Smooth opening entrance when arriving fresh at top of page (skipped if loaded mid-scroll)
      if (window.scrollY < 10) {
        if (wordmarkLine) {
          gsap.fromTo(
            wordmarkLine,
            { yPercent: 108, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.8, ease: "power3.out", clearProps: "willChange" }
          );
        }
        gsap.fromTo(
          taglineLines,
          { yPercent: 108, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.08, delay: 0.14, ease: "power3.out" }
        );
        if (scrollCue) {
          gsap.fromTo(
            scrollCue,
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.5, delay: 0.34, ease: "power2.out" }
          );
        }
      }

      heroAssemblyState.heroOwnsStage = true;
      heroAssemblyState.progress = 0;

      const playhead = { p: 0 };
      let lastStage = 0;
      let lastCtaInteractive = false;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=300%",
          pin: true,
          scrub: 0.45,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          pinSpacing: true,
          onEnter: () => {
            heroAssemblyState.heroOwnsStage = true;
          },
          onLeave: () => {
            // Atomic handoff: Section 01 unpins -> reveal Section 02 persistent Three.js bottle
            heroAssemblyState.heroOwnsStage = false;
            heroAssemblyState.progress = 1;
          },
          onEnterBack: () => {
            // Atomic reverse handoff: hide Section 02 bottle -> restore Section 01 WebP sequence
            heroAssemblyState.heroOwnsStage = true;
          },
          onLeaveBack: () => {
            heroAssemblyState.heroOwnsStage = true;
            heroAssemblyState.progress = 0;
          },
          onUpdate: (self) => {
            const p = self.progress;
            heroAssemblyState.progress = p;
            heroAssemblyState.heroOwnsStage = self.isActive || p < 0.999;

            if (desktopFillRef.current) {
              desktopFillRef.current.style.transform = `scaleY(${p.toFixed(4)})`;
            }
            if (mobileFillRef.current) {
              mobileFillRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
            }

            // Active stages: 01 Vessel (0-18%), 02 Pour (18-73%), 03 Settle (73-86%), 04 Seal (86-100%)
            const nextStage = p < 0.18 ? 0 : p < 0.73 ? 1 : p < 0.86 ? 2 : 3;
            if (nextStage !== lastStage) {
              lastStage = nextStage;
              setActiveStage(nextStage);
            }

            // Enable CTA interaction & keyboard tab order only when Act 04 CTA is visible
            const shouldEnableCta = p >= 0.89;
            if (shouldEnableCta !== lastCtaInteractive) {
              lastCtaInteractive = shouldEnableCta;
              setCtaInteractive(shouldEnableCta);
            }
          },
        },
      });

      stRef.current = tl.scrollTrigger ?? null;

      // ── MASTER SEQUENCE PLAYHEAD (0.000 -> 1.000, ease: "none") ──
      tl.to(
        playhead,
        {
          p: 1,
          duration: 1.0,
          ease: "none",
          onUpdate: () => {
            const frameIdx = Math.max(
              0,
              Math.min(FRAME_COUNT - 1, Math.round(playhead.p * (FRAME_COUNT - 1)))
            );
            requestFrame(frameIdx);
          },
        },
        0.0
      );

      // ── ACT 01 — THE FIRST IMPRESSION (0% -> 22%) ──
      // 0%–8%: Hold opening composition
      // 8%–14%: Retract scroll cue
      if (scrollCue) {
        tl.to(scrollCue, { opacity: 0, y: 12, duration: 0.06, ease: "power2.in" }, 0.08);
      }
      // 14%–22%: Move opening typography upward 20px while masking/fading cleanly away
      tl.to(
        act1Wrap,
        { opacity: 0, y: -22, duration: 0.08, ease: "power2.inOut" },
        0.14
      );

      // ── ACT 02 — THE GOLDEN POUR (25% -> 68%) ──
      // 25%–31%: Extend copper hairline rule + masked reveal of 01 · COLD-PRESSED BOTANICAL NECTAR — SMALL BATCH 042
      tl.to(act2Wrap, { opacity: 1, y: 0, duration: 0.04, ease: "power2.out" }, 0.25);
      if (act2Rule) {
        tl.to(act2Rule, { scaleX: 1, duration: 0.06, ease: "power2.out" }, 0.25);
      }
      tl.to(
        act2Lines,
        { yPercent: 0, opacity: 1, duration: 0.055, stagger: 0.012, ease: "power2.out" },
        0.26
      );
      // 31%–58%: Stable hold allowing liquid pouring physics to dominate
      // 58%–68%: Retract hairline + move caption upward & fade cleanly away
      if (act2Rule) {
        tl.to(act2Rule, { scaleX: 0, duration: 0.06, ease: "power2.in" }, 0.58);
      }
      tl.to(
        act2Wrap,
        { opacity: 0, y: -18, duration: 0.08, ease: "power2.inOut" },
        0.60
      );

      // ── ACT 03 — THE MOMENT OF STILLNESS (68% -> 78%) ──
      // Deliberate typography-free cinematic interval for final stream break & droplets

      // ── ACT 04 — THE SIGNATURE FINISH (78% -> 100%) ──
      // 78%–90%: Clean vertical mask reveal of "SEALED FOR / THE TABLE."
      tl.to(
        act4Headline,
        { yPercent: 0, opacity: 1, duration: 0.10, stagger: 0.025, ease: "power3.out" },
        0.78
      );
      // 90%–96%: Reveal Discover Now CTA as copper cap seats and locks
      if (act4Cta) {
        tl.to(
          act4Cta,
          { y: 0, opacity: 1, duration: 0.06, ease: "power2.out" },
          0.90
        );
      }
      // 96%–100%: Hold complete final composition cleanly before unpinning into Section 02
    }, sectionRef);

    // Debounced ScrollTrigger refresh after layout & critical fonts settle
    let refreshTimer: number | null = null;
    const scheduleRefresh = () => {
      if (refreshTimer !== null) window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
        const st = stRef.current;
        if (st) {
          heroAssemblyState.heroOwnsStage = st.isActive || st.progress < 0.999;
          const idx = Math.max(
            0,
            Math.min(FRAME_COUNT - 1, Math.round(st.progress * (FRAME_COUNT - 1)))
          );
          requestFrame(idx);
        }
      }, 80);
    };

    scheduleRefresh();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(scheduleRefresh);
    }
    window.addEventListener("orientationchange", scheduleRefresh);

    return () => {
      if (refreshTimer !== null) window.clearTimeout(refreshTimer);
      window.removeEventListener("orientationchange", scheduleRefresh);
      stRef.current = null;
      ctx.revert();
      heroAssemblyState.heroOwnsStage = false;
    };
  }, [requestFrame]);

  return (
    <section
      id="sec-hero"
      ref={sectionRef}
      aria-label="ORÉA Citrus Nectar interactive pouring showcase"
      className="relative flex h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#FAF4EE] px-[5vw] pt-24 pb-[max(1.75rem,env(safe-area-inset-bottom))] antialiased md:pb-10"
    >
      {/* Layer 01–03: Warm Porcelain Backdrop + Immediate Frame 01 Poster + Zero-Blur DPR Canvas */}
      <div
        ref={containerRef}
        className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-hidden bg-[#FAF4EE]"
      >
        {/* Layer 02: Immediate high-priority first-frame poster (removed only after first canvas draw) */}
        {!canvasReady && (
          <img
            src={getFramePath(reducedMotion ? FRAME_COUNT - 1 : 0)}
            alt="ORÉA Citrus Nectar crystal bottle on honed travertine"
            fetchPriority="high"
            decoding="sync"
            className="absolute inset-0 h-full w-full object-contain md:object-cover"
          />
        )}

        {/* Layer 03: High-resolution zero-blur WebP Canvas 2D renderer */}
        {!sequenceFailed && (
          <canvas
            ref={canvasRef}
            role="img"
            aria-label="Scroll-controlled studio commercial of golden-amber ORÉA Citrus Nectar pouring into a crystal flacon and sealing with a brushed rose-copper cap"
            className="block h-full w-full"
          />
        )}

        {/* Graceful static fallback only if entire sequence fails to load */}
        {sequenceFailed && (
          <img
            src={getFramePath(FRAME_COUNT - 1)}
            alt="ORÉA Citrus Nectar sealed crystal flacon"
            className="h-full w-full object-contain md:object-cover"
          />
        )}
      </div>

      {/* Top Editorial Metadata Row */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] items-center justify-between">
        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-[#741D29] tabular-nums">
          01 / 10 · The First Pour
        </span>
        <span className="hidden border border-[#201915]/15 bg-[#FAF4EE]/80 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-[#201915] sm:inline-block">
          Zero-Proof · Cold-Pressed
        </span>
      </div>

      {/* Layer 04: Editorial Storytelling Typography (Desktop Left Negative Space / Mobile Protected Upper-Lower) */}
      <div className="pointer-events-none relative z-20 mx-auto my-auto flex w-full max-w-[1440px] flex-1 items-start pt-4 md:items-center md:pt-0">
        <div
          ref={typoParallaxRef}
          className="relative w-full max-w-[290px] sm:max-w-[340px] lg:max-w-[400px]"
        >
          {/* ── ACT 01 — THE FIRST IMPRESSION (0% -> 22%) ── */}
          {!reducedMotion && (
            <div data-act="opening" className="flex flex-col">
              {/* Main Wordmark with generous top padding so É accent is never clipped */}
              <div className="overflow-hidden pt-2 pb-1">
                <h1
                  data-act1-wordmark
                  className="font-serif text-[clamp(3.75rem,8.5vw,8.5rem)] font-light leading-[0.88] tracking-[-0.02em] text-[#271B17]"
                >
                  ORÉA
                </h1>
              </div>

              {/* Tagline */}
              <div className="mt-4 flex flex-col sm:mt-5">
                <div className="overflow-hidden pb-0.5">
                  <p
                    data-act1-tagline
                    className="font-serif text-[clamp(1.5rem,2.8vw,2.75rem)] font-light leading-[1.06] text-[#271B17]"
                  >
                    Taste.
                  </p>
                </div>
                <div className="overflow-hidden pb-1">
                  <p
                    data-act1-tagline
                    className="font-serif text-[clamp(1.5rem,2.8vw,2.75rem)] font-light italic leading-[1.06] text-[#271B17]/90"
                  >
                    Considered.
                  </p>
                </div>
              </div>

              {/* Scroll Cue */}
              <div
                data-act1-cue
                className="mt-7 flex items-center gap-3 sm:mt-9"
              >
                <span className="h-7 w-[1px] bg-[#A56C4D]" />
                <span className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#271B17]/80">
                  Scroll to Pour ↓
                </span>
              </div>
            </div>
          )}

          {/* ── ACT 02 — THE GOLDEN POUR (25% -> 68%) ── */}
          {!reducedMotion && (
            <div
              data-act="pour"
              className="absolute inset-x-0 top-0 md:top-1/2 md:-translate-y-1/2"
            >
              <div className="overflow-hidden">
                <p
                  data-act2-line
                  className="font-mono text-[11px] font-medium tracking-[0.24em] text-[#A56C4D] tabular-nums"
                >
                  01
                </p>
              </div>
              <div
                data-act2-rule
                className="my-3.5 h-[1px] w-14 bg-[#A56C4D]"
              />
              <div className="overflow-hidden">
                <p
                  data-act2-line
                  className="text-[clamp(0.6875rem,0.9vw,0.8125rem)] font-medium uppercase leading-relaxed tracking-[0.22em] text-[#271B17]"
                >
                  Cold-Pressed
                </p>
              </div>
              <div className="overflow-hidden">
                <p
                  data-act2-line
                  className="text-[clamp(0.6875rem,0.9vw,0.8125rem)] font-medium uppercase leading-relaxed tracking-[0.22em] text-[#271B17]"
                >
                  Botanical Nectar
                </p>
              </div>
              <div className="mt-2 overflow-hidden">
                <p
                  data-act2-line
                  className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#89796E] tabular-nums"
                >
                  Small Batch 042
                </p>
              </div>
            </div>
          )}

          {/* ── ACT 04 — THE SIGNATURE FINISH (78% -> 100%) & Reduced Motion View ── */}
          <div
            data-act="finish"
            className={`${
              reducedMotion
                ? "relative"
                : "absolute inset-x-0 top-0 md:top-1/2 md:-translate-y-1/2"
            } ${ctaInteractive || reducedMotion ? "pointer-events-auto" : "pointer-events-none"}`}
          >
            {reducedMotion && (
              <h1 className="mb-3 font-serif text-[clamp(3.25rem,7vw,6.5rem)] font-light leading-[0.9] tracking-[-0.02em] text-[#271B17]">
                ORÉA
              </h1>
            )}

            <div className="overflow-hidden pb-0.5">
              <h2
                data-act4-headline
                className="font-serif text-[clamp(2.25rem,4.6vw,4.75rem)] font-light leading-[0.96] tracking-[-0.015em] text-[#271B17]"
              >
                SEALED FOR
              </h2>
            </div>
            <div className="overflow-hidden pb-1">
              <p
                data-act4-headline
                className="font-serif text-[clamp(2.25rem,4.6vw,4.75rem)] font-light italic leading-[0.98] tracking-[-0.015em] text-[#271B17]"
              >
                THE TABLE.
              </p>
            </div>

            <div data-act4-cta className="mt-7">
              <button
                ref={ctaBtnRef}
                type="button"
                tabIndex={ctaInteractive || reducedMotion ? 0 : -1}
                aria-hidden={!(ctaInteractive || reducedMotion)}
                onClick={scrollToSectionTwo}
                onPointerMove={handleCtaPointerMove}
                onPointerLeave={handleCtaPointerLeave}
                className="group inline-flex min-h-[46px] cursor-pointer items-center gap-3 rounded-full bg-[#271B17] px-8 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FAF4EE] transition-[background-color,transform] duration-300 ease-out hover:bg-[#A56C4D] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A56C4D]"
              >
                <span>Discover Now</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover:translate-x-[5px]" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Layer 05: Signature Minimal Vertical Scroll Indicator (Desktop Right Edge) */}
      {!reducedMotion && (
        <aside
          aria-label="Story progress"
          className="pointer-events-none absolute right-8 top-1/2 z-20 hidden -translate-y-1/2 lg:block"
        >
          <div ref={railParallaxRef} className="flex items-center gap-4">
            <div className="flex flex-col gap-5 text-right">
              {PROGRESS_STAGES.map((st, idx) => {
                const isActive = idx === activeStage;
                const isPassed = idx < activeStage;
                return (
                  <div key={st.num} className="flex items-center justify-end gap-2.5">
                    <span
                      className={`text-[10px] font-medium uppercase tracking-[0.22em] transition-colors duration-300 ${
                        isActive
                          ? "text-[#271B17]"
                          : isPassed
                          ? "text-[#89796E]"
                          : "text-[#89796E]/45"
                      }`}
                    >
                      {st.label}
                    </span>
                    <span
                      className={`font-mono text-[10px] tabular-nums transition-colors duration-300 ${
                        isActive
                          ? "text-[#A56C4D]"
                          : isPassed
                          ? "text-[#A56C4D]/65"
                          : "text-[#89796E]/40"
                      }`}
                    >
                      {st.num}
                    </span>
                    <span
                      className={`h-1 w-1 rounded-full transition-all duration-300 ${
                        isActive
                          ? "scale-125 bg-[#A56C4D]"
                          : isPassed
                          ? "scale-100 bg-[#271B17]/40"
                          : "scale-75 bg-[#271B17]/15"
                      }`}
                    />
                  </div>
                );
              })}
            </div>

            {/* 1px Vertical Progress Track + Muted Copper Fill */}
            <div className="h-36 w-[1px] overflow-hidden bg-[#271B17]/15">
              <div
                ref={desktopFillRef}
                style={{ transform: "scaleY(0)" }}
                className="h-full w-full origin-top bg-[#A56C4D]"
              />
            </div>
          </div>
        </aside>
      )}

      {/* Bottom Bar: Mobile Compact Progress Indicator + Section Index */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-col gap-2.5">
        {!reducedMotion && (
          <div className="h-[1px] w-full overflow-hidden bg-[#271B17]/15 lg:hidden">
            <div
              ref={mobileFillRef}
              style={{ transform: "scaleX(0)" }}
              className="h-full w-full origin-left bg-[#A56C4D]"
            />
          </div>
        )}

        <div className="flex items-center justify-between gap-4">
          {!reducedMotion ? (
            <div className="flex items-center gap-3.5 lg:hidden">
              {PROGRESS_STAGES.map((st, idx) => (
                <span
                  key={st.num}
                  className={`font-mono text-[10px] uppercase tracking-[0.16em] tabular-nums transition-colors ${
                    idx === activeStage
                      ? "text-[#271B17]"
                      : idx < activeStage
                      ? "text-[#A56C4D]"
                      : "text-[#89796E]/45"
                  }`}
                >
                  {st.num} {st.label}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#89796E]">
              Citrus Nectar · Small Batch 042
            </span>
          )}

          <span className="hidden text-[10px] font-medium uppercase tracking-[0.2em] text-[#89796E] lg:inline-block">
            330 ML · Small Batch 042
          </span>

          <div className="ml-auto flex items-center gap-3.5">
            <span className="hidden h-[1px] w-8 bg-[#271B17]/25 sm:inline-block" />
            <span className="font-mono text-[11px] font-medium tracking-[0.22em] text-[#201915] tabular-nums">
              01 / 10
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
