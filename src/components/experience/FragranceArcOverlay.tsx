"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { HeroAnimationState } from "@/components/hero/heroTypes";
import { PARFUM_COLLECTION } from "@/data/products/parfumCollection";
import { smoothstep } from "./arcMath";

interface FragranceArcOverlayProps {
  animRef: React.MutableRefObject<HeroAnimationState>;
  onStepCarousel: (delta: number) => void;
  onExploreActive: () => void;
  onOpenQuiz?: () => void;
}

/**
 * Section 03 Background Circular Graphic (Layer behind 3D bottles, z-10)
 * Preserves the approved burgundy circle & curved champagne-gold typography,
 * adding a restrained fragrance-specific ambient radial glow.
 */
export function FragranceArcBackdrop({
  animRef,
}: {
  animRef: React.MutableRefObject<HeroAnimationState>;
}) {
  const circleWrapRef = useRef<HTMLDivElement>(null);
  const svgRotRef = useRef<SVGSVGElement>(null);
  const ambientGlowRef = useRef<HTMLDivElement>(null);
  const lastGlowIdxRef = useRef<number>(-1);

  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      const st = animRef.current;
      const s3 = st.s3Progress;
      const s4 = st.s4Progress;
      const riseT = smoothstep(0.36, 0.5, s3) * (1 - smoothstep(0.0, 0.12, s4));

      if (circleWrapRef.current) {
        const yOff = (1 - riseT) * 46;
        circleWrapRef.current.style.opacity = riseT.toFixed(3);
        circleWrapRef.current.style.transform = `translate3d(-50%, ${yOff.toFixed(
          2
        )}%, 0)`;
      }

      // Synchronized circular typography rotation = intentional horizontal carousel movement * 0.35
      if (svgRotRef.current && riseT > 0.01) {
        const deg = -st.carouselIndex * 27 * 0.35;
        svgRotRef.current.style.transform = `rotate(${deg.toFixed(2)}deg)`;
      }

      // Restrained fragrance-specific ambient tint when selection changes
      if (
        ambientGlowRef.current &&
        st.carouselActiveIndex !== lastGlowIdxRef.current
      ) {
        lastGlowIdxRef.current = st.carouselActiveIndex;
        const def =
          PARFUM_COLLECTION[st.carouselActiveIndex] ?? PARFUM_COLLECTION[0];
        ambientGlowRef.current.style.background = `radial-gradient(circle at 50% 44%, ${def.palette.liquidColor}24 0%, rgba(61,23,29,0) 64%)`;
      }

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [animRef]);

  return (
    <div
      ref={circleWrapRef}
      className="pointer-events-none absolute left-1/2 top-[56%] z-10 h-[125vw] w-[125vw] min-h-[760px] min-w-[760px] max-h-[1750px] max-w-[1750px] opacity-0 will-change-transform md:top-[52%]"
      aria-hidden="true"
    >
      <div
        ref={ambientGlowRef}
        className="pointer-events-none absolute inset-0 rounded-full transition-all duration-700"
      />
      <svg
        ref={svgRotRef}
        viewBox="0 0 1000 1000"
        className="h-full w-full will-change-transform"
      >
        <defs>
          <path
            id="oreaArcTextCircle"
            d="M 500, 500 m -436, 0 a 436,436 0 1,1 872,0 a 436,436 0 1,1 -872,0"
          />
        </defs>

        {/* Deep burgundy circular graphic behind the 3D floating perfumes */}
        <circle cx="500" cy="500" r="485" fill="#3D171D" />
        <circle
          cx="500"
          cy="500"
          r="468"
          fill="none"
          stroke="#C69C62"
          strokeOpacity="0.22"
          strokeWidth="1"
        />

        {/* Oversized curved serif typography in champagne gold */}
        <text
          fill="#C69C62"
          fillOpacity="0.88"
          fontSize="36"
          letterSpacing="11"
          className="font-editorial uppercase"
        >
          <textPath href="#oreaArcTextCircle" startOffset="0%">
            THE ART OF PERFUMERY • ORÉA • THE COLLECTION • THE ART OF PERFUMERY • ORÉA •
          </textPath>
        </text>
      </svg>
    </div>
  );
}

