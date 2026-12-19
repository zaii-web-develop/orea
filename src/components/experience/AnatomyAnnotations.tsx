"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ANATOMY_ANNOTATIONS,
  AnatomyPartId,
  HeroAnimationState,
} from "@/components/hero/heroTypes";

interface AnatomyAnnotationsProps {
  animRef: React.MutableRefObject<HeroAnimationState>;
  sectionHeadingRef: React.RefObject<HTMLDivElement | null>;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / Math.max(1e-5, e1 - e0)));
  return t * t * (3 - 2 * t);
}

/**
 * 3D-Projected SVG Technical Leader Lines + Alternating Left/Right Annotations.
 * Updates SVG paths directly via DOM refs in rAF (zero React re-renders during scroll!).
 */
export function AnatomyAnnotations({
  animRef,
  sectionHeadingRef,
}: AnatomyAnnotationsProps) {
  const pathRefs = useRef<Record<string, SVGPathElement | null>>({});
  const dotRefs = useRef<Record<string, SVGCircleElement | null>>({});
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const mobileBarRef = useRef<HTMLDivElement | null>(null);

  const [hovered, setHovered] = useState<AnatomyPartId | null>(null);
  const [inspected, setInspected] = useState<AnatomyPartId | null>(null);
  const [mobileSelected, setMobileSelected] = useState<AnatomyPartId>("cap");
  const mobileSelectedRef = useRef<AnatomyPartId>("cap");
  const mobileManualRef = useRef(false);
  const exploreCueRef = useRef<HTMLDivElement | null>(null);
  const inspectedRef = useRef<AnatomyPartId | null>(null);

  useEffect(() => {
    mobileSelectedRef.current = mobileSelected;
  }, [mobileSelected]);

  useEffect(() => {
    animRef.current.hoveredPart = hovered;
  }, [hovered, animRef]);

  useEffect(() => {
    inspectedRef.current = inspected;
    animRef.current.inspectedPart = inspected;
    if (!inspected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setInspected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inspected, animRef]);

  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const st = animRef.current;
      const p = st.scrollProgress;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isMobile = vw < 768;

      // Section 02 minimal editorial heading ("02 / THE ANATOMY · Inside ORÉA.")
      if (sectionHeadingRef.current) {
        const headingIn = smoothstep(0.18, 0.28, p);
        const headingOut = 1 - smoothstep(0.90, 0.97, p);
        const op = headingIn * headingOut;
        sectionHeadingRef.current.style.opacity = op.toFixed(3);
        sectionHeadingRef.current.style.transform = `translate3d(0, ${(
          (1 - headingIn) *
          18
        ).toFixed(1)}px, 0)`;
      }

      // Optional "Explore details ↗" control visible during exploded hold (68%..87%)
      if (exploreCueRef.current) {
        const exIn = smoothstep(0.68, 0.75, p);
        const exOut = 1 - smoothstep(0.85, 0.89, p);
        const exOp = exIn * exOut;
        exploreCueRef.current.style.opacity = exOp.toFixed(3);
        exploreCueRef.current.style.pointerEvents = exOp > 0.25 ? "auto" : "none";
      }

      // Automatically exit inspection mode if visitor scrolls out of exploded hold
      if (inspectedRef.current && (p < 0.38 || p > 0.88)) {
        inspectedRef.current = null;
        animRef.current.inspectedPart = null;
        setInspected(null);
      }

      // Mobile bottom info bar visibility (visible during 36%..90%)
      if (mobileBarRef.current) {
        const mIn = smoothstep(0.36, 0.43, p);
        const mOut = 1 - smoothstep(0.88, 0.91, p);
        const mOp = mIn * mOut;
        mobileBarRef.current.style.opacity = mOp.toFixed(3);
        mobileBarRef.current.style.pointerEvents = mOp > 0.2 ? "auto" : "none";
      }

      // Auto-advance active mobile annotation with scroll phase unless user manually tapped one
      if (isMobile && !mobileManualRef.current && p > 0.36 && p < 0.89) {
        const autoId: AnatomyPartId =
          p < 0.47
            ? "cap"
            : p < 0.57
            ? "atomizer"
            : p < 0.66
            ? "pump"
            : p < 0.74
            ? "vessel"
            : "fragrance";
        if (autoId !== mobileSelectedRef.current) {
          mobileSelectedRef.current = autoId;
          setMobileSelected(autoId);
        }
      }

      // Retraction factor during 88% -> 90.5%
      const retract = 1 - smoothstep(0.875, 0.905, p);

      for (const def of ANATOMY_ANNOTATIONS) {
        const reveal = smoothstep(def.revealRange[0], def.revealRange[1], p);
        const vis = reveal * retract;
        const anchor = st.anchors[def.id];
        const pathEl = pathRefs.current[def.id];
        const dotEl = dotRefs.current[def.id];
        const cardEl = cardRefs.current[def.id];

        if (vis <= 0.01 || !anchor || !anchor.visible) {
          if (pathEl) pathEl.style.opacity = "0";
          if (dotEl) dotEl.style.opacity = "0";
          if (cardEl) {
            cardEl.style.opacity = "0";
            cardEl.style.pointerEvents = "none";
          }
          continue;
        }

        const isActiveMobile = isMobile && def.id === mobileSelectedRef.current;

        // Desktop: 1px architectural horizontal + diagonal leader line from 3D anchor -> label edge
        // Mobile: thin responsive SVG leader line connecting ONLY the one active component -> bottom panel
        const labelX = (def.labelXPercent / 100) * vw;
        const labelY = (def.labelYPercent / 100) * vh;
        const endX =
          def.side === "left"
            ? Math.min(anchor.x - 42, labelX + 210)
            : Math.max(anchor.x + 42, labelX - 18);
        const elbowX =
          def.side === "left"
            ? anchor.x - Math.min(64, Math.abs(anchor.x - endX) * 0.45)
            : anchor.x + Math.min(64, Math.abs(endX - anchor.x) * 0.45);

        if (pathEl) {
          if (isMobile) {
            if (isActiveMobile) {
              const barTopY = vh - 134;
              const d = `M ${anchor.x.toFixed(1)} ${anchor.y.toFixed(
                1
              )} L ${(vw * 0.5).toFixed(1)} ${barTopY.toFixed(1)}`;
              pathEl.setAttribute("d", d);
              const len = pathEl.getTotalLength();
              pathEl.style.strokeDasharray = `${len}`;
              pathEl.style.strokeDashoffset = `${len * (1 - vis)}`;
              pathEl.style.opacity = vis.toFixed(3);
            } else {
              pathEl.style.opacity = "0";
            }
          } else {
            const d = `M ${anchor.x.toFixed(1)} ${anchor.y.toFixed(
              1
            )} L ${elbowX.toFixed(1)} ${labelY.toFixed(1)} L ${endX.toFixed(
              1
            )} ${labelY.toFixed(1)}`;
            pathEl.setAttribute("d", d);
            const len = pathEl.getTotalLength();
            pathEl.style.strokeDasharray = `${len}`;
            pathEl.style.strokeDashoffset = `${len * (1 - vis)}`;
            pathEl.style.opacity = vis.toFixed(3);
          }
        }

        if (dotEl) {
          dotEl.setAttribute("cx", anchor.x.toFixed(1));
          dotEl.setAttribute("cy", anchor.y.toFixed(1));
          dotEl.style.opacity = (
            isMobile ? (isActiveMobile ? vis : vis * 0.35) : vis
          ).toFixed(3);
        }

        if (cardEl) {
          if (isMobile) {
            cardEl.style.opacity = "0";
            cardEl.style.pointerEvents = "none";
          } else {
            cardEl.style.opacity = vis.toFixed(3);
            cardEl.style.transform = `translate3d(0, ${(
              (1 - vis) *
              10
            ).toFixed(1)}px, 0)`;
            cardEl.style.pointerEvents = vis > 0.35 ? "auto" : "none";
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [animRef, sectionHeadingRef]);

  const activeMobileDef =
    ANATOMY_ANNOTATIONS.find((a) => a.id === mobileSelected) ??
    ANATOMY_ANNOTATIONS[0];

  return (
    <div className="pointer-events-none absolute inset-0 z-30">
      {/* Minimal Section 02 Editorial Title (upper-left negative space, separated from annotations) */}
      <div
        ref={sectionHeadingRef}
        className="absolute left-[5vw] top-[76px] opacity-0 md:left-[6vw] md:top-[84px]"
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#B58E51]">
          02 / THE ANATOMY
        </p>
        <h2 className="font-sans mt-2 text-[clamp(36px,4.8vw,86px)] font-bold leading-[0.9] tracking-[-0.045em] text-[#211E19]">
          Inside
          <br />
          <span className="font-editorial font-normal italic tracking-[-0.015em]">
            ORÉA.
          </span>
        </h2>
        <p className="mt-2 hidden text-[12px] tracking-[0.04em] text-[#686158] md:block">
          Every detail has a purpose.
        </p>
      </div>

      {/* 3D-Projected 1px Precision Technical SVG Leader Lines */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        {ANATOMY_ANNOTATIONS.map((def) => {
          const isHot = hovered === def.id || inspected === def.id;
          return (
            <g key={def.id}>
              <path
                ref={(el) => {
                  pathRefs.current[def.id] = el;
                }}
                fill="none"
                stroke={isHot ? "#B58E51" : "rgba(74, 65, 52, 0.42)"}
                strokeWidth={isHot ? 1.35 : 1}
                style={{ opacity: 0, transition: "stroke 200ms ease" }}
              />
              <circle
                ref={(el) => {
                  dotRefs.current[def.id] = el;
                }}
                r={isHot ? 4 : 3}
                fill="#B58E51"
                stroke="#F7F4ED"
                strokeWidth={1.25}
                style={{ opacity: 0, transition: "r 200ms ease" }}
              />
            </g>
          );
        })}
      </svg>

      {/* Desktop Alternating Technical Labels (Left: 01, 03, 05 | Right: 02, 04) */}
      {ANATOMY_ANNOTATIONS.map((def) => {
        const isHot = hovered === def.id || inspected === def.id;
        return (
          <button
            key={def.id}
            ref={(el) => {
              cardRefs.current[def.id] = el;
            }}
            type="button"
            onMouseEnter={() => setHovered(def.id)}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered(def.id)}
            onBlur={() => setHovered(null)}
            onClick={() => setInspected((prev) => (prev === def.id ? null : def.id))}
            style={{
              left: `${def.labelXPercent}%`,
              top: `${def.labelYPercent}%`,
              opacity: 0,
            }}
            className="absolute hidden w-[230px] -translate-y-1/2 text-left transition-opacity duration-300 focus:outline-none md:block"
          >
            <div className="flex items-center gap-2">
              <span
                className={`text-[11px] font-medium uppercase tracking-[0.22em] transition-colors ${
                  isHot ? "text-[#B58E51]" : "text-[#686158]"
                }`}
              >
                {def.number}
              </span>
              <span
                className={`h-px w-4 transition-colors ${
                  isHot ? "bg-[#B58E51]" : "bg-[#211E19]/25"
                }`}
              />
            </div>
            <p className="mt-1 text-[14px] font-medium uppercase tracking-[0.12em] text-[#211E19]">
              {def.title}
            </p>
            <p className="mt-1 text-[13px] leading-snug text-[#686158]">
              {def.description}
            </p>
          </button>
        );
      })}

      {/* Optional Minimal Component Inspection Mode ("Explore details ↗" / "Back to overview ←") */}
      <div
        ref={exploreCueRef}
        className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 items-center gap-3 opacity-0 md:flex"
        style={{ pointerEvents: "none" }}
      >
        {inspected ? (
          <div className="flex items-center gap-3 rounded-full border border-[#211E19]/15 bg-[#F7F4ED]/92 px-4 py-2 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setInspected(null)}
              className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#211E19] transition-colors hover:text-[#B58E51]"
            >
              Back to overview ←
            </button>
            <span className="h-3 w-px bg-[#211E19]/15" aria-hidden="true" />
            <div className="flex items-center gap-1.5">
              {ANATOMY_ANNOTATIONS.map((def) => (
                <button
                  key={def.id}
                  type="button"
                  onClick={() => setInspected(def.id)}
                  className={`px-1.5 py-0.5 text-[10px] tracking-[0.16em] transition-colors ${
                    inspected === def.id
                      ? "font-semibold text-[#B58E51]"
                      : "text-[#686158] hover:text-[#211E19]"
                  }`}
                >
                  {def.number}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setInspected(hovered ?? "cap")}
            className="border-b border-[#211E19]/40 pb-0.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#211E19] transition-colors hover:border-[#B58E51] hover:text-[#B58E51]"
          >
            Explore details ↗
          </button>
        )}
      </div>

      {/* Mobile Compact Interactive Bottom Inspector (44px+ touch targets) */}
      <div
        ref={mobileBarRef}
        className="absolute bottom-5 left-[4vw] right-[4vw] opacity-0 md:hidden"
        style={{ pointerEvents: "none" }}
      >
        <div className="border-t border-[#211F1B]/15 bg-[#F2EFE9]/92 pt-3 backdrop-blur-[4px]">
          <div className="flex items-center justify-between gap-1">
            {ANATOMY_ANNOTATIONS.map((def) => {
              const active = mobileSelected === def.id;
              return (
                <button
                  key={def.id}
                  type="button"
                  onClick={() => {
                    mobileManualRef.current = true;
                    setMobileSelected(def.id);
                    setHovered(def.id);
                  }}
                  className={`flex min-h-[44px] flex-1 items-center justify-center rounded-[3px] text-[11px] font-medium tracking-[0.16em] transition-colors ${
                    active
                      ? "bg-[#171613] text-[#F8F6F0]"
                      : "text-[#211F1B]/65 hover:text-[#211F1B]"
                  }`}
                >
                  {def.number}
                </button>
              );
            })}
          </div>
          <div className="mt-3 pb-1">
            <p className="text-[12px] font-semibold tracking-[0.1em] text-[#211F1B]">
              {activeMobileDef.number} — {activeMobileDef.title}
            </p>
            <p className="mt-0.5 text-[13px] text-[#211F1B]/75">
              {activeMobileDef.description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
