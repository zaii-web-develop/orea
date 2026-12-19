"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { HeroAnimationState } from "@/components/hero/heroTypes";
import { PARFUM_COLLECTION } from "@/data/products/parfumCollection";
import { FRAGRANCE_WORLDS, NoteTier } from "@/data/products/fragranceWorlds";
import { smoothstep } from "./arcMath";

interface EssenceWithinOverlayProps {
  animRef: React.MutableRefObject<HeroAnimationState>;
  onDarkWorldChange: (isDark: boolean) => void;
}

const NOTE_LAYOUT: Record<
  NoteTier,
  { num: string; side: "left" | "right"; xPct: number; yPct: number; reveal: [number, number] }
> = {
  top: { num: "01", side: "left", xPct: 6, yPct: 30, reveal: [0.71, 0.76] },
  heart: { num: "02", side: "right", xPct: 74, yPct: 47, reveal: [0.76, 0.81] },
  base: { num: "03", side: "left", xPct: 6, yPct: 68, reveal: [0.80, 0.85] },
};

/**
 * Section 04 ("The Essence Within") dynamic editorial overlay:
 * - Fragrance-specific studio background & mist veil
 * - Phase 02: 04 / THE ESSENCE WITHIN + selected fragrance name
 * - Phase 03-04: "It begins with a single breath."
 * - Phase 07: Interactive Top / Heart / Base Notes with real 3D-projected SVG leader lines
 * - Phase 08-09: Oversized beauty campaign headline ("Golden. Timeless.", "Deep. Magnetic.", etc.)
 */
