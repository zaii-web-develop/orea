"use client";

import React, { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Expose lenis for anchor smooth scroll
    (window as unknown as { __solisLenis?: Lenis }).__solisLenis = lenis;

    // Refresh ScrollTrigger cleanly after Lenis initializes so pinned spacing
    // never overlaps adjacent sections.
    const refreshTriggers = () => {
      ScrollTrigger.refresh();
    };
    const rafId = requestAnimationFrame(refreshTriggers);
    window.addEventListener("load", refreshTriggers);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("load", refreshTriggers);
      gsap.ticker.remove(tick);
      lenis.destroy();
      delete (window as unknown as { __solisLenis?: Lenis }).__solisLenis;
    };
  }, []);

  return <>{children}</>;
}
