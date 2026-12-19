"use client";

import React, { useEffect, useRef, useState } from "react";
import { HeroAnimationState } from "@/components/hero/heroTypes";
import { PARFUM_COLLECTION } from "@/data/products/parfumCollection";
import { CAMPAIGN_WORLDS } from "@/data/products/campaignWorlds";
import { OptimizedMedia } from "@/components/media/OptimizedMedia";
import { getFragranceAssets } from "@/lib/assets/assetManifest";
import { smoothstep } from "./arcMath";

interface WearTheMomentSectionProps {
  animRef: React.MutableRefObject<HeroAnimationState>;
  reducedMotion: boolean;
  onDiscoverFragrance: (index: number) => void;
  onCampaignDarkChange: (isDark: boolean) => void;
}

/**
 * Section 05 — THE CINEMATIC FRAGRANCE FILM ("05 / WEAR THE MOMENT")
 * Full-viewport interactive split-screen experience + scroll-controlled expansion:
 * - Left Panel (THE EMOTION): Upgraded luxury fashion editorial photography
 * - Right Panel (THE OBJECT): Photorealistic ORÉA perfume product still life
 * - Phase 01 (0-15%): Opposite-direction masked reveals + "Beyond / the ordinary."
 * - Phase 02 (15-38%): Interactive split-screen (50/50 -> 65/35 left or 35/65 right)
 *   with deadzone near center seam, subtle parallax, and contextual cursor pill
 * - Phase 03 (38-62%): Right perfume panel expands smoothly to 100vw fullscreen
 * - Phase 04 (62-78%): Restrained cinematic macro push + drifting environmental light
 * - Phase 05-06 (78-100%): Active fragrance campaign headline + "Discover the fragrance ↗"
 */
