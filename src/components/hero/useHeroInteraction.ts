"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { HeroAnimationState } from "./heroTypes";

interface UseHeroInteractionOptions {
  containerRef: React.RefObject<HTMLElement | null>;
  leftParallaxRef: React.RefObject<HTMLDivElement | null>;
  rightParallaxRef: React.RefObject<HTMLDivElement | null>;
  animRef: React.MutableRefObject<HeroAnimationState>;
  reducedMotion: boolean;
}

/**
 * Restrained desktop pointer interaction after the 2.60s arrival completes:
 * - Updates animRef pointerX / pointerY for SignatureBottle (±5° H, ±2° V)
 * - Drives opposing 4–8px parallax on "Pure" & "Essence" via dedicated wrapper refs
 *   so arrival GSAP transforms are never overwritten.
 */
export function useHeroInteraction({
  containerRef,
  leftParallaxRef,
  rightParallaxRef,
  animRef,
  reducedMotion,
}: UseHeroInteractionOptions) {
  useEffect(() => {
    if (reducedMotion) return;
    const container = containerRef.current;
    if (!container) return;

    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    if (isTouch) return;

    const onMove = (e: PointerEvent) => {
      if (!animRef.current.interactiveReady) return;
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;

      animRef.current.pointerX = Math.max(-1, Math.min(1, nx));
      animRef.current.pointerY = Math.max(-1, Math.min(1, ny));

      if (leftParallaxRef.current) {
        gsap.to(leftParallaxRef.current, {
          x: -nx * 7,
          y: -ny * 4,
          duration: 0.9,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
      if (rightParallaxRef.current) {
        gsap.to(rightParallaxRef.current, {
          x: nx * 7,
          y: ny * 4,
          duration: 0.9,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
    };

    const onLeave = () => {
      animRef.current.pointerX = 0;
      animRef.current.pointerY = 0;
      if (leftParallaxRef.current) {
        gsap.to(leftParallaxRef.current, {
          x: 0,
          y: 0,
          duration: 1.1,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
      if (rightParallaxRef.current) {
        gsap.to(rightParallaxRef.current, {
          x: 0,
          y: 0,
          duration: 1.1,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
    };

    container.addEventListener("pointermove", onMove, { passive: true });
    container.addEventListener("pointerleave", onLeave);
    return () => {
      container.removeEventListener("pointermove", onMove);
      container.removeEventListener("pointerleave", onLeave);
    };
  }, [containerRef, leftParallaxRef, rightParallaxRef, animRef, reducedMotion]);
}
