"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { HeroAnimationState } from "./heroTypes";

interface UseHeroEntranceOptions {
  ready: boolean;
  reducedMotion: boolean;
  containerRef: React.RefObject<HTMLElement | null>;
  bgRef: React.RefObject<HTMLDivElement | null>;
  leftHeadlineRef: React.RefObject<HTMLDivElement | null>;
  rightHeadlineRef: React.RefObject<HTMLDivElement | null>;
  leftAccentRef: React.RefObject<SVGSVGElement | null>;
  rightAccentRef: React.RefObject<SVGSVGElement | null>;
  navRef: React.RefObject<HTMLElement | null>;
  scrollCueRef: React.RefObject<HTMLButtonElement | null>;
  scrollArrowRef: React.RefObject<SVGSVGElement | null>;
  bottomRightRef: React.RefObject<HTMLDivElement | null>;
  animRef: React.MutableRefObject<HeroAnimationState>;
}

/**
 * Synchronized Master GSAP Entrance Timeline
 * - Desktop: Pure (1.43s), Essence (1.45s), Bottle (1.83s), Handwriting (0.92s), Scroll cue (0.65s)
 * - Mobile (<768px): Pure (1.05s), Essence (1.15s), Bottle (1.40s), Handwriting (0.80s), Scroll cue (0.55s), zero blur
 * - Reduced motion: immediately composed static hero, no looping arrow animation
 */
