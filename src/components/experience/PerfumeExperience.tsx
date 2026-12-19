"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HeroAnimationState } from "@/components/hero/heroTypes";
import { HeroNavigation } from "@/components/hero/HeroNavigation";
import { HeroCanvas } from "@/components/hero/HeroCanvas";
import {
  HeroLeftTypography,
  HeroRightTypography,
} from "@/components/hero/HeroTypography";
import { HeroAccents } from "@/components/hero/HeroAccents";
import { useHeroEntrance } from "@/components/hero/useHeroEntrance";
import { useHeroInteraction } from "@/components/hero/useHeroInteraction";
import { AnatomyAnnotations } from "@/components/experience/AnatomyAnnotations";
import {
  FragranceArcBackdrop,
  FragranceArcUI,
} from "@/components/experience/FragranceArcOverlay";
import { EssenceWithinOverlay } from "@/components/experience/EssenceWithinOverlay";
import { WearTheMomentSection } from "@/components/experience/WearTheMomentSection";
import {
  PARFUM_COLLECTION,
  ParfumId,
} from "@/data/products/parfumCollection";
import { useCarouselController } from "@/components/experience/useCarouselController";
import { LiquidGlassPreloader } from "@/components/preloader/LiquidGlassPreloader";
import { useCart } from "@/context/CartContext";
import { smoothstep } from "./arcMath";

gsap.registerPlugin(ScrollTrigger);

/** Continuous master scroll splits: S01+02 (0..0.29), S03 (0.29..0.44), S04 (0.44..0.74), S05 (0.74..1.0) */
const S12_END = 0.29;
const S3_END = 0.44;
const S4_END = 0.74;

interface PerfumeExperienceProps {
  onDiscoverInCollection?: (id: ParfumId) => void;
  onActiveFragranceChange?: (id: ParfumId) => void;
  onOpenQuiz?: () => void;
}