export function WearTheMomentSection({
  animRef,
  reducedMotion,
  onDiscoverFragrance,
  onCampaignDarkChange,
}: WearTheMomentSectionProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const leftPanelRef = useRef<HTMLDivElement>(null);
  const rightPanelRef = useRef<HTMLDivElement>(null);
  const leftImgRef = useRef<HTMLImageElement>(null);
  const rightImgRef = useRef<HTMLImageElement>(null);
  const titleLine1Ref = useRef<HTMLDivElement>(null);
  const titleLine2Ref = useRef<HTMLDivElement>(null);
  const finalOverlayRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const cursorPillRef = useRef<HTMLDivElement>(null);
  const cursorTextRef = useRef<HTMLSpanElement>(null);

  const lastIdxRef = useRef(0);
  const lastDarkRef = useRef(false);
  const hoverSideRef = useRef<"none" | "left" | "right">("none");
  const splitWidthRef = useRef(50); // Smoothly damped left panel width % (0..100)
  const localPtrRef = useRef({ x: 0, y: 0, clientX: 0, clientY: 0, active: false });

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [shouldLoadMedia, setShouldLoadMedia] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const st = animRef.current;
      const s4 = st.s4Progress;
      const s5 = st.s5Progress;
      const vw = window.innerWidth;
      const isMobile = vw < 768;

      // Lazy load ONLY the active fragrance's campaign images when approaching Section 05
      if ((s4 > 0.65 || s5 > 0.01) && !shouldLoadMedia) {
        setShouldLoadMedia(true);
      }

      if (st.s4SelectedIndex !== lastIdxRef.current) {
        lastIdxRef.current = st.s4SelectedIndex;
        setSelectedIdx(st.s4SelectedIndex);
      }

      const def = PARFUM_COLLECTION[st.s4SelectedIndex] ?? PARFUM_COLLECTION[0];
      const camp = CAMPAIGN_WORLDS[def.id];
      const darkNav = camp.isDark && s5 >= 0.1;
      if (darkNav !== lastDarkRef.current) {
        lastDarkRef.current = darkNav;
        onCampaignDarkChange(darkNav);
      }

      if (!wrapRef.current) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      // Section 05 visibility gate (strictly scoped to s5Progress > 0.01)
      const enterOp = smoothstep(0.01, 0.13, s5);
      wrapRef.current.style.opacity = enterOp.toFixed(3);
      wrapRef.current.style.pointerEvents = enterOp > 0.35 ? "auto" : "none";

      if (enterOp <= 0.005) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      // Phase 01 (0-15%): Opposite-direction masked panel reveals
      const revealT = smoothstep(0.02, 0.15, s5);

      // Phase 02 (15-38%): Interactive split-screen hover (desktop)
      // Phase 03 (38-62%): Scroll-driven expansion of Right Perfume Panel to 100vw fullscreen
      const expandT = smoothstep(0.38, 0.62, s5);
      const interactiveAllowed = !isMobile && !reducedMotion && s5 >= 0.14 && s5 <= 0.42;

      let targetLeftPct = 50;
      if (isMobile) {
        targetLeftPct = 50 * (1 - expandT);
      } else {
        const hoverLeftPct =
          interactiveAllowed && hoverSideRef.current === "left"
            ? 65
            : interactiveAllowed && hoverSideRef.current === "right"
            ? 35
            : 50;
        // Blend cleanly from interactive split into scroll-owned fullscreen right panel (left -> 0%)
        targetLeftPct = hoverLeftPct * (1 - expandT);
      }

      const damp = reducedMotion ? 1 : 0.085;
      splitWidthRef.current += (targetLeftPct - splitWidthRef.current) * damp;
      const leftPct = Math.max(0, Math.min(100, splitWidthRef.current));
      const rightPct = 100 - leftPct;

      if (leftPanelRef.current) {
        if (isMobile) {
          leftPanelRef.current.style.height = `${leftPct.toFixed(2)}%`;
          leftPanelRef.current.style.width = "100%";
        } else {
          leftPanelRef.current.style.width = `${leftPct.toFixed(2)}%`;
          leftPanelRef.current.style.height = "100%";
        }
        leftPanelRef.current.style.clipPath = `inset(${((1 - revealT) * 18).toFixed(1)}% 0 0 0)`;
        leftPanelRef.current.style.opacity = (1 - smoothstep(0.54, 0.63, s5)).toFixed(3);
      }

      if (rightPanelRef.current) {
        if (isMobile) {
          rightPanelRef.current.style.height = `${rightPct.toFixed(2)}%`;
          rightPanelRef.current.style.width = "100%";
        } else {
          rightPanelRef.current.style.width = `${rightPct.toFixed(2)}%`;
          rightPanelRef.current.style.height = "100%";
        }
        rightPanelRef.current.style.clipPath = `inset(0 0 ${((1 - revealT) * 18).toFixed(1)}% 0)`;
      }

      // Restrained pointer parallax (max 14px) + Phase 04 cinematic macro push (62-78%)
      const macroT = smoothstep(0.62, 0.78, s5);
      const ptr = localPtrRef.current;
      const px = !reducedMotion && !isMobile && ptr.active ? ptr.x * 14 : 0;
      const py = !reducedMotion && !isMobile && ptr.active ? ptr.y * 10 : 0;

      if (leftImgRef.current) {
        const scL = 1.045 - revealT * 0.02 + (hoverSideRef.current === "left" && interactiveAllowed ? 0.025 : 0);
        leftImgRef.current.style.transform = `scale(${scL.toFixed(4)}) translate3d(${(-px).toFixed(1)}px, ${(-py).toFixed(1)}px, 0)`;
      }

      if (rightImgRef.current) {
        const hoverZoom = hoverSideRef.current === "right" && interactiveAllowed ? 0.03 : 0;
        const scR = 1.03 + hoverZoom + macroT * 0.11;
        rightImgRef.current.style.transform = `scale(${scR.toFixed(4)}) translate3d(${(-px * 0.85).toFixed(1)}px, ${(-py * 0.85).toFixed(1)}px, 0)`;
      }

      // Oversized "Beyond / the ordinary." editorial typography across visual seam
      const titleIn = smoothstep(0.06, 0.18, s5);
      const titleOut = 1 - smoothstep(0.38, 0.50, s5);
      const titleOp = titleIn * titleOut;
      if (titleLine1Ref.current) {
        const shiftL = (1 - titleIn) * -70 - (1 - titleOut) * 90;
        titleLine1Ref.current.style.opacity = titleOp.toFixed(3);
        titleLine1Ref.current.style.transform = `translate3d(${shiftL.toFixed(1)}px, 0, 0)`;
      }
      if (titleLine2Ref.current) {
        const shiftR = (1 - titleIn) * 70 + (1 - titleOut) * 90;
        titleLine2Ref.current.style.opacity = titleOp.toFixed(3);
        titleLine2Ref.current.style.transform = `translate3d(${shiftR.toFixed(1)}px, 0, 0)`;
      }

      // Phase 05 (78-94%): Active fragrance campaign headline & Discover CTA
      if (finalOverlayRef.current) {
        const fIn = smoothstep(0.72, 0.84, s5);
        finalOverlayRef.current.style.opacity = fIn.toFixed(3);
        finalOverlayRef.current.style.transform = `translate3d(0, ${((1 - fIn) * 26).toFixed(1)}px, 0)`;
        finalOverlayRef.current.style.pointerEvents = fIn > 0.3 ? "auto" : "none";
      }

      // Progress hairline
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.02, Math.min(1, s5)).toFixed(4)})`;
      }

      // Contextual custom cursor pill (only during interactive split-screen phase on desktop)
      if (cursorPillRef.current && cursorTextRef.current) {
        const showPill = interactiveAllowed && ptr.active && hoverSideRef.current !== "none";
        cursorPillRef.current.style.opacity = showPill ? "1" : "0";
        if (showPill) {
          cursorPillRef.current.style.transform = `translate3d(${(ptr.clientX + 14).toFixed(1)}px, ${(ptr.clientY - 18).toFixed(1)}px, 0)`;
          cursorTextRef.current.textContent =
            hoverSideRef.current === "left" ? "Experience ↗" : "Discover ↗";
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [animRef, reducedMotion, shouldLoadMedia, onCampaignDarkChange]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const vw = Math.max(1, window.innerWidth);
    const vh = Math.max(1, window.innerHeight);
    const ratioX = e.clientX / vw;
    localPtrRef.current = {
      x: ratioX * 2 - 1,
      y: (e.clientY / vh) * 2 - 1,
      clientX: e.clientX,
      clientY: e.clientY,
      active: true,
    };
    // Center deadzone (47%..53%) prevents oscillation near the seam
    if (ratioX < 0.47) {
      hoverSideRef.current = "left";
    } else if (ratioX > 0.53) {
      hoverSideRef.current = "right";
    }
  };

  const handlePointerLeave = () => {
    localPtrRef.current.active = false;
    hoverSideRef.current = "none";
  };

  const def = PARFUM_COLLECTION[selectedIdx] ?? PARFUM_COLLECTION[0];
  const camp = CAMPAIGN_WORLDS[def.id];

  return (
    <div
      ref={wrapRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="pointer-events-none absolute inset-0 z-35 overflow-hidden opacity-0"
      style={{ backgroundColor: camp.surfaceBg }}
    >
      {/* Dual Full-Viewport Split Screen (50/50 -> 65/35 -> 100vw Right Perfume Fullscreen) */}
      <div className="flex h-full w-full flex-col md:flex-row">
        {/* LEFT PANEL — THE EMOTION (Luxury Fashion Photography) */}
        <div
          ref={leftPanelRef}
          className="relative h-1/2 w-full overflow-hidden md:h-full md:w-1/2"
        >
          {shouldLoadMedia && (
            <OptimizedMedia
              ref={leftImgRef}
              src={camp.images.fashion}
              fallbackSrc={getFragranceAssets(def.id).fallbackImage}
              alt={`${camp.name} lifestyle campaign — ${camp.location}`}
              priority
              keepPreviousWhileLoading
              className="h-full w-full object-cover object-top will-change-transform"
            />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(23,18,15,0.22) 0%, rgba(23,18,15,0.06) 45%, rgba(23,18,15,0.48) 100%)",
            }}
          />
          <div className="pointer-events-none absolute bottom-7 left-[5vw] md:bottom-10 md:left-[4vw]">
            <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#FFF9F0]/80">
              {camp.location}
            </p>
            <p className="mt-1 max-w-xs text-[12px] leading-relaxed text-[#FFF9F0]/85">
              {camp.feelingCaption}
            </p>
          </div>
        </div>

        {/* RIGHT PANEL — THE OBJECT (Photorealistic ORÉA Product Campaign) */}
        <div
          ref={rightPanelRef}
          onClick={() => onDiscoverFragrance(selectedIdx)}
          role="button"
          tabIndex={0}
          aria-label={`Discover ${camp.name} in the collection`}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onDiscoverFragrance(selectedIdx);
            }
          }}
          className="relative h-1/2 w-full cursor-pointer overflow-hidden focus:outline-none md:h-full md:w-1/2"
        >
          {shouldLoadMedia && (
            <OptimizedMedia
              ref={rightImgRef}
              src={camp.images.product}
              fallbackSrc={getFragranceAssets(def.id).fallbackImage}
              alt={`${camp.name} Eau de Parfum still life`}
              priority
              keepPreviousWhileLoading
              className="h-full w-full object-cover will-change-transform"
            />
          )}

          {/* Subtle Moving Environmental Sunlight Sheen */}
          {!reducedMotion && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-30"
              style={{
                background:
                  "linear-gradient(115deg, rgba(255,248,236,0) 24%, rgba(255,238,204,0.34) 50%, rgba(255,248,236,0) 76%)",
                animation: "oreaShadowDrift 12s ease-in-out infinite alternate",
              }}
            />
          )}

          {/* Subtle Left Negative-Space Scrim for Fullscreen Campaign Headline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: camp.isDark
                ? "linear-gradient(90deg, rgba(20,14,12,0.58) 0%, rgba(20,14,12,0.18) 46%, rgba(20,14,12,0) 72%)"
                : "linear-gradient(90deg, rgba(25,22,18,0.42) 0%, rgba(25,22,18,0.12) 44%, rgba(25,22,18,0) 68%)",
            }}
          />

          {/* Phase 05 Fullscreen Fragrance Campaign Headline & Discover CTA */}
          <div
            ref={finalOverlayRef}
            className="pointer-events-none absolute inset-y-0 left-[5vw] flex max-w-lg flex-col justify-center opacity-0 md:left-[6vw]"
          >
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#F8F6F0]/85">
              05 / {camp.name}
            </p>
            <h3 className="font-editorial mt-3 text-[clamp(44px,6.4vw,108px)] font-normal leading-[0.92] tracking-[-0.03em] text-[#FFF9F0]">
              {camp.headlineTop}
              <br />
              <span className="italic">{camp.headlineBottom}</span>
            </h3>
            <p className="mt-4 text-[11px] uppercase tracking-[0.24em] text-[#F8F6F0]/80">
              Eau de Parfum · {def.volume} · {def.notes}
            </p>

            <div className="pointer-events-auto mt-8">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDiscoverFragrance(selectedIdx);
                }}
                className="group relative inline-flex min-h-[44px] items-center gap-2.5 pb-1 text-[12px] font-medium uppercase tracking-[0.22em] text-[#FFF9F0] focus:outline-none"
              >
                <span>Discover the fragrance</span>
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-1"
                >
                  ↗
                </span>
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-50 bg-[#C9A66B] transition-transform duration-300 group-hover:scale-x-100"
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Oversized Editorial Typography Spanning the Visual Seam ("Beyond / the ordinary.") */}
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-[4vw] text-center">
        <div
          ref={titleLine1Ref}
          className="opacity-0 will-change-transform"
        >
          <p className="font-editorial text-[clamp(56px,10.5vw,192px)] font-normal leading-[0.88] tracking-[-0.045em] text-[#FFF9F0] drop-shadow-[0_6px_28px_rgba(20,14,10,0.35)]">
            Beyond
          </p>
        </div>
        <div
          ref={titleLine2Ref}
          className="opacity-0 will-change-transform"
        >
          <p className="font-editorial text-[clamp(56px,10.5vw,192px)] font-normal italic leading-[0.88] tracking-[-0.045em] text-[#FFF9F0] drop-shadow-[0_6px_28px_rgba(20,14,10,0.35)]">
            the ordinary.
          </p>
        </div>
      </div>

      {/* Minimal Top-Left Eyebrow & Bottom Progress Line */}
      <div className="pointer-events-none absolute left-[5vw] top-[80px] z-30 flex items-center gap-3 md:left-[4vw] md:top-[92px]">
        <span className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#FFF9F0]/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)]">
          05 / WEAR THE MOMENT
        </span>
      </div>

      <div className="pointer-events-none absolute bottom-4 left-[5vw] right-[5vw] z-30 flex items-center justify-between gap-4 md:bottom-6 md:left-[4vw] md:right-[4vw]">
        <span className="text-[10px] uppercase tracking-[0.24em] text-[#FFF9F0]/80">
          {camp.name}
        </span>
        <div className="h-[1.5px] w-28 overflow-hidden bg-[#FFF9F0]/25 md:w-44">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-[#C9A66B]"
            style={{ transform: "scaleX(0.05)" }}
          />
        </div>
      </div>

      {/* Contextual Floating Pill Cursor (Desktop Split-Screen Phase Only) */}
      <div
        ref={cursorPillRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-50 hidden rounded-full border border-[#FFF9F0]/35 bg-[#191814]/72 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#FFF9F0] opacity-0 backdrop-blur-md transition-opacity duration-200 md:block"
      >
        <span ref={cursorTextRef}>Experience ↗</span>
      </div>
    </div>
  );
}
