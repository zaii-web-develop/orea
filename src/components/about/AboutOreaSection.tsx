"use client";

import React, { useEffect, useState } from "react";
import { ParfumId } from "@/data/products/parfumCollection";
import { CustomerReview } from "@/lib/reviews/reviewTypes";
import { ImmersiveWorldJourney } from "./ImmersiveWorldJourney";
import { OreaCircleChapter } from "./OreaCircleChapter";
import { FinalBrandRevealChapter } from "./FinalBrandRevealChapter";

interface AboutOreaSectionProps {
  onExploreFragrance?: (id: ParfumId) => void;
  initialReviews?: CustomerReview[];
}

/**
 * Section 08 — THE IMMERSIVE WORLD OF ORÉA
 * Five connected architectural chapters:
 * - Chapter 01: The Infinite Fragrance Passage (3D spline camera + floating crystal panels)
 * - Chapter 02: The Liquid Crystal Wordmark (Blender GLB assembly + golden liquid fill + Camera-through-O)
 * - Chapter 03: The Floating Fragrance Installation (All 7 original perfume GLBs on travertine pedestals)
 * - Chapter 04: The ORÉA Circle (Curved 3D spatial review orbit + matching live 3D bottle)
 * - Chapter 05: The Final Brand Reveal (Seven expressions. One ORÉA. → Collection CTA)
 */
export function AboutOreaSection({
  onExploreFragrance,
  initialReviews = [],
}: AboutOreaSectionProps) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <section
      id="about-orea"
      aria-labelledby="about-orea-heading"
      className="relative isolate z-20 w-full bg-[#F7F4EC] text-[#211815]"
    >
      <ImmersiveWorldJourney reducedMotion={reducedMotion} />
      <OreaCircleChapter
        initialReviews={initialReviews}
        reducedMotion={reducedMotion}
        onExploreFragrance={onExploreFragrance}
      />
      <FinalBrandRevealChapter reducedMotion={reducedMotion} />
    </section>
  );
}