export function EssenceWithinOverlay({
  animRef,
  onDarkWorldChange,
}: EssenceWithinOverlayProps) {
  const bgRef = useRef<HTMLDivElement>(null);
  const mistVeilRef = useRef<HTMLDivElement>(null);
  const introTitleRef = useRef<HTMLDivElement>(null);
  const breathRef = useRef<HTMLDivElement>(null);
  const beautyRef = useRef<HTMLDivElement>(null);
  const mobileNotesRef = useRef<HTMLDivElement>(null);
  const sprayBtnRef = useRef<HTMLButtonElement>(null);
  const sprayLineRef = useRef<SVGPathElement>(null);
  const sprayDotRef = useRef<SVGCircleElement>(null);
  const sprayHoldRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastSprayTsRef = useRef<number>(0);
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    setIsTouch(
      window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768
    );
  }, []);

  const triggerSprayBurst = useCallback(() => {
    const now = performance.now();
    if (now - lastSprayTsRef.current < 420) return;
    lastSprayTsRef.current = now;

    const st = animRef.current;
    st.manualSprayBurstAge = 0;

    // Physical atomizer compression (110ms down -> 220ms smooth return)
    const proxy = { p: st.manualNozzlePress };
    gsap
      .timeline()
      .to(proxy, {
        p: 1,
        duration: 0.11,
        ease: "power2.out",
        onUpdate: () => {
          st.manualNozzlePress = proxy.p;
        },
      })
      .to(proxy, {
        p: 0,
        duration: 0.22,
        ease: "power2.inOut",
        onUpdate: () => {
          st.manualNozzlePress = proxy.p;
        },
      });
  }, [animRef]);

  const stopHoldSpray = useCallback(() => {
    if (sprayHoldRef.current) {
      clearInterval(sprayHoldRef.current);
      sprayHoldRef.current = null;
    }
  }, []);

  const startHoldSpray = useCallback(() => {
    triggerSprayBurst();
    stopHoldSpray();
    sprayHoldRef.current = setInterval(triggerSprayBurst, 680);
  }, [triggerSprayBurst, stopHoldSpray]);

  useEffect(() => stopHoldSpray, [stopHoldSpray]);

  const pathRefs = useRef<Record<NoteTier, SVGPathElement | null>>({
    top: null,
    heart: null,
    base: null,
  });
  const dotRefs = useRef<Record<NoteTier, SVGCircleElement | null>>({
    top: null,
    heart: null,
    base: null,
  });
  const cardRefs = useRef<Record<NoteTier, HTMLButtonElement | null>>({
    top: null,
    heart: null,
    base: null,
  });

  const lastIdxRef = useRef(0);
  const lastDarkRef = useRef(false);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [hoveredTier, setHoveredTier] = useState<NoteTier | null>(null);
  const [mobileTier, setMobileTier] = useState<NoteTier>("top");

  useEffect(() => {
    animRef.current.hoveredNote = hoveredTier;
  }, [hoveredTier, animRef]);

  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const st = animRef.current;
      const s4 = st.s4Progress;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isMobile = vw < 768;

      if (st.s4SelectedIndex !== lastIdxRef.current) {
        lastIdxRef.current = st.s4SelectedIndex;
        setSelectedIdx(st.s4SelectedIndex);
      }

      const def = PARFUM_COLLECTION[st.s4SelectedIndex] ?? PARFUM_COLLECTION[0];
      const world = FRAGRANCE_WORLDS[def.id];
      const darkNow = world.isDark && s4 >= 0.14;
      if (darkNow !== lastDarkRef.current) {
        lastDarkRef.current = darkNow;
        onDarkWorldChange(darkNow);
      }

      // 1. Selected Fragrance World Background (Phase 02: 12% -> 25%)
      if (bgRef.current) {
        bgRef.current.style.opacity = smoothstep(0.12, 0.25, s4).toFixed(3);
      }

      // 2. Phase 05 subtle mist luminance veil (46% -> 57%, resolves completely clear)
      if (mistVeilRef.current) {
        const veil =
          smoothstep(0.46, 0.51, s4) * (1 - smoothstep(0.52, 0.59, s4));
        mistVeilRef.current.style.opacity = (veil * 0.42).toFixed(3);
      }

      // 3. Phase 02 Eyebrow + Fragrance Name (14% -> 30%)
      if (introTitleRef.current) {
        const op =
          smoothstep(0.14, 0.22, s4) * (1 - smoothstep(0.28, 0.34, s4));
        introTitleRef.current.style.opacity = op.toFixed(3);
        introTitleRef.current.style.transform = `translate3d(0, ${(
          (1 - smoothstep(0.14, 0.22, s4)) *
          14
        ).toFixed(1)}px, 0)`;
      }

      // 4. Phase 03-04 Editorial Phrase ("It begins with a single breath.", 28% -> 46%)
      if (breathRef.current) {
        const op =
          smoothstep(0.28, 0.34, s4) * (1 - smoothstep(0.43, 0.48, s4));
        breathRef.current.style.opacity = op.toFixed(3);
        breathRef.current.style.transform = `translate3d(0, ${(
          (1 - smoothstep(0.28, 0.34, s4)) *
          12
        ).toFixed(1)}px, 0)`;
      }

      // 4b. Feature 04 Interactive Spray CTA + Leader Line (open-cap window 28% -> 82%)
      const sprayVis =
        smoothstep(0.28, 0.34, s4) * (1 - smoothstep(0.76, 0.84, s4));
      if (sprayBtnRef.current) {
        sprayBtnRef.current.style.opacity = sprayVis.toFixed(3);
        sprayBtnRef.current.style.pointerEvents =
          sprayVis > 0.35 ? "auto" : "none";
      }
      if (sprayLineRef.current && sprayDotRef.current) {
        const noz = st.sprayNozzleScreen;
        const showLine = sprayVis > 0.25 && noz.visible && !isMobile;
        if (showLine && sprayBtnRef.current) {
          const btnRect = sprayBtnRef.current.getBoundingClientRect();
          const startX = btnRect.left - 8;
          const startY = btnRect.top + btnRect.height * 0.5;
          const midX = (startX + noz.x) * 0.5;
          sprayLineRef.current.setAttribute(
            "d",
            `M ${startX.toFixed(1)} ${startY.toFixed(1)} Q ${midX.toFixed(
              1
            )} ${startY.toFixed(1)} ${noz.x.toFixed(1)} ${noz.y.toFixed(1)}`
          );
          sprayLineRef.current.style.opacity = (sprayVis * 0.72).toFixed(3);
          sprayDotRef.current.setAttribute("cx", noz.x.toFixed(1));
          sprayDotRef.current.setAttribute("cy", noz.y.toFixed(1));
          sprayDotRef.current.style.opacity = sprayVis.toFixed(3);
        } else {
          sprayLineRef.current.style.opacity = "0";
          sprayDotRef.current.style.opacity = "0";
        }
      }

      // 5. Phase 07 Interactive Top / Heart / Base Notes + 3D-Projected SVG Leader Lines
      const notesOut = 1 - smoothstep(0.84, 0.88, s4);
      if (mobileNotesRef.current) {
        const mop = smoothstep(0.70, 0.75, s4) * notesOut;
        mobileNotesRef.current.style.opacity = mop.toFixed(3);
        mobileNotesRef.current.style.pointerEvents = mop > 0.25 ? "auto" : "none";
      }

      (["top", "heart", "base"] as NoteTier[]).forEach((tier) => {
        const cfg = NOTE_LAYOUT[tier];
        const rev = smoothstep(cfg.reveal[0], cfg.reveal[1], s4);
        const vis = rev * notesOut;
        const anchor = st.noteAnchors[tier];
        const pathEl = pathRefs.current[tier];
        const dotEl = dotRefs.current[tier];
        const cardEl = cardRefs.current[tier];

        if (vis <= 0.01 || !anchor || !anchor.visible || isMobile) {
          if (pathEl) pathEl.style.opacity = "0";
          if (dotEl) dotEl.style.opacity = "0";
          if (cardEl) {
            cardEl.style.opacity = "0";
            cardEl.style.pointerEvents = "none";
          }
          return;
        }

        const labelX = (cfg.xPct / 100) * vw;
        const labelY = (cfg.yPct / 100) * vh;
        const endX =
          cfg.side === "left"
            ? Math.min(anchor.x - 28, labelX + 195)
            : Math.max(anchor.x + 28, labelX - 18);
        const elbowX =
          cfg.side === "left"
            ? anchor.x - Math.min(48, Math.abs(anchor.x - endX) * 0.45)
            : anchor.x + Math.min(48, Math.abs(endX - anchor.x) * 0.45);

        if (pathEl) {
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
        if (dotEl) {
          dotEl.setAttribute("cx", anchor.x.toFixed(1));
          dotEl.setAttribute("cy", anchor.y.toFixed(1));
          dotEl.style.opacity = vis.toFixed(3);
        }
        if (cardEl) {
          cardEl.style.opacity = vis.toFixed(3);
          cardEl.style.transform = `translate3d(0, ${((1 - vis) * 10).toFixed(
            1
          )}px, 0)`;
          cardEl.style.pointerEvents = vis > 0.3 ? "auto" : "none";
        }
      });

      // 6. Phase 08-09 Signature Beauty Campaign Headline (87% -> 100%, exits cleanly in S05 Phase 01)
      if (beautyRef.current) {
        const op =
          smoothstep(0.87, 0.94, s4) * (1 - smoothstep(0.0, 0.12, st.s5Progress));
        beautyRef.current.style.opacity = op.toFixed(3);
        beautyRef.current.style.transform = `translate3d(0, ${((1 - op) * 18).toFixed(
          1
        )}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [animRef, onDarkWorldChange]);

  const def = PARFUM_COLLECTION[selectedIdx] ?? PARFUM_COLLECTION[0];
  const world = FRAGRANCE_WORLDS[def.id];
  const ink = world.isDark ? "#F8F6F0" : "#171613";
  const subInk = world.isDark ? "rgba(248,246,240,0.68)" : "rgba(23,22,19,0.62)";
  const lineCol = world.isDark ? "rgba(248,246,240,0.42)" : "rgba(36,32,27,0.42)";

  return (
    <>
      {/* Dynamic Fragrance World Background (z-0, above Section 03 backdrop) */}
      <div
        ref={bgRef}
        className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-colors duration-700"
        style={{
          background: `radial-gradient(circle at 50% 48%, ${world.background} 0%, ${world.background} 55%, ${world.secondary}55 100%)`,
        }}
        aria-hidden="true"
      />

      {/* Phase 05 Subtle Mist Luminance Veil (z-25, above canvas during macro mist fly-through) */}
      <div
        ref={mistVeilRef}
        className="pointer-events-none absolute inset-0 z-25 opacity-0"
        style={{
          background: `radial-gradient(circle at 50% 45%, ${world.mistColor}AA 0%, ${world.background}33 65%, transparent 100%)`,
        }}
        aria-hidden="true"
      />

      {/* Section 04 Editorial Typography & Interactive Notes (z-30) */}
      <div
        className="pointer-events-none absolute inset-0 z-30"
        style={{ color: ink }}
      >
        {/* Phase 02: Eyebrow + Fragrance Name */}
        <div
          ref={introTitleRef}
          className="absolute left-[5vw] top-[92px] opacity-0 md:left-[4vw] md:top-[108px]"
        >
          <p
            className="text-[11px] font-medium uppercase tracking-[0.24em]"
            style={{ color: world.accent }}
          >
            04 / THE ESSENCE WITHIN
          </p>
          <h2 className="font-editorial mt-2 text-4xl font-normal leading-none md:text-6xl">
            {world.name}
          </h2>
        </div>

        {/* Phase 03-04: Macro Opening Editorial Phrase */}
        <div
          ref={breathRef}
          className="absolute bottom-[10%] left-[5vw] opacity-0 md:bottom-[14%] md:left-[4vw]"
        >
          <p className="font-editorial text-3xl font-light italic leading-[1.08] md:text-5xl">
            It begins
            <br />
            with a single breath.
          </p>
        </div>

        {/* Phase 07: 3D-Projected 1px SVG Leader Lines for Top / Heart / Base Notes */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {(["top", "heart", "base"] as NoteTier[]).map((tier) => {
            const isHot = hoveredTier === tier;
            return (
              <g key={tier}>
                <path
                  ref={(el) => {
                    pathRefs.current[tier] = el;
                  }}
                  fill="none"
                  stroke={isHot ? world.accent : lineCol}
                  strokeWidth={isHot ? 1.4 : 1}
                  style={{ opacity: 0, transition: "stroke 200ms ease" }}
                />
                <circle
                  ref={(el) => {
                    dotRefs.current[tier] = el;
                  }}
                  r={isHot ? 4 : 3}
                  fill={world.accent}
                  stroke={world.background}
                  strokeWidth={1.2}
                  style={{ opacity: 0 }}
                />
              </g>
            );
          })}
          {/* Feature 04: Interactive Spray Leader Line to Live 3D Nozzle */}
          <path
            ref={sprayLineRef}
            fill="none"
            stroke={world.accent}
            strokeWidth={1}
            strokeDasharray="3 4"
            style={{ opacity: 0 }}
          />
          <circle
            ref={sprayDotRef}
            r={3.5}
            fill={world.accent}
            stroke={world.background}
            strokeWidth={1.2}
            style={{ opacity: 0 }}
          />
        </svg>

        {/* Feature 04: Optional Interactive Spray Control ("Press to spray." / "Tap to spray.") */}
        <button
          ref={sprayBtnRef}
          type="button"
          onPointerDown={startHoldSpray}
          onPointerUp={stopHoldSpray}
          onPointerLeave={stopHoldSpray}
          onPointerCancel={stopHoldSpray}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              triggerSprayBurst();
            }
          }}
          aria-label={`Spray ${world.name}`}
          style={{
            opacity: 0,
            borderColor: world.accent,
            color: ink,
          }}
          className="pointer-events-none absolute right-[5vw] top-[34%] z-40 inline-flex min-h-[44px] items-center gap-2.5 rounded-full border bg-black/5 px-5 py-2 text-[11px] font-medium uppercase tracking-[0.22em] backdrop-blur-sm transition-transform active:scale-95 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A463] md:right-[8vw] md:top-[28%]"
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full animate-pulse"
            style={{ backgroundColor: world.accent }}
          />
          <span>{isTouch ? "Tap to spray." : "Press to spray."}</span>
        </button>

        {/* Phase 07: Desktop Sequential Fragrance Note Labels */}
        {(["top", "heart", "base"] as NoteTier[]).map((tier) => {
          const cfg = NOTE_LAYOUT[tier];
          const note = world.notes[tier];
          const isHot = hoveredTier === tier;
          return (
            <button
              key={tier}
              ref={(el) => {
                cardRefs.current[tier] = el;
              }}
              type="button"
              onMouseEnter={() => setHoveredTier(tier)}
              onMouseLeave={() => setHoveredTier(null)}
              onFocus={() => setHoveredTier(tier)}
              onBlur={() => setHoveredTier(null)}
              style={{
                left: `${cfg.xPct}%`,
                top: `${cfg.yPct}%`,
                opacity: 0,
              }}
              className="absolute hidden w-[210px] -translate-y-1/2 text-left focus:outline-none md:block"
            >
              <p
                className="text-[11px] font-medium uppercase tracking-[0.22em]"
                style={{ color: isHot ? world.accent : subInk }}
              >
                {cfg.num} / {note.label}
              </p>
              <p className="font-editorial mt-1 text-2xl font-normal md:text-3xl">
                {note.ingredients}
              </p>
            </button>
          );
        })}

        {/* Phase 07: Compact Mobile Single-Note Inspector */}
        <div
          ref={mobileNotesRef}
          className="absolute bottom-5 left-[5vw] right-[5vw] opacity-0 md:hidden"
          style={{
            paddingBottom: "env(safe-area-inset-bottom, 0px)",
          }}
        >
          <div
            className="border-t pt-3"
            style={{
              borderColor: lineCol,
              backgroundColor: `${world.background}E6`,
            }}
          >
            <div className="flex gap-1.5">
              {(["top", "heart", "base"] as NoteTier[]).map((tier) => {
                const active = mobileTier === tier;
                return (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => {
                      setMobileTier(tier);
                      setHoveredTier(tier);
                    }}
                    className="min-h-[44px] flex-1 rounded-[3px] text-[10px] font-medium uppercase tracking-[0.18em] transition-colors"
                    style={{
                      backgroundColor: active ? world.accent : "transparent",
                      color: active ? "#171613" : ink,
                    }}
                  >
                    {tier}
                  </button>
                );
              })}
            </div>
            <div className="mt-2.5 pb-1">
              <p
                className="text-[10px] uppercase tracking-[0.2em]"
                style={{ color: subInk }}
              >
                {NOTE_LAYOUT[mobileTier].num} / {world.notes[mobileTier].label}
              </p>
              <p className="font-editorial text-2xl">
                {world.notes[mobileTier].ingredients}
              </p>
            </div>
          </div>
        </div>

        {/* Phase 08-09: Oversized Beauty Campaign Headline */}
        <div
          ref={beautyRef}
          className="absolute bottom-[8%] left-[5vw] right-[5vw] flex flex-col items-start justify-between gap-4 opacity-0 md:bottom-[9%] md:left-[4vw] md:right-[4vw] md:flex-row md:items-end"
        >
          <div>
            <p
              className="text-[11px] font-medium uppercase tracking-[0.26em]"
              style={{ color: world.accent }}
            >
              {world.name} · Eau de Parfum
            </p>
            <h3 className="font-sans mt-2 text-[clamp(44px,7.2vw,116px)] font-extrabold leading-[0.88] tracking-[-0.06em]">
              {world.headlineTop}
              <br />
              <span className="font-editorial font-normal italic tracking-[-0.02em]">
                {world.headlineBottom}
              </span>
            </h3>
          </div>

          <p
            className="max-w-xs text-xs leading-relaxed md:text-right md:text-sm"
            style={{ color: subInk }}
          >
            {world.notes.top.ingredients} · {world.notes.heart.ingredients} ·{" "}
            {world.notes.base.ingredients}
          </p>
        </div>
      </div>
    </>
  );
}