/**
 * Section 03 Editorial UI Overlay (z-30):
 * - 1px champagne-gold curved selection indicator (#B99A61) with center dot drawing from center outward
 * - Masked vertical text transitions on confirmed integer fragrance changes
 * - Minimal ← | Explore fragrance ↓ | → controls (44x44px touch targets)
 * - Discreet first-visit Drag / Swipe hint that fades out after first interaction
 */
export function FragranceArcUI({
  animRef,
  onStepCarousel,
  onExploreActive,
  onOpenQuiz,
}: FragranceArcOverlayProps) {
  const uiWrapRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const goldArcRef = useRef<SVGPathElement>(null);
  const goldDotRef = useRef<SVGCircleElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const notesRef = useRef<HTMLParagraphElement>(null);
  const indexRef = useRef<HTMLSpanElement>(null);
  const pillPos = useRef({ x: 0, y: 0 });
  const lastActiveRef = useRef(0);
  const lastConfirmTickRef = useRef(-1);
  const [activeIdx, setActiveIdx] = useState(0);
  const [showHint, setShowHint] = useState(true);
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    setIsTouch(
      window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768
    );
  }, []);

  // Animate 1px champagne-gold curved selection arc & masked title reveal on meaningful selection changes
  useEffect(() => {
    const arc = goldArcRef.current;
    const dot = goldDotRef.current;

    if (arc) {
      const len = arc.getTotalLength();
      gsap.fromTo(
        arc,
        { strokeDasharray: len, strokeDashoffset: len, opacity: 0.3 },
        {
          strokeDashoffset: 0,
          opacity: 1,
          duration: 0.45,
          ease: "power3.out",
          overwrite: true,
        }
      );
    }
    if (dot) {
      gsap.fromTo(
        dot,
        { scale: 0, opacity: 0, transformOrigin: "50% 50%" },
        {
          scale: 1,
          opacity: 1,
          duration: 0.35,
          delay: 0.08,
          ease: "power3.out",
          overwrite: true,
        }
      );
    }
    if (nameRef.current) {
      gsap.fromTo(
        nameRef.current,
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.48,
          ease: "power3.out",
          overwrite: true,
        }
      );
    }
    if (notesRef.current) {
      gsap.fromTo(
        notesRef.current,
        { y: 10, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.44,
          delay: 0.07,
          ease: "power3.out",
          overwrite: true,
        }
      );
    }
    if (indexRef.current) {
      gsap.fromTo(
        indexRef.current,
        { yPercent: 95, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.38,
          ease: "power3.out",
          overwrite: true,
        }
      );
    }
  }, [activeIdx]);

  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      const st = animRef.current;
      const s3 = st.s3Progress;
      const s4 = st.s4Progress;
      const uiOp =
        smoothstep(0.4, 0.5, s3) * (1 - smoothstep(0.0, 0.09, s4));

      if (uiWrapRef.current) {
        uiWrapRef.current.style.opacity = uiOp.toFixed(3);
        uiWrapRef.current.style.pointerEvents = uiOp > 0.35 ? "auto" : "none";
      }

      // Only update React state on confirmed integer index changes (never on micro-drag jitter)
      const confirmedIdx = st.carouselActiveIndex;
      if (confirmedIdx !== lastActiveRef.current) {
        lastActiveRef.current = confirmedIdx;
        setActiveIdx(confirmedIdx);
      }

      // Redraw 1px gold indicator when user re-confirms an already centered bottle
      if (
        st.selectionConfirmTick !== lastConfirmTickRef.current &&
        goldArcRef.current
      ) {
        lastConfirmTickRef.current = st.selectionConfirmTick;
        const len = goldArcRef.current.getTotalLength();
        gsap.fromTo(
          goldArcRef.current,
          { strokeDasharray: len, strokeDashoffset: len },
          {
            strokeDashoffset: 0,
            duration: 0.45,
            ease: "power3.out",
            overwrite: true,
          }
        );
      }

      if (st.hasInteractedCarousel) {
        setShowHint(false);
      }

      // Restrained hover cursor pill ONLY over side bottles (click to select) or centered bottle
      if (pillRef.current) {
        const showPill =
          st.hoveredBottleIndex !== null &&
          !st.isCarouselDragging &&
          uiOp > 0.5;
        if (showPill) {
          pillPos.current.x += (st.clientX + 20 - pillPos.current.x) * 0.16;
          pillPos.current.y += (st.clientY - 26 - pillPos.current.y) * 0.16;
          pillRef.current.style.transform = `translate3d(${pillPos.current.x.toFixed(
            1
          )}px, ${pillPos.current.y.toFixed(1)}px, 0)`;
          pillRef.current.style.opacity = "1";
          const isSide = st.hoveredBottleIndex !== st.carouselActiveIndex;
          pillRef.current.textContent = isSide
            ? "Select fragrance"
            : "Selected · Drag to turn";
        } else {
          pillRef.current.style.opacity = "0";
        }
      }

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [animRef]);

  const active = PARFUM_COLLECTION[activeIdx] ?? PARFUM_COLLECTION[0];

  return (
    <>
      <div
        ref={uiWrapRef}
        className="pointer-events-none absolute inset-0 z-30 opacity-0"
      >
        {/* Discreet Top-Left Editorial Title (Preserved) */}
        <div className="pointer-events-none absolute left-[4vw] top-[92px] md:top-[104px]">
          <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#211F1B]/58">
            03 / THE COLLECTION
          </p>
          <h2 className="font-sans mt-2 text-2xl font-bold leading-[0.98] tracking-[-0.04em] text-[#171613] md:text-4xl">
            Seven scents.
            <br />
            <span className="font-editorial font-normal italic tracking-[-0.01em]">
              One signature.
            </span>
          </h2>
        </div>

        {/* Discreet Top-Right Secondary Action: Find your scent ↗ */}
        {onOpenQuiz && (
          <div className="pointer-events-auto absolute right-[4vw] top-[96px] hidden text-right md:block md:top-[108px]">
            <p className="text-[11px] tracking-[0.06em] text-[#211F1B]/60">
              Not sure where to begin?
            </p>
            <button
              type="button"
              onClick={onOpenQuiz}
              className="mt-1 inline-flex items-center gap-1.5 border-b border-[#B99A61]/65 pb-0.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#211F1B] transition-colors hover:border-[#B99A61] hover:text-[#9A783F] focus:outline-none focus-visible:underline"
            >
              <span>Find your scent</span>
              <span aria-hidden="true">↗</span>
            </button>
          </div>
        )}

        {/* Bottom Centered Active Fragrance Info, 1px Gold Selection Arc & Controls */}
        <div
          className="pointer-events-auto absolute bottom-4 left-1/2 flex w-[94vw] max-w-xl -translate-x-1/2 flex-col items-center px-2 text-[#F6F1E9] md:bottom-7"
          style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
        >
          {/* Minimal 1px Champagne-Gold Curved Selection Indicator (#B99A61) */}
          <svg
            width="164"
            height="18"
            viewBox="0 0 164 18"
            fill="none"
            aria-hidden="true"
            className="mb-2.5 overflow-visible"
          >
            <path
              ref={goldArcRef}
              d="M 8 4 Q 82 17 156 4"
              stroke="#B99A61"
              strokeWidth="1"
              strokeLinecap="round"
            />
            <circle ref={goldDotRef} cx="82" cy="10.5" r="2" fill="#B99A61" />
          </svg>

          {/* Animated Index (01 / 07) */}
          <div className="overflow-hidden">
            <p className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.28em] text-[#B99A61]">
              <span ref={indexRef} className="inline-block">
                {active.displayNumber}
              </span>
              <span className="opacity-60">/ 07</span>
            </p>
          </div>

          {/* Masked Active Fragrance Name */}
          <div className="mt-1 overflow-hidden">
            <h3
              ref={nameRef}
              className="font-editorial text-center font-normal tracking-[0.015em] text-[#F6F1E9]"
              style={{
                fontSize: "clamp(25px, 3vw, 48px)",
                lineHeight: 1.06,
              }}
            >
              {active.name}
            </h3>
          </div>

          {/* Fragrance Notes */}
          <p
            ref={notesRef}
            className="mt-1 text-center text-[12px] tracking-[0.12em] text-[#F6F1E9]/76 md:text-[14px]"
          >
            {active.notes}
          </p>

          {/* Previous | Explore fragrance ↓ | Next Control Row */}
          <div className="mt-3.5 flex w-full max-w-md items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onStepCarousel(-1)}
              aria-label="Previous fragrance"
              className="group flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#B99A61]/40 bg-[#2B1917]/55 text-[#F6F1E9] transition-all duration-300 hover:-translate-x-0.5 hover:border-[#B99A61] hover:text-[#B99A61] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#B99A61]"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:-translate-x-0.5"
              >
                <path
                  d="M10.5 3.5L6 8L10.5 12.5"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <button
              type="button"
              onClick={onExploreActive}
              aria-label={`Explore ${active.name} fragrance`}
              className="group relative inline-flex min-h-[44px] items-center gap-2 px-3 py-2 text-[11px] font-medium uppercase tracking-[0.24em] text-[#F6F1E9] transition-colors duration-300 hover:text-[#B99A61] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#B99A61] md:text-[12px]"
            >
              <span>Explore fragrance</span>
              <svg
                width="12"
                height="12"
                viewBox="0 0 12 12"
                fill="none"
                aria-hidden="true"
                className="transition-transform duration-300 ease-out group-hover:translate-y-1"
              >
                <path
                  d="M6 2V10M6 10L2.75 6.75M6 10L9.25 6.75"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span
                aria-hidden="true"
                className="absolute bottom-1.5 left-3 right-3 h-px origin-center scale-x-50 bg-[#B99A61]/70 transition-transform duration-300 ease-out group-hover:scale-x-100"
              />
            </button>

            <button
              type="button"
              onClick={() => onStepCarousel(1)}
              aria-label="Next fragrance"
              className="group flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#B99A61]/40 bg-[#2B1917]/55 text-[#F6F1E9] transition-all duration-300 hover:translate-x-0.5 hover:border-[#B99A61] hover:text-[#B99A61] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#B99A61]"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-0.5"
              >
                <path
                  d="M5.5 3.5L10 8L5.5 12.5"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>

          {/* Discreet First-Visit Interaction Hint (fades out after first interaction) */}
          <p
            aria-hidden={!showHint}
            className={`mt-2 flex items-center gap-2 text-[10px] uppercase tracking-[0.24em] text-[#F6F1E9]/52 transition-opacity duration-500 ${
              showHint ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            <span aria-hidden="true">↔</span>
            <span>{isTouch ? "Swipe to explore" : "Drag to explore"}</span>
          </p>
        </div>
      </div>

      {/* Restrained Contextual Hover Pill */}
      <div
        ref={pillRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-40 hidden rounded-full border border-[#B99A61]/65 bg-[#F8F6F0]/95 px-3.5 py-1.5 text-[11px] font-medium tracking-[0.06em] text-[#2B1917] shadow-sm transition-opacity duration-200 md:block"
        style={{ opacity: 0 }}
      >
        Select fragrance
      </div>
    </>
  );
}