export function PerfumeExperience({
  onDiscoverInCollection,
  onActiveFragranceChange,
  onOpenQuiz,
}: PerfumeExperienceProps = {}) {
  const containerRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const anatomyBgRef = useRef<HTMLDivElement>(null);
  const arcBgRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const leftHeadlineRef = useRef<HTMLDivElement>(null);
  const rightHeadlineRef = useRef<HTMLDivElement>(null);
  const leftParallaxRef = useRef<HTMLDivElement>(null);
  const rightParallaxRef = useRef<HTMLDivElement>(null);
  const leftScrollRef = useRef<HTMLDivElement>(null);
  const rightScrollRef = useRef<HTMLDivElement>(null);
  const leftAccentRef = useRef<SVGSVGElement>(null);
  const rightAccentRef = useRef<SVGSVGElement>(null);
  const accentsWrapRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLButtonElement>(null);
  const scrollCueScrollRef = useRef<HTMLDivElement>(null);
  const scrollArrowRef = useRef<SVGSVGElement>(null);
  const bottomRightRef = useRef<HTMLDivElement>(null);
  const chapterLabelRef = useRef<HTMLSpanElement>(null);
  const sectionHeadingRef = useRef<HTMLDivElement>(null);

  const [fontsReady, setFontsReady] = useState(false);
  const [bottleReady, setBottleReady] = useState(false);
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [loadAdditional, setLoadAdditional] = useState(false);
  const [loadBotanicals, setLoadBotanicals] = useState(false);
  const [isDarkWorld, setIsDarkWorld] = useState(false);
  const [isCampaignDark, setIsCampaignDark] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const lastSyncedIdxRef = useRef(0);
  const { addItem } = useCart();

  const animRef = useRef<HeroAnimationState>({
    bottleRise: 0,
    bottleRotY: THREE.MathUtils.degToRad(-12),
    bottleRotZ: THREE.MathUtils.degToRad(-3),
    bottleScale: 0.96,
    shadowOpacity: 0,
    highlightSweep: 0,
    pointerX: 0,
    pointerY: 0,
    clientX: 0,
    clientY: 0,
    pointerInside: false,
    interactiveReady: false,
    masterProgress: 0,
    scrollProgress: 0,
    s3Progress: 0,
    s4Progress: 0,
    s5Progress: 0,
    s4SelectedIndex: 0,
    sprayEmitterWorld: [0, 0.4, 0.08],
    sprayNozzleScreen: { x: 0, y: 0, visible: false },
    manualSprayBurstAge: -1,
    manualNozzlePress: 0,
    hoveredNote: null,
    noteAnchors: {
      top: { x: 0, y: 0, visible: false },
      heart: { x: 0, y: 0, visible: false },
      base: { x: 0, y: 0, visible: false },
    },
    carouselManualOffset: 0,
    carouselIndex: 0,
    carouselTargetIndex: 0,
    carouselActiveIndex: 0,
    carouselLockedFragranceId: "signature",
    carouselInteractionMode: "INTRO",
    isCarouselDragging: false,
    isCarouselSnapping: false,
    isSelectionLocked: false,
    isManuallyLocked: false,
    isScrollCaptured: false,
    carouselAutoSpeed: 0,
    carouselResumeAt: 0,
    carouselLastScrollAt: 0,
    carouselTouchHold: false,
    carouselFocusHold: false,
    hasInteractedCarousel: false,
    selectionConfirmTick: 0,
    hoveredBottleIndex: null,
    hoveredLocalX: 0,
    hoveredLocalY: 0,
    signatureUuid: "",
    carouselBounds: {},
    hoveredPart: null,
    anchors: {
      cap: { x: 0, y: 0, visible: false },
      atomizer: { x: 0, y: 0, visible: false },
      pump: { x: 0, y: 0, visible: false },
      vessel: { x: 0, y: 0, visible: false },
      fragrance: { x: 0, y: 0, visible: false },
    },
  });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);

    let active = true;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (active) setFontsReady(true);
      });
    } else {
      setFontsReady(true);
    }

    const fallbackTimer = setTimeout(() => {
      if (active) {
        setFontsReady(true);
        setBottleReady(true);
      }
    }, 1800);

    return () => {
      active = false;
      clearTimeout(fallbackTimer);
      mq.removeEventListener("change", onChange);
    };
  }, []);

  const handleBottleReady = useCallback(() => {
    setBottleReady(true);
  }, []);

  const isAssetsReady = fontsReady && bottleReady;
  const criticalProgress =
    (fontsReady ? 0.45 : 0.15) + (bottleReady ? 0.55 : 0.0);
  const isReady = isAssetsReady && preloaderDone;

  useEffect(() => {
    if (!isReady) return;
    const t1 = setTimeout(() => setLoadAdditional(true), 600);
    const t2 = setTimeout(() => setLoadBotanicals(true), 1200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [isReady]);

  // Initial page-load 3-direction Hero Arrival (desktop + responsive mobile timing)
  useHeroEntrance({
    ready: isReady,
    reducedMotion,
    containerRef,
    bgRef,
    leftHeadlineRef,
    rightHeadlineRef,
    leftAccentRef,
    rightAccentRef,
    navRef,
    scrollCueRef,
    scrollArrowRef,
    bottomRightRef,
    animRef,
  });

  // Post-arrival damped desktop pointer interaction (automatically disabled on touch-only devices)
  useHeroInteraction({
    containerRef,
    leftParallaxRef,
    rightParallaxRef,
    animRef,
    reducedMotion,
  });

  // Authoritative Section 03 carousel controller (drag, swipe, trackpad, click/tap, arrows, lock, Explore -> S04)
  const {
    stepCarousel,
    selectByIndex,
    exploreActiveFragrance,
    handleScrollProgress,
  } =
    useCarouselController({
      containerRef,
      animRef,
      s3EndProgress: S3_END,
      reducedMotion,
      onActiveFragranceChange,
    });

  // Latest scroll-intent handler (read inside the single master ScrollTrigger onUpdate)
  const scrollIntentRef = useRef(handleScrollProgress);
  scrollIntentRef.current = handleScrollProgress;

  // Expose deterministic quiz -> Section 04 handoff bridge
  useEffect(() => {
    const w = window as unknown as {
      __oreaSelectAndExplore?: (id: ParfumId) => void;
    };
    w.__oreaSelectAndExplore = (id: ParfumId) => {
      const idx = PARFUM_COLLECTION.findIndex((p) => p.id === id);
      const safeIdx = idx >= 0 ? idx : 0;
      const st = animRef.current;
      st.carouselActiveIndex = safeIdx;
      st.carouselTargetIndex = safeIdx;
      st.carouselIndex = safeIdx;
      st.s4SelectedIndex = safeIdx;
      st.carouselLockedFragranceId = id;
      st.isSelectionLocked = true;
      st.isManuallyLocked = true;
      st.isScrollCaptured = false;
      selectByIndex(safeIdx, 0.2);
      exploreActiveFragrance();
    };
    return () => {
      delete w.__oreaSelectAndExplore;
    };
  }, [exploreActiveFragrance, selectByIndex]);

  // ONE continuous master ScrollTrigger across Sections 01, 02, and 03
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let lastW = window.innerWidth;
    let lastH = window.innerHeight;

    const ctx = gsap.context(() => {
      const st = ScrollTrigger.create({
        id: "orea-master",
        refreshPriority: 100,
        trigger: el,
        start: "top top",
        end: () => (window.innerWidth < 768 ? "+=1240%" : "+=1680%"),
        pin: true,
        scrub: 0.65,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const mp = self.progress;
          const p = Math.min(1, Math.max(0, mp / S12_END));
          const s3 = Math.min(
            1,
            Math.max(0, (mp - S12_END) / (S3_END - S12_END))
          );
          const s4 = Math.min(
            1,
            Math.max(0, (mp - S3_END) / (S4_END - S3_END))
          );
          const s5 = Math.min(1, Math.max(0, (mp - S4_END) / (1 - S4_END)));

          // Resolve + freeze the centered fragrance BEFORE new progress reaches the 3D scene
          scrollIntentRef.current(animRef.current.s3Progress, s3, s4);

          animRef.current.masterProgress = mp;
          animRef.current.scrollProgress = p;
          animRef.current.s3Progress = s3;
          animRef.current.s4Progress = s4;
          animRef.current.s5Progress = s5;

          if (mp > 0.08) setLoadAdditional(true);
          if (mp > 0.25) setLoadBotanicals(true);

          if (
            onActiveFragranceChange &&
            animRef.current.s4SelectedIndex !== lastSyncedIdxRef.current
          ) {
            lastSyncedIdxRef.current = animRef.current.s4SelectedIndex;
            const activeDef =
              PARFUM_COLLECTION[animRef.current.s4SelectedIndex] ??
              PARFUM_COLLECTION[0];
            onActiveFragranceChange(activeDef.id);
          }

          // Fade bottom-center "Scroll down ↓" out within the first 5% of hero scroll
          if (scrollCueScrollRef.current) {
            const cueOut = smoothstep(0.0, 0.05, p);
            const cueOp = 1 - cueOut;
            scrollCueScrollRef.current.style.opacity = cueOp.toFixed(3);
            scrollCueScrollRef.current.style.pointerEvents =
              cueOp > 0.15 ? "auto" : "none";
          }

          // Phase 01 (0% -> 15% of S12): Hero typography exits in opposite directions
          const exitT = smoothstep(0.0, 0.15, p);
          if (leftScrollRef.current) {
            leftScrollRef.current.style.transform = `translate3d(${(
              -exitT * 135
            ).toFixed(2)}%, 0, 0)`;
            leftScrollRef.current.style.opacity = (1 - exitT).toFixed(3);
          }
          if (rightScrollRef.current) {
            rightScrollRef.current.style.transform = `translate3d(${(
              exitT * 135
            ).toFixed(2)}%, 0, 0)`;
            rightScrollRef.current.style.opacity = (1 - exitT).toFixed(3);
          }
          if (accentsWrapRef.current) {
            accentsWrapRef.current.style.opacity = (
              1 - smoothstep(0.0, 0.12, p)
            ).toFixed(3);
          }

          // Seamless studio backdrop transitions
          if (anatomyBgRef.current) {
            const s2Op =
              smoothstep(0.15, 0.26, p) * (1 - smoothstep(0.0, 0.22, s3));
            anatomyBgRef.current.style.opacity = s2Op.toFixed(3);
          }
          if (arcBgRef.current) {
            arcBgRef.current.style.opacity = smoothstep(0.0, 0.22, s3).toFixed(
              3
            );
          }

          if (chapterLabelRef.current) {
            chapterLabelRef.current.textContent =
              s3 > 0.05 ? "03 / 07" : p >= 0.2 ? "02 / 07" : "01 / 07";
          }
          if (bottomRightRef.current && mp > 0.05) {
            const hideInS3 = 1 - smoothstep(0.38, 0.48, s3);
            bottomRightRef.current.style.opacity = hideInS3.toFixed(3);
          }
        },
      });

      (
        window as unknown as {
          __oreaAnatomyST?: ScrollTrigger;
          __oreaAnimRef?: React.MutableRefObject<HeroAnimationState>;
        }
      ).__oreaAnatomyST = st;
      (
        window as unknown as {
          __oreaAnimRef?: React.MutableRefObject<HeroAnimationState>;
        }
      ).__oreaAnimRef = animRef;
    }, containerRef);

    // Guard against mobile address-bar toolbar height jitters (<90px with same width)
    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w !== lastW || Math.abs(h - lastH) > 90) {
        lastW = w;
        lastH = h;
        ScrollTrigger.refresh();
      }
    };
    const onOrient = () => {
      lastW = window.innerWidth;
      lastH = window.innerHeight;
      setTimeout(() => ScrollTrigger.refresh(), 120);
    };

    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onOrient);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onOrient);
      delete (window as unknown as { __oreaAnatomyST?: ScrollTrigger })
        .__oreaAnatomyST;
      delete (
        window as unknown as {
          __oreaAnimRef?: React.MutableRefObject<HeroAnimationState>;
        }
      ).__oreaAnimRef;
      ctx.revert();
    };
  }, []);

  const handleExploreActive = useCallback(
    (index: number) => {
      const def = PARFUM_COLLECTION[index] ?? PARFUM_COLLECTION[0];
      onActiveFragranceChange?.(def.id);
      if (onDiscoverInCollection) {
        onDiscoverInCollection(def.id);
        return;
      }
      addItem({
        id: `orea-${def.id}-edp`,
        name: def.name,
        subtitle: `Eau de Parfum · ${def.volume}`,
        price: def.price,
      });
    },
    [addItem, onDiscoverInCollection, onActiveFragranceChange]
  );

  // Clicking "Scroll down ↓" smoothly advances into Section 02 (Center Lock / Inside ORÉA)
  const handleScrollDownClick = useCallback(() => {
    const st = (
      window as unknown as { __oreaAnatomyST?: ScrollTrigger }
    ).__oreaAnatomyST;
    if (!st) return;
    const targetY = st.start + (st.end - st.start) * (S12_END * 0.34);
    const lenis = (
      window as unknown as {
        __solisLenis?: { scrollTo: (y: number, opts?: object) => void };
      }
    ).__solisLenis;
    if (lenis) {
      lenis.scrollTo(targetY, { duration: 1.4 });
    } else {
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  }, []);

  return (
    <section
      id="hero"
      ref={containerRef}
      className="relative isolate z-10 h-[100svh] w-full overflow-hidden bg-[#F8F6F0] text-[#171613] [touch-action:pan-y]"
      style={{
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}
    >
      {/* Layer 01: Continuous Studio Backdrop */}
      <div
        ref={bgRef}
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "linear-gradient(155deg, #F8F6F0 0%, #F3F0E9 54%, #EEE8DE 100%)",
        }}
        aria-hidden="true"
      >
        <div
          ref={anatomyBgRef}
          className="absolute inset-0 opacity-0"
          style={{
            background:
              "radial-gradient(circle at 50% 48%, #F7F4ED 0%, #F1EDE4 64%, #EAE4D8 100%)",
          }}
        />
        <div
          ref={arcBgRef}
          className="absolute inset-0 opacity-0"
          style={{
            background:
              "radial-gradient(circle at 50% 42%, #FAF6F0 0%, #F6F1E9 64%, #EFE8DD 100%)",
          }}
        />

        {/* Layer 02: Soft upper-left architectural daylight */}
        <div
          className="absolute -left-[12%] -top-[18%] h-[115%] w-[68%] opacity-[0.36] [animation:oreaShadowDrift_26s_ease-in-out_infinite_alternate]"
          style={{
            background:
              "linear-gradient(122deg, rgba(255,253,248,0.8) 0%, rgba(243,240,233,0.10) 48%, rgba(196,184,166,0.22) 64%, rgba(238,232,222,0) 88%)",
            transform: "skewX(-12deg)",
          }}
        />
        <div
          className="absolute right-0 top-0 h-full w-[42%] opacity-[0.28]"
          style={{
            background:
              "linear-gradient(245deg, rgba(206,195,179,0.28) 0%, rgba(243,240,233,0) 70%)",
          }}
        />
        <div
          className="absolute left-1/2 top-[76%] h-[180px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.20]"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(226,174,98,0.42) 0%, rgba(226,174,98,0) 72%)",
          }}
        />
      </div>

      {/* Section 03 Burgundy Circular Graphic + Curved Serif SVG (z-10) */}
      <FragranceArcBackdrop animRef={animRef} />

      {/* Layer 03: Left Massive "Pure" Headline (No CTA button) */}
      <HeroLeftTypography
        leftRef={leftHeadlineRef}
        leftParallaxRef={leftParallaxRef}
        leftScrollRef={leftScrollRef}
      />

      {/* Layer 04 & 05: Single Persistent Transparent 3D WebGL Canvas */}
      <HeroCanvas
        animRef={animRef}
        onBottleReady={handleBottleReady}
        reducedMotion={reducedMotion}
        loadAdditionalFragrances={loadAdditional}
        loadBotanicals={loadBotanicals}
      />

      {/* Layer 06: Right Massive "Essence" Headline */}
      <HeroRightTypography
        rightRef={rightHeadlineRef}
        rightParallaxRef={rightParallaxRef}
        rightScrollRef={rightScrollRef}
      />

      {/* Layer 07: Handwritten Champagne-Gold SVG Accents */}
      <div
        ref={accentsWrapRef}
        className="pointer-events-none absolute inset-0 z-30"
      >
        <HeroAccents
          leftAccentRef={leftAccentRef}
          rightAccentRef={rightAccentRef}
        />
      </div>

      {/* Section 02: 3D-Projected Technical SVG Leader Lines & Interactive Annotations */}
      <AnatomyAnnotations
        animRef={animRef}
        sectionHeadingRef={sectionHeadingRef}
      />

      {/* Section 03: Minimal Editorial UI + Active Fragrance Controls + Hover Cursor Pill */}
      <FragranceArcUI
        animRef={animRef}
        onStepCarousel={stepCarousel}
        onExploreActive={exploreActiveFragrance}
        onOpenQuiz={onOpenQuiz}
      />

      {/* Section 04: The Essence Within — Dynamic 7-World Backdrop, Mist Veil, Notes & Beauty Headline */}
      <EssenceWithinOverlay
        animRef={animRef}
        onDarkWorldChange={setIsDarkWorld}
      />

      {/* Section 05: Wear the Moment — Horizontal Editorial Lifestyle Campaign */}
      <WearTheMomentSection
        animRef={animRef}
        reducedMotion={reducedMotion}
        onDiscoverFragrance={handleExploreActive}
        onCampaignDarkChange={setIsCampaignDark}
      />

      {/* Layer 08: Minimal Transparent Top Navigation (auto-adapts to dark worlds) */}
      <HeroNavigation
        navRef={navRef}
        isDark={isDarkWorld || isCampaignDark}
        onOpenQuiz={onOpenQuiz}
      />

      {/* Feature 01: Liquid Glass Preloader (first visit only; never blocks restored scroll) */}
      <LiquidGlassPreloader
        progress={criticalProgress}
        isAssetsReady={isAssetsReady}
        onComplete={() => setPreloaderDone(true)}
      />

      {/* Layer 08: Minimal Bottom-Center "Scroll down ↓" Indicator (no background, no border, no pill) */}
      <div
        ref={scrollCueScrollRef}
        className="absolute left-1/2 z-40 -translate-x-1/2"
        style={{
          bottom: "max(20px, env(safe-area-inset-bottom))",
        }}
      >
        <button
          ref={scrollCueRef}
          type="button"
          onClick={handleScrollDownClick}
          aria-label="Scroll down to explore ORÉA construction"
          className="flex min-h-[44px] flex-col items-center justify-center gap-[6px] bg-transparent px-3 text-[11.5px] font-normal tracking-[0.12em] text-[#48443F] opacity-0 transition-colors hover:text-[#171613] focus:outline-none focus-visible:underline"
        >
          <span>Scroll down</span>
          <svg
            ref={scrollArrowRef}
            width="11"
            height="13"
            viewBox="0 0 11 13"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M5.5 1V11.5M5.5 11.5L1.5 7.5M5.5 11.5L9.5 7.5"
              stroke="currentColor"
              strokeWidth="1.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {/* Layer 08: Bottom-Right Minimal Chapter Indicator */}
      <div
        ref={bottomRightRef}
        className="absolute right-[5vw] z-40 flex items-center gap-3 opacity-0 md:right-[4vw]"
        style={{
          bottom: "max(24px, env(safe-area-inset-bottom))",
        }}
      >
        <span
          ref={chapterLabelRef}
          className="text-[11px] font-medium tracking-[0.2em] text-[#171613]/70"
        >
          01 / 07
        </span>
        <span
          aria-hidden="true"
          className="relative hidden h-6 w-px overflow-hidden bg-[#171613]/18 md:inline-block"
        >
          <span className="absolute left-0 top-0 h-2.5 w-full bg-[#B58A48] [animation:oreaScrollPulse_2.4s_ease-in-out_infinite]" />
        </span>
      </div>

    </section>
  );
}
