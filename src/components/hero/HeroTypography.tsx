"use client";

import React from "react";

interface HeroLeftProps {
  leftRef: React.RefObject<HTMLDivElement | null>;
  leftParallaxRef: React.RefObject<HTMLDivElement | null>;
  leftScrollRef: React.RefObject<HTMLDivElement | null>;
}

interface HeroRightProps {
  rightRef: React.RefObject<HTMLDivElement | null>;
  rightParallaxRef: React.RefObject<HTMLDivElement | null>;
  rightScrollRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Layer 03 (Left "Pure") + Layer 06 (Right "Essence") with dedicated nested wrappers:
 * - *ScrollRef: GSAP ScrollTrigger exit/re-entry
 * - *ParallaxRef: desktop pointer parallax (disabled on touch devices)
 * - *Ref: initial page-load GSAP arrival
 *
 * Explore Collection CTA has been intentionally removed per approved hero design.
 */
export function HeroLeftTypography({
  leftRef,
  leftParallaxRef,
  leftScrollRef,
}: HeroLeftProps) {
  return (
    <div className="pointer-events-none absolute left-[5vw] top-[12.5%] z-10 max-w-[78%] select-none sm:left-[5vw] sm:top-[14%] md:left-[4vw] md:top-[22%] md:max-w-[49%] lg:top-[23%]">
      <div ref={leftScrollRef} className="will-change-transform">
        <div ref={leftParallaxRef} className="will-change-transform">
          <div ref={leftRef} className="opacity-0 will-change-transform">
            <h1 className="font-sans text-[clamp(62px,21vw,124px)] font-extrabold leading-[0.85] tracking-[-0.07em] text-[#171613] md:text-[clamp(86px,12.2vw,224px)] md:tracking-[-0.075em]">
              Pure
            </h1>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HeroRightTypography({
  rightRef,
  rightParallaxRef,
  rightScrollRef,
}: HeroRightProps) {
  return (
    <div className="pointer-events-none absolute right-[5vw] top-[66%] z-30 max-w-[90%] select-none text-right sm:top-[64%] md:right-[3vw] md:top-[52%] md:max-w-[46%]">
      <div ref={rightScrollRef} className="will-change-transform">
        <div ref={rightParallaxRef} className="will-change-transform">
          <div ref={rightRef} className="opacity-0 will-change-transform">
            <p
              aria-label="Essence"
              className="font-sans text-[clamp(48px,15.5vw,104px)] font-extrabold leading-[0.85] tracking-[-0.07em] text-[#171613] md:text-[clamp(72px,10.2vw,192px)] md:tracking-[-0.075em]"
            >
              Essence
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