export function useHeroEntrance({
  ready,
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
}: UseHeroEntranceOptions) {
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (!ready) return;
    const container = containerRef.current;
    if (!container) return;

    const isMobile = window.innerWidth < 768;

    const accentPaths = [
      ...(leftAccentRef.current?.querySelectorAll("[data-accent-path]") ?? []),
      ...(rightAccentRef.current?.querySelectorAll("[data-accent-path]") ?? []),
    ] as SVGPathElement[];

    accentPaths.forEach((p) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = reducedMotion ? "0" : `${len}`;
    });

    const ctx = gsap.context(() => {
      if (reducedMotion) {
        if (bgRef.current) gsap.set(bgRef.current, { opacity: 1 });
        if (leftHeadlineRef.current)
          gsap.set(leftHeadlineRef.current, { xPercent: 0, opacity: 1, filter: "none" });
        if (rightHeadlineRef.current)
          gsap.set(rightHeadlineRef.current, { xPercent: 0, opacity: 1, filter: "none" });
        if (navRef.current) gsap.set(navRef.current, { opacity: 1, y: 0 });
        if (scrollCueRef.current) gsap.set(scrollCueRef.current, { opacity: 1, y: 0 });
        if (bottomRightRef.current) gsap.set(bottomRightRef.current, { opacity: 1, y: 0 });

        animRef.current.bottleRise = 1;
        animRef.current.bottleRotY = THREE.MathUtils.degToRad(4);
        animRef.current.bottleRotZ = 0;
        animRef.current.bottleScale = 1;
        animRef.current.shadowOpacity = 0.24;
        animRef.current.highlightSweep = 1;
        animRef.current.interactiveReady = false;
        return;
      }

      if (leftHeadlineRef.current) {
        gsap.set(leftHeadlineRef.current, { xPercent: -140, opacity: 1 });
      }
      if (rightHeadlineRef.current) {
        gsap.set(rightHeadlineRef.current, { xPercent: 140, opacity: 1 });
      }
      if (navRef.current) gsap.set(navRef.current, { opacity: 0, y: -12 });
      if (scrollCueRef.current) gsap.set(scrollCueRef.current, { opacity: 0, y: 8 });
      if (bottomRightRef.current) gsap.set(bottomRightRef.current, { opacity: 0, y: 10 });

      animRef.current.bottleRise = 0;
      animRef.current.bottleRotY = THREE.MathUtils.degToRad(-12);
      animRef.current.bottleRotZ = THREE.MathUtils.degToRad(-3);
      animRef.current.bottleScale = 0.96;
      animRef.current.shadowOpacity = 0;
      animRef.current.highlightSweep = 0;
      animRef.current.interactiveReady = false;

      const pureDur = isMobile ? 1.05 : 1.43;
      const essenceDur = isMobile ? 1.15 : 1.45;
      const bottleDur = isMobile ? 1.4 : 1.83;
      const accentDur = isMobile ? 0.8 : 0.92;
      const cueDur = isMobile ? 0.55 : 0.65;
      const cueStart = isMobile ? 1.45 : 1.85;

      const tl = gsap.timeline({
        defaults: { overwrite: "auto" },
        onComplete: () => {
          if (leftHeadlineRef.current) leftHeadlineRef.current.style.filter = "none";
          if (rightHeadlineRef.current) rightHeadlineRef.current.style.filter = "none";
          animRef.current.interactiveReady = true;
        },
      });

      if (bgRef.current) {
        tl.fromTo(
          bgRef.current,
          { opacity: 0.72 },
          { opacity: 1, duration: 0.3, ease: "power2.out" },
          0.0
        );
      }

      if (leftHeadlineRef.current) {
        const leftEl = leftHeadlineRef.current;
        tl.to(
          leftEl,
          {
            xPercent: 0,
            duration: pureDur,
            ease: "power4.out",
            onUpdate: isMobile
              ? undefined
              : function (this: gsap.core.Tween) {
                  const p = this.progress();
                  const blur = p < 0.78 ? Math.max(0, (1 - p / 0.78) * 2.0) : 0;
                  leftEl.style.filter =
                    blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "none";
                },
          },
          0.12
        );
      }

      if (rightHeadlineRef.current) {
        const rightEl = rightHeadlineRef.current;
        tl.to(
          rightEl,
          {
            xPercent: 0,
            duration: essenceDur,
            ease: "power4.out",
            onUpdate: isMobile
              ? undefined
              : function (this: gsap.core.Tween) {
                  const p = this.progress();
                  const blur = p < 0.78 ? Math.max(0, (1 - p / 0.78) * 2.0) : 0;
                  rightEl.style.filter =
                    blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "none";
                },
          },
          0.2
        );
      }

      tl.to(
        animRef.current,
        {
          bottleRise: 1,
          bottleRotY: THREE.MathUtils.degToRad(4),
          bottleRotZ: 0,
          bottleScale: 1,
          shadowOpacity: 0.24,
          duration: bottleDur,
          ease: "power3.out",
        },
        0.22
      );

      if (accentPaths.length > 0) {
        tl.to(
          accentPaths,
          {
            strokeDashoffset: 0,
            duration: accentDur,
            stagger: isMobile ? 0.1 : 0.14,
            ease: "power2.inOut",
          },
          isMobile ? 0.85 : 1.1
        );
      }

      if (navRef.current) {
        tl.to(
          navRef.current,
          { opacity: 1, y: 0, duration: 0.65, ease: "power3.out" },
          isMobile ? 1.1 : 1.35
        );
      }

      if (bottomRightRef.current) {
        tl.to(
          bottomRightRef.current,
          { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" },
          isMobile ? 1.35 : 1.65
        );
      }

      if (scrollCueRef.current) {
        tl.to(
          scrollCueRef.current,
          { opacity: 1, y: 0, duration: cueDur, ease: "power3.out" },
          cueStart
        );
      }

      // Subtle looping downward arrow motion (+4px, 1.6s, sine.inOut, yoyo)
      if (scrollArrowRef.current) {
        gsap.to(scrollArrowRef.current, {
          y: 4,
          duration: 1.6,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: cueStart + cueDur,
        });
      }

      tl.to(
        animRef.current,
        {
          highlightSweep: 1,
          duration: 0.9,
          ease: "sine.inOut",
        },
        isMobile ? 1.35 : 1.7
      );

      tlRef.current = tl;
      (
        window as unknown as { __oreaHeroTl?: gsap.core.Timeline }
      ).__oreaHeroTl = tl;
    }, containerRef);

    return () => {
      ctx.revert();
      tlRef.current = null;
      delete (window as unknown as { __oreaHeroTl?: gsap.core.Timeline })
        .__oreaHeroTl;
    };
  }, [
    ready,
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
  ]);
}
