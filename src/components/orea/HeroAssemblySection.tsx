"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import type Lenis from "lenis";
import { HeroAssemblyScene } from "@/components/three/HeroAssemblyScene";
import {
  HERO_INITIAL_STATE,
  heroAssemblyState,
} from "@/lib/heroAssemblyState";

gsap.registerPlugin(ScrollTrigger);

const PROGRESS_STAGES = [
  { num: "01", label: "Vessel" },
  { num: "02", label: "Nectar" },
  { num: "03", label: "Label" },
  { num: "04", label: "Finish" },
] as const;

export function HeroAssemblySection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const desktopFillRef = useRef<HTMLDivElement | null>(null);
  const mobileFillRef = useRef<HTMLDivElement | null>(null);
  const ctaRef = useRef<HTMLButtonElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, active: false });

  const [activeStage, setActiveStage] = useState(0);
  const [modelReady, setModelReady] = useState(false);

  const handleModelReady = useCallback(() => {
    setModelReady(true);
  }, []);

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

  // Subtle magnetic CTA interaction within small radius (desktop pointer only)
  const handleCtaPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse" || !ctaRef.current) return;
    const rect = ctaRef.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width * 0.5)) * 0.18;
    const dy = (e.clientY - (rect.top + rect.height * 0.5)) * 0.22;
    const clampedX = Math.max(-7, Math.min(7, dx));
    const clampedY = Math.max(-5, Math.min(5, dy));
    ctaRef.current.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0)`;
  };

  const handleCtaPointerLeave = () => {
    if (!ctaRef.current) return;
    ctaRef.current.style.transform = "translate3d(0px, 0px, 0)";
  };

  // Desktop pointer parallax listener (max ±2° H / ±1° V applied in HeroAssemblyScene)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = section.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      pointerRef.current.x = Math.max(-1, Math.min(1, nx));
      pointerRef.current.y = Math.max(-1, Math.min(1, ny));
      pointerRef.current.active = true;
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };

    section.addEventListener("pointermove", onPointerMove, { passive: true });
    section.addEventListener("pointerleave", onPointerLeave, { passive: true });
    return () => {
      section.removeEventListener("pointermove", onPointerMove);
      section.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  // Synchronized 6-Scene GSAP ScrollTrigger Master Timeline
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      Object.assign(heroAssemblyState, {
        ...HERO_INITIAL_STATE,
        heroOwnsStage: true,
        progress: 1,
        groupRotY: 0,
        groupRotZ: 0,
        bodyOffsetY: 0,
        liquidOffsetY: 0,
        liquidScaleY: 1,
        liquidOpacity: 1,
        liquidWaveProgress: 1,
        labelBezierT: 1,
        sealOffsetY: 0,
        capOffsetY: 0,
        capTwistY: 0,
        capTiltZ: 0,
        shadowOpacity: 0.28,
        parallaxWeight: 0,
      });
      setActiveStage(3);
      return;
    }

    const ctx = gsap.context(() => {
      // Scene 01 Intro masked lines & scroll cue
      const introLines = section.querySelectorAll("[data-intro-line]");
      const scrollCue = section.querySelector("[data-scroll-cue]");

      // Scene 02–05 micro-captions & animated hairline rules
      const s2Wrap = section.querySelector('[data-scene="vessel"]');
      const s2Rule = section.querySelector('[data-rule="vessel"]');
      const s3Wrap = section.querySelector('[data-scene="nectar"]');
      const s3Rule = section.querySelector('[data-rule="nectar"]');
      const s4Wrap = section.querySelector('[data-scene="label"]');
      const s4Rule = section.querySelector('[data-rule="label"]');
      const s5Wrap = section.querySelector('[data-scene="finish"]');
      const s5Rule = section.querySelector('[data-rule="finish"]');

      // Scene 06 Final Hero Reveal wordmark & left masked lines
      const finalWordmark = section.querySelector("[data-final-wordmark]");
      const finalLines = section.querySelectorAll("[data-final-line]");

      // Set exact deterministic initial states (zero blur)
      gsap.set(introLines, { yPercent: 0, opacity: 1 });
      if (scrollCue) gsap.set(scrollCue, { opacity: 1, y: 0 });

      gsap.set([s2Wrap, s3Wrap, s4Wrap, s5Wrap], { opacity: 0, y: 18 });
      gsap.set([s2Rule, s3Rule, s4Rule, s5Rule], {
        scaleX: 0,
        transformOrigin: "left center",
      });

      if (finalWordmark) gsap.set(finalWordmark, { opacity: 0, scale: 0.96 });
      gsap.set(finalLines, { yPercent: 105, opacity: 0 });

      const rig = { ...HERO_INITIAL_STATE };
      Object.assign(heroAssemblyState, rig);

      let lastStage = 0;

      const syncRigToShared = () => {
        heroAssemblyState.groupRotX = rig.groupRotX;
        heroAssemblyState.groupRotY = rig.groupRotY;
        heroAssemblyState.groupRotZ = rig.groupRotZ;
        heroAssemblyState.bodyOffsetY = rig.bodyOffsetY;
        heroAssemblyState.liquidOffsetY = rig.liquidOffsetY;
        heroAssemblyState.liquidScaleY = rig.liquidScaleY;
        heroAssemblyState.liquidOpacity = rig.liquidOpacity;
        heroAssemblyState.liquidWaveProgress = rig.liquidWaveProgress;
        heroAssemblyState.labelBezierT = rig.labelBezierT;
        heroAssemblyState.sealOffsetY = rig.sealOffsetY;
        heroAssemblyState.capOffsetY = rig.capOffsetY;
        heroAssemblyState.capTwistY = rig.capTwistY;
        heroAssemblyState.capTiltZ = rig.capTiltZ;
        heroAssemblyState.shadowOpacity = rig.shadowOpacity;
        heroAssemblyState.parallaxWeight = rig.parallaxWeight;
        heroAssemblyState.rimIntensity = rig.rimIntensity;
        heroAssemblyState.studioLightPhase = rig.studioLightPhase;
      };

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=320%",
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onEnter: () => {
            heroAssemblyState.heroOwnsStage = true;
          },
          onLeave: () => {
            // Atomic handoff: hide Hero bottle and reveal Section 02 persistent bottle
            heroAssemblyState.heroOwnsStage = false;
            heroAssemblyState.progress = 1;
          },
          onEnterBack: () => {
            // Atomic reverse handoff: hide Section 02 bottle and restore Hero assembly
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

            const nextStage = p < 0.26 ? 0 : p < 0.43 ? 1 : p < 0.63 ? 2 : 3;
            if (nextStage !== lastStage) {
              lastStage = nextStage;
              setActiveStage(nextStage);
            }
          },
        },
        onUpdate: syncRigToShared,
      });

      // ──────────────────────────────────────────────────────────────
      // SCENE 01 — THE EXPLODED MASTERPIECE (0% -> 10%)
      // ──────────────────────────────────────────────────────────────
      if (scrollCue) {
        tl.to(scrollCue, { opacity: 0, y: 10, duration: 0.06, ease: "power2.out" }, 0.0);
      }
      tl.to(
        introLines,
        {
          yPercent: -105,
          opacity: 0,
          duration: 0.06,
          stagger: 0.01,
          ease: "power2.in",
        },
        0.06
      );
      tl.to(
        rig,
        {
          groupRotY: -0.28,
          groupRotZ: -0.04,
          studioLightPhase: 0.12,
          duration: 0.10,
          ease: "sine.inOut",
        },
        0.0
      );

      // ──────────────────────────────────────────────────────────────
      // SCENE 02 — THE CRYSTAL VESSEL (10% -> 26%)
      // ──────────────────────────────────────────────────────────────
      tl.to(
        rig,
        {
          bodyOffsetY: 0,
          groupRotY: -0.18,
          groupRotZ: -0.012,
          shadowOpacity: 0.11,
          studioLightPhase: 0.30,
          duration: 0.16,
          ease: "power2.inOut",
        },
        0.10
      );
      if (s2Wrap && s2Rule) {
        tl.to(s2Wrap, { opacity: 1, y: 0, duration: 0.04, ease: "power2.out" }, 0.11)
          .to(s2Rule, { scaleX: 1, duration: 0.05, ease: "power2.out" }, 0.12)
          .to(s2Wrap, { opacity: 0, y: -14, duration: 0.035, ease: "power2.in" }, 0.225);
      }

      // ──────────────────────────────────────────────────────────────
      // SCENE 03 — THE AMBER NECTAR (26% -> 43%)
      // ──────────────────────────────────────────────────────────────
      tl.to(
        rig,
        {
          liquidOffsetY: 0,
          liquidScaleY: 1,
          liquidOpacity: 1,
          duration: 0.13,
          ease: "power2.inOut",
        },
        0.26
      )
        .to(
          rig,
          {
            liquidWaveProgress: 1,
            duration: 0.12,
            ease: "none",
          },
          0.31
        )
        .to(
          rig,
          {
            rimIntensity: 3.35,
            duration: 0.08,
            ease: "sine.inOut",
          },
          0.28
        )
        .to(
          rig,
          {
            rimIntensity: 2.45,
            duration: 0.07,
            ease: "sine.inOut",
          },
          0.36
        )
        .to(
          rig,
          {
            groupRotY: -0.06,
            groupRotZ: 0,
            studioLightPhase: 0.48,
            duration: 0.17,
            ease: "sine.inOut",
          },
          0.26
        );

      if (s3Wrap && s3Rule) {
        tl.to(s3Wrap, { opacity: 1, y: 0, duration: 0.04, ease: "power2.out" }, 0.27)
          .to(s3Rule, { scaleX: 1, duration: 0.05, ease: "power2.out" }, 0.28)
          .to(s3Wrap, { opacity: 0, y: -14, duration: 0.035, ease: "power2.in" }, 0.395);
      }

      // ──────────────────────────────────────────────────────────────
      // SCENE 04 — THE SIGNATURE LABEL (43% -> 63%)
      // ──────────────────────────────────────────────────────────────
      tl.to(
        rig,
        {
          labelBezierT: 1,
          parallaxWeight: 0.25,
          duration: 0.15,
          ease: "power2.inOut",
        },
        0.43
      )
        // Foil specular highlight sweep across ORÉA lettering
        .to(
          rig,
          {
            groupRotY: 0.20,
            studioLightPhase: 0.72,
            duration: 0.12,
            ease: "sine.inOut",
          },
          0.51
        );

      if (s4Wrap && s4Rule) {
        tl.to(s4Wrap, { opacity: 1, y: 0, duration: 0.04, ease: "power2.out" }, 0.44)
          .to(s4Rule, { scaleX: 1, duration: 0.05, ease: "power2.out" }, 0.45)
          .to(s4Wrap, { opacity: 0, y: -14, duration: 0.035, ease: "power2.in" }, 0.595);
      }

      // ──────────────────────────────────────────────────────────────
      // SCENE 05 — THE PRECISION CLOSURE (63% -> 84%)
      // ──────────────────────────────────────────────────────────────
      // Part A — Matte Neck Seal (63% -> 71%)
      tl.to(
        rig,
        {
          sealOffsetY: 0,
          duration: 0.08,
          ease: "power2.inOut",
        },
        0.63
      );

      // Part B — Brushed Rose-Copper Cap (69% -> 84%): align tilt, descend & 270° closing twist
      tl.to(
        rig,
        {
          capTiltZ: 0,
          duration: 0.05,
          ease: "power2.out",
        },
        0.69
      )
        .to(
          rig,
          {
            capOffsetY: 0,
            duration: 0.135,
            ease: "power2.inOut",
          },
          0.69
        )
        .to(
          rig,
          {
            capTwistY: 0,
            duration: 0.12,
            ease: "power2.inOut",
          },
          0.715
        )
        .to(
          rig,
          {
            groupRotY: -0.17,
            studioLightPhase: 0.92,
            duration: 0.21,
            ease: "sine.inOut",
          },
          0.63
        );

      if (s5Wrap && s5Rule) {
        tl.to(s5Wrap, { opacity: 1, y: 0, duration: 0.04, ease: "power2.out" }, 0.64)
          .to(s5Rule, { scaleX: 1, duration: 0.05, ease: "power2.out" }, 0.65)
          .to(s5Wrap, { opacity: 0, y: -14, duration: 0.035, ease: "power2.in" }, 0.805);
      }

      // ──────────────────────────────────────────────────────────────
      // SCENE 06 — THE ICONIC HERO REVEAL (84% -> 100%, hold 96% -> 100%)
      // ──────────────────────────────────────────────────────────────
      // Controlled 20° showcase turn (~0.35 rad: -0.17 -> +0.18 -> 0.0 upright label facing viewer)
      tl.to(
        rig,
        {
          groupRotY: 0.18,
          shadowOpacity: 0.28,
          parallaxWeight: 1.0,
          studioLightPhase: 1.08,
          duration: 0.07,
          ease: "sine.inOut",
        },
        0.84
      ).to(
        rig,
        {
          groupRotY: 0.0,
          duration: 0.05,
          ease: "power2.out",
        },
        0.91
      );

      if (finalWordmark) {
        tl.to(
          finalWordmark,
          {
            opacity: 1,
            scale: 1,
            duration: 0.09,
            ease: "power2.out",
          },
          0.85
        );
      }
      tl.to(
        finalLines,
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.08,
          stagger: 0.015,
          ease: "power2.out",
        },
        0.87
      );

      // Hold final print-campaign hero composition (96% -> 100%) before unpinning into Section 02
      tl.to({}, { duration: 0.04 }, 0.96);
    }, sectionRef);

    // Sync initial ownership on mid-scroll refresh or browser history restoration
    const syncAfterRefresh = () => {
      ScrollTrigger.refresh();
      const st = ScrollTrigger.getAll().find((t) => t.trigger === section);
      if (st) {
        heroAssemblyState.heroOwnsStage = st.isActive || st.progress < 0.999;
      }
    };
    const rafId = requestAnimationFrame(syncAfterRefresh);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(syncAfterRefresh);
    }

    return () => {
      cancelAnimationFrame(rafId);
      ctx.revert();
      heroAssemblyState.heroOwnsStage = false;
    };
  }, []);

  return (
    <section
      id="sec-hero"
      ref={sectionRef}
      style={{
        background:
          "radial-gradient(ellipse 68% 62% at 50% 48%, #FFFBF7 0%, #FAF4EE 58%, #F4EAE0 100%)",
      }}
      className="relative flex h-[100svh] w-full flex-col justify-between overflow-hidden px-6 pt-24 pb-[max(2rem,env(safe-area-inset-bottom))] antialiased md:px-10 md:pt-24 md:pb-10"
    >
      {/* Minimal Porcelain Loading Veil (prevents layout shift until GLB is ready) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-40 flex items-center justify-center bg-[#FAF4EE] transition-opacity duration-500 ${
          modelReady ? "opacity-0" : "opacity-100"
        }`}
      >
        <span className="font-serif text-sm tracking-[0.34em] text-[#5A1F2A]/70">
          ORÉA
        </span>
      </div>

      {/* Giant High-Contrast Editorial Serif Wordmark BEHIND the 3D Bottle (Scene 06) */}
      <div
        aria-hidden="true"
        data-final-wordmark
        className="pointer-events-none absolute inset-0 z-10 flex select-none items-center justify-center will-change-[opacity,transform]"
      >
        <span className="w-full text-center font-serif text-[clamp(7.5rem,23vw,22rem)] font-light leading-[0.82] tracking-[0.04em] text-[#1F1512]/90">
          ORÉA
        </span>
      </div>

      {/* Razor-Sharp, Zero-Blur Native Real-Time 3D Assembly Canvas */}
      <div className="pointer-events-none absolute inset-0 z-20 h-full w-full">
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0.2, 10.5], fov: 32, near: 0.1, far: 100 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.06,
          }}
        >
          <Suspense fallback={null}>
            <HeroAssemblyScene
              pointerRef={pointerRef}
              onReady={handleModelReady}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* Top Metadata Row */}
      <div className="relative z-30 mx-auto flex w-full max-w-[1440px] items-center justify-between">
        <span className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#6E5D55]">
          Botanical Elixirs · Small-Batch Atelier
        </span>
        <span className="hidden border border-[#E2D6CA] bg-[#FAF4EE]/75 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-[#1F1512] sm:inline-block">
          Zero-Proof · Cold-Pressed
        </span>
      </div>

      {/* Left-Aligned Editorial Copy Stage (Strictly clear of the central bottle) */}
      <div className="pointer-events-none relative z-30 mx-auto my-auto flex w-full max-w-[1440px] items-center">
        <div className="relative w-full max-w-[270px] sm:max-w-[300px]">
          {/* SCENE 01 INTRO COPY (0% -> 10%) */}
          <div className="flex flex-col">
            <div className="overflow-hidden">
              <p
                data-intro-line
                className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#5A1F2A]"
              >
                The Art of ORÉA
              </p>
            </div>
            <div className="mt-3 overflow-hidden">
              <h1
                data-intro-line
                className="font-serif text-[clamp(2.4rem,4.2vw,3.75rem)] font-light leading-[0.98] text-[#1F1512]"
              >
                Every detail.
              </h1>
            </div>
            <div className="overflow-hidden">
              <p
                data-intro-line
                className="font-serif text-[clamp(2.4rem,4.2vw,3.75rem)] font-light italic leading-[1.02] text-[#1F1512]"
              >
                Considered.
              </p>
            </div>
            <div className="mt-4 overflow-hidden">
              <p
                data-intro-line
                className="text-xs leading-relaxed text-[#6E5D55] sm:text-[13px]"
              >
                Scroll to discover what makes ORÉA.
              </p>
            </div>
          </div>

          {/* SCENE 02 MICRO-TYPOGRAPHY (10% -> 26%) */}
          <div
            data-scene="vessel"
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 will-change-[opacity,transform]"
          >
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-[#5A1F2A] tabular-nums">
              01 / The Vessel
            </p>
            <div
              data-rule="vessel"
              className="my-3 h-[1px] w-14 bg-[#B87352] will-change-transform"
            />
            <p className="font-serif text-2xl font-light leading-snug text-[#1F1512] md:text-3xl">
              Clarity in every curve.
            </p>
          </div>

          {/* SCENE 03 MICRO-TYPOGRAPHY (26% -> 43%) */}
          <div
            data-scene="nectar"
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 will-change-[opacity,transform]"
          >
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-[#5A1F2A] tabular-nums">
              02 / The Nectar
            </p>
            <div
              data-rule="nectar"
              className="my-3 h-[1px] w-14 bg-[#B87352] will-change-transform"
            />
            <p className="font-serif text-2xl font-light leading-snug text-[#1F1512] md:text-3xl">
              Golden citrus. Perfectly composed.
            </p>
          </div>

          {/* SCENE 04 MICRO-TYPOGRAPHY (43% -> 63%) */}
          <div
            data-scene="label"
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 will-change-[opacity,transform]"
          >
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-[#5A1F2A] tabular-nums">
              03 / The Signature
            </p>
            <div
              data-rule="label"
              className="my-3 h-[1px] w-14 bg-[#B87352] will-change-transform"
            />
            <p className="font-serif text-2xl font-light leading-snug text-[#1F1512] md:text-3xl">
              An unmistakable impression.
            </p>
          </div>

          {/* SCENE 05 MICRO-TYPOGRAPHY (63% -> 84%) */}
          <div
            data-scene="finish"
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 will-change-[opacity,transform]"
          >
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-[#5A1F2A] tabular-nums">
              04 / The Finish
            </p>
            <div
              data-rule="finish"
              className="my-3 h-[1px] w-14 bg-[#B87352] will-change-transform"
            />
            <p className="font-serif text-2xl font-light leading-snug text-[#1F1512] md:text-3xl">
              Sealed with precision.
            </p>
          </div>

          {/* SCENE 06 FINAL HERO EDITORIAL CONTENT (84% -> 100%) */}
          <div className="pointer-events-auto absolute inset-x-0 top-1/2 -translate-y-1/2">
            <div className="overflow-hidden">
              <p
                data-final-line
                className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#5A1F2A]"
              >
                Citrus Nectar
              </p>
            </div>
            <div className="mt-2.5 overflow-hidden">
              <h2
                data-final-line
                className="font-serif text-[clamp(2.2rem,3.6vw,3.35rem)] font-light leading-[0.98] text-[#1F1512]"
              >
                Taste,
              </h2>
            </div>
            <div className="overflow-hidden">
              <p
                data-final-line
                className="font-serif text-[clamp(2.2rem,3.6vw,3.35rem)] font-light italic leading-[1.02] text-[#1F1512]"
              >
                Considered.
              </p>
            </div>
            <div className="mt-3 overflow-hidden">
              <p
                data-final-line
                className="text-xs leading-relaxed text-[#6E5D55] sm:text-[13px]"
              >
                A golden expression of citrus.
              </p>
            </div>
            <div className="mt-6 overflow-hidden pt-1">
              <div data-final-line>
                <button
                  ref={ctaRef}
                  type="button"
                  onClick={scrollToPour}
                  onPointerMove={handleCtaPointerMove}
                  onPointerLeave={handleCtaPointerLeave}
                  className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#1F1512] bg-[#1F1512] px-7 py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-[#FAF4EE] transition-[background-color,border-color,transform] duration-300 ease-out hover:border-[#5A1F2A] hover:bg-[#5A1F2A] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5A1F2A]"
                >
                  <span>Discover Now</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover:translate-x-[3px] group-hover:-translate-y-[3px]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop Right-Edge Editorial Vertical Progress Rail */}
      <aside
        aria-label="Assembly progress"
        className="pointer-events-none absolute right-8 top-1/2 z-30 hidden -translate-y-1/2 items-center gap-4 lg:flex"
      >
        <div className="flex flex-col gap-5 text-right">
          {PROGRESS_STAGES.map((st, idx) => {
            const isActive = idx === activeStage;
            const isPassed = idx < activeStage;
            return (
              <div
                key={st.num}
                className="flex items-center justify-end gap-2.5 transition-opacity duration-300"
              >
                <span
                  className={`text-[10px] font-medium uppercase tracking-[0.2em] transition-colors duration-300 ${
                    isActive
                      ? "text-[#1F1512]"
                      : isPassed
                      ? "text-[#5A1F2A]/75"
                      : "text-[#6E5D55]/45"
                  }`}
                >
                  {st.label}
                </span>
                <span
                  className={`font-mono text-[10px] tabular-nums transition-colors duration-300 ${
                    isActive
                      ? "text-[#5A1F2A]"
                      : isPassed
                      ? "text-[#B87352]"
                      : "text-[#6E5D55]/45"
                  }`}
                >
                  {st.num}
                </span>
                <span
                  className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${
                    isActive
                      ? "scale-100 bg-[#5A1F2A]"
                      : isPassed
                      ? "scale-75 bg-[#B87352]/70"
                      : "scale-50 bg-[#1F1512]/20"
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Thin Vertical Progress Track + Animated Copper/Crimson Fill */}
        <div className="h-36 w-[1px] overflow-hidden bg-[#1F1512]/15">
          <div
            ref={desktopFillRef}
            style={{ transform: "scaleY(0)" }}
            className="h-full w-full origin-top bg-[#B87352] will-change-transform"
          />
        </div>
      </aside>

      {/* Bottom Bar: Mobile Compact Progress + Desktop Scroll Cue & 01 / 06 Index */}
      <div className="relative z-30 mx-auto flex w-full max-w-[1440px] flex-col gap-3">
        {/* Mobile Horizontal Progress Track */}
        <div className="h-[1px] w-full overflow-hidden bg-[#1F1512]/15 lg:hidden">
          <div
            ref={mobileFillRef}
            style={{ transform: "scaleX(0)" }}
            className="h-full w-full origin-left bg-[#B87352] will-change-transform"
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          {/* Mobile Compact Stage Labels */}
          <div className="flex items-center gap-4 lg:hidden">
            {PROGRESS_STAGES.map((st, idx) => (
              <span
                key={st.num}
                className={`text-[10px] font-medium uppercase tracking-[0.16em] tabular-nums transition-colors ${
                  idx === activeStage
                    ? "text-[#1F1512]"
                    : idx < activeStage
                    ? "text-[#B87352]"
                    : "text-[#6E5D55]/45"
                }`}
              >
                {st.num} {st.label}
              </span>
            ))}
          </div>

          {/* Desktop Left Spec Caption */}
          <span className="hidden text-[10px] font-medium uppercase tracking-[0.2em] text-[#6E5D55] lg:inline-block">
            330 ML · Architectural Crystal Flacon
          </span>

          {/* Right: Intro "SCROLL TO ASSEMBLE ↓" Cue + 01 / 06 Index */}
          <div className="ml-auto flex items-center gap-4">
            <span
              data-scroll-cue
              className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#5A1F2A] will-change-[opacity,transform]"
            >
              Scroll to Assemble ↓
            </span>
            <span className="hidden h-[1px] w-8 bg-[#1F1512]/30 sm:inline-block" />
            <span className="font-mono text-[11px] font-medium tracking-[0.22em] text-[#1F1512] tabular-nums">
              01 / 06
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
