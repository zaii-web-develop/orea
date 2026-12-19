"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";

interface LiquidGlassPreloaderProps {
  /** Real critical asset progress from 0 to 1 (fonts + initial hero bottle) */
  progress: number;
  /** True once critical hero resources are decoded and ready */
  isAssetsReady: boolean;
  /** Called when the preloader finishes its droplet reveal (or is skipped) */
  onComplete: () => void;
}

const SESSION_KEY = "orea_preloader_seen_v1";

/**
 * FEATURE 01 — Liquid Glass Preloader
 * Immediate optical-crystal SVG wordmark filled progressively with animated
 * golden amber perfume (meniscus wave, absorption gradient, specular glint,
 * micro-bubbles) tracked strictly to real critical asset readiness, followed
 * by a signature golden droplet fall & expanding refractive ripple reveal.
 */
export function LiquidGlassPreloader({
  progress,
  isAssetsReady,
  onComplete,
}: LiquidGlassPreloaderProps) {
  const [shouldRender, setShouldRender] = useState(true);
  const [displayPct, setDisplayPct] = useState(0);
  const [phase, setPhase] = useState<"loading" | "droplet" | "revealing" | "done">("loading");
  const [rippleRadius, setRippleRadius] = useState(0);
  const [wavePhase, setWavePhase] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const dropletRef = useRef<SVGPathElement>(null);
  const smoothProgressRef = useRef(0);
  const targetProgressRef = useRef(progress);
  const startedRevealRef = useRef(false);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  targetProgressRef.current = progress;

  // Guard: skip immediately on repeat visits in same session, restored lower scroll, or reduced motion
  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = window.sessionStorage.getItem(SESSION_KEY) === "1";
    const scrolledDown = window.scrollY > 40;

    if (seen || scrolledDown || reduced) {
      completedRef.current = true;
      setShouldRender(false);
      setPhase("done");
      onCompleteRef.current();
    }
  }, []);

  // Continuous smooth monotonic liquid progress & gentle meniscus wave
  useEffect(() => {
    if (!shouldRender || phase === "done") return;
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      // Monotonic smooth interpolation toward real critical asset progress
      const target = Math.max(smoothProgressRef.current, Math.min(1, targetProgressRef.current));
      smoothProgressRef.current += (target - smoothProgressRef.current) * Math.min(1, dt * 6.5);
      if (target >= 0.99 && smoothProgressRef.current > 0.985) {
        smoothProgressRef.current = 1;
      }

      setDisplayPct(Math.round(smoothProgressRef.current * 100));
      setWavePhase((w) => w + dt * 3.2);

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [shouldRender, phase]);

  // Trigger Signature Droplet Transition as soon as real hero assets are ready
  useEffect(() => {
    if (
      !shouldRender ||
      !isAssetsReady ||
      startedRevealRef.current ||
      completedRef.current
    ) {
      return;
    }

    startedRevealRef.current = true;
    smoothProgressRef.current = 1;
    setDisplayPct(100);
    setPhase("droplet");

    const tl = gsap.timeline({
      onComplete: () => {
        if (completedRef.current) return;
        completedRef.current = true;
        try {
          window.sessionStorage.setItem(SESSION_KEY, "1");
        } catch {
          // Ignore storage errors in private browsing
        }
        setPhase("done");
        setShouldRender(false);
        onCompleteRef.current();
      },
    });

    // 0.00–0.28s: liquid settles; 0.24–0.58s: golden droplet forms; 0.58–0.88s: falls
    if (dropletRef.current) {
      tl.fromTo(
        dropletRef.current,
        { scale: 0, y: 0, opacity: 0, transformOrigin: "50% 0%" },
        { scale: 1, opacity: 1, duration: 0.32, ease: "power2.out" },
        0.18
      ).to(
        dropletRef.current,
        { y: 120, scaleY: 1.35, scaleX: 0.82, opacity: 0.95, duration: 0.32, ease: "power2.in" },
        0.52
      ).to(
        dropletRef.current,
        { opacity: 0, duration: 0.1 },
        0.82
      );
    }

    // 0.82–1.38s: expanding circular refractive ripple reveals live Hero underneath
    const rippleProxy = { r: 0 };
    tl.call(() => setPhase("revealing"), undefined, 0.8)
      .to(
        rippleProxy,
        {
          r: 145,
          duration: 0.56,
          ease: "power3.inOut",
          onUpdate: () => setRippleRadius(rippleProxy.r),
        },
        0.82
      );

    if (rootRef.current) {
      tl.to(
        rootRef.current,
        { opacity: 0, duration: 0.34, ease: "power2.out" },
        1.16
      );
    }

    return () => {
      tl.kill();
    };
  }, [shouldRender, isAssetsReady]);

  const handleSkip = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore storage errors
    }
    setPhase("done");
    setShouldRender(false);
    onCompleteRef.current();
  };

  if (!shouldRender) return null;

  // Compute live liquid surface Y inside SVG viewBox (0..180 height, text sits ~34..148)
  const fillFrac = Math.min(1, Math.max(0, displayPct / 100));
  const surfaceY = 152 - fillFrac * 124;
  const amp = phase === "loading" ? 4.2 : 1.1;

  // Build organic sine-wave meniscus path across 640px SVG width
  const wavePoints: string[] = [];
  for (let x = 0; x <= 640; x += 32) {
    const y =
      surfaceY +
      Math.sin((x / 640) * Math.PI * 3.2 + wavePhase) * amp +
      Math.cos((x / 640) * Math.PI * 5.4 - wavePhase * 0.7) * (amp * 0.42);
    wavePoints.push(`${x === 0 ? "M" : "L"} ${x} ${y.toFixed(2)}`);
  }
  const liquidPath = `${wavePoints.join(" ")} L 640 190 L 0 190 Z`;

  const pctFormatted = String(displayPct).padStart(3, "0");

  return (
    <div
      ref={rootRef}
      role="status"
      aria-live="polite"
      aria-label={`Loading ORÉA, ${displayPct} percent`}
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[#F7F4ED] text-[#211B17] select-none"
      style={
        phase === "revealing" && rippleRadius > 0
          ? {
              WebkitMaskImage: `radial-gradient(circle at 50% 62%, transparent ${rippleRadius}vmax, black ${
                rippleRadius + 8
              }vmax)`,
              maskImage: `radial-gradient(circle at 50% 62%, transparent ${rippleRadius}vmax, black ${
                rippleRadius + 8
              }vmax)`,
            }
          : undefined
      }
    >
      {/* Optical Crystal ORÉA Wordmark with Realistic Liquid Fill */}
      <div className="relative flex flex-col items-center px-6">
        <svg
          viewBox="0 0 640 240"
          className="h-auto w-[min(78vw,460px)] overflow-visible"
          aria-hidden="true"
        >
          <defs>
            {/* Golden Amber Perfume Absorption Gradient */}
            <linearGradient id="oreaPreloaderAmber" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F1C977" stopOpacity="0.92" />
              <stop offset="32%" stopColor="#D69532" stopOpacity="0.95" />
              <stop offset="78%" stopColor="#AD6818" stopOpacity="0.98" />
              <stop offset="100%" stopColor="#7C430C" stopOpacity="1" />
            </linearGradient>

            {/* Crystal Edge Rim Highlight */}
            <linearGradient id="oreaCrystalRim" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
              <stop offset="45%" stopColor="#C8B494" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#9A7E52" stopOpacity="0.65" />
            </linearGradient>

            {/* Clip Path of the Exact ORÉA Serif Wordmark */}
            <clipPath id="oreaWordmarkClip">
              <text
                x="320"
                y="144"
                textAnchor="middle"
                className="font-editorial"
                fontSize="138"
                letterSpacing="26"
                fontWeight="400"
              >
                ORÉA
              </text>
            </clipPath>
          </defs>

          {/* Subtle Glass Cavity Interior */}
          <text
            x="320"
            y="144"
            textAnchor="middle"
            className="font-editorial"
            fontSize="138"
            letterSpacing="26"
            fontWeight="400"
            fill="#EDE6D8"
            fillOpacity="0.55"
          >
            ORÉA
          </text>

          {/* Clipped Golden Liquid + Meniscus Glint + Suspended Micro-Bubbles */}
          <g clipPath="url(#oreaWordmarkClip)">
            <path d={liquidPath} fill="url(#oreaPreloaderAmber)" />
            {/* Thin champagne surface-tension meniscus highlight */}
            <path
              d={wavePoints.join(" ")}
              fill="none"
              stroke="#FFF6DF"
              strokeOpacity="0.82"
              strokeWidth="2.2"
            />
            {/* Minimal suspended micro-bubbles */}
            {fillFrac > 0.25 && (
              <g fill="#FFF9EA" fillOpacity="0.55">
                <circle cx="156" cy={Math.max(surfaceY + 18, 86)} r="2.2" />
                <circle cx="288" cy={Math.max(surfaceY + 26, 98)} r="1.8" />
                <circle cx="412" cy={Math.max(surfaceY + 15, 82)} r="2.4" />
                <circle cx="508" cy={Math.max(surfaceY + 22, 92)} r="1.6" />
              </g>
            )}
          </g>

          {/* Crisp Optical Crystal Outline */}
          <text
            x="320"
            y="144"
            textAnchor="middle"
            className="font-editorial"
            fontSize="138"
            letterSpacing="26"
            fontWeight="400"
            fill="none"
            stroke="url(#oreaCrystalRim)"
            strokeWidth="1.6"
          >
            ORÉA
          </text>

          {/* Signature Golden Perfume Droplet Forming Beneath Wordmark */}
          <path
            ref={dropletRef}
            d="M 320 160 C 320 160 329 175 329 182 C 329 187.2 325 191 320 191 C 315 191 311 187.2 311 182 C 311 175 320 160 320 160 Z"
            fill="url(#oreaPreloaderAmber)"
            opacity="0"
          />
        </svg>

        {/* Minimal Percentage Readout (068%) */}
        <p className="mt-2 font-sans text-[12px] font-medium tracking-[0.34em] text-[#211B17]/70">
          {pctFormatted}%
        </p>
      </div>

      {/* Discreet Skip Action */}
      <button
        type="button"
        onClick={handleSkip}
        className="absolute bottom-8 right-8 text-[11px] font-medium uppercase tracking-[0.24em] text-[#211B17]/48 transition-colors hover:text-[#BFA16A] focus:outline-none focus-visible:underline"
      >
        Skip
      </button>
    </div>
  );
}
