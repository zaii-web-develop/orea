"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { WebGLErrorBoundary } from "@/components/media/WebGLErrorBoundary";
import { FragrancePassageGroup } from "./FragrancePassageGroup";
import { LiquidWordmarkGroup } from "./LiquidWordmarkGroup";
import { FragranceInstallationGroup } from "./FragranceInstallationGroup";

gsap.registerPlugin(ScrollTrigger);

interface ImmersiveWorldJourneyProps {
  reducedMotion: boolean;
}

interface StoryCue {
  id: string;
  chapterLabel: string;
  start: number;
  end: number;
  line1: string;
  line2?: string;
  italicSecond?: boolean;
  align: "center" | "left" | "bottom";
}

const STORY_CUES: StoryCue[] = [
  {
    id: "cue-01",
    chapterLabel: "08 / THE WORLD OF ORÉA",
    start: 0.0,
    end: 0.13,
    line1: "More than",
    line2: "a fragrance.",
    italicSecond: true,
    align: "center",
  },
  {
    id: "cue-02",
    chapterLabel: "01 / THE PASSAGE",
    start: 0.14,
    end: 0.26,
    line1: "A feeling",
    line2: "that stays.",
    italicSecond: true,
    align: "center",
  },
  {
    id: "cue-03",
    chapterLabel: "01 / THE PASSAGE",
    start: 0.27,
    end: 0.37,
    line1: "A world",
    line2: "you can wear.",
    italicSecond: true,
    align: "center",
  },
  {
    id: "cue-04",
    chapterLabel: "02 / THE LIQUID WORDMARK",
    start: 0.42,
    end: 0.61,
    line1: "Pure essence,",
    line2: "sculpted in light.",
    italicSecond: true,
    align: "bottom",
  },
  {
    id: "cue-05",
    chapterLabel: "03 / THE INSTALLATION",
    start: 0.72,
    end: 0.81,
    line1: "Some moments",
    line2: "stay with us.",
    italicSecond: true,
    align: "bottom",
  },
  {
    id: "cue-06",
    chapterLabel: "03 / THE INSTALLATION",
    start: 0.82,
    end: 0.91,
    line1: "A familiar place. A fleeting feeling.",
    line2: "A memory of someone.",
    italicSecond: false,
    align: "bottom",
  },
  {
    id: "cue-07",
    chapterLabel: "03 / THE INSTALLATION",
    start: 0.92,
    end: 1.0,
    line1: "We carry them",
    line2: "in scent.",
    italicSecond: true,
    align: "bottom",
  },
];

function AboutCameraRig({
  progressRef,
  pointerRef,
  reducedMotion,
}: {
  progressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
}) {
  const { camera } = useThree();
  const smoothPos = useRef(new THREE.Vector3(0, 0.1, 13.6));
  const smoothLook = useRef(new THREE.Vector3(0, 0.05, 8.0));

  // Distance-normalized spline for Chapter 01 Infinite Fragrance Passage
  const passageCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.0, 0.14, 13.6),
        new THREE.Vector3(-0.42, 0.22, 10.4),
        new THREE.Vector3(0.46, 0.02, 7.2),
        new THREE.Vector3(-0.34, 0.16, 4.4),
        new THREE.Vector3(0.0, 0.08, 2.35),
      ]),
    []
  );

  // Camera-through-the-letter-O spline (0.62 -> 0.72)
  // Letter_O center is at x = -2.18 * 1.05 = -2.289, y = 0, z = -2.2
  const throughOCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.0, 0.08, 2.35),
        new THREE.Vector3(-1.85, 0.04, 0.45),
        new THREE.Vector3(-2.29, 0.0, -2.2),
        new THREE.Vector3(-1.6, 0.12, -4.3),
        new THREE.Vector3(0.0, 0.42, -4.45),
      ]),
    []
  );

  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = progressRef.current;
    const ptr = pointerRef.current;

    if (p <= 0.38) {
      // Chapter 01: Infinite Fragrance Passage
      const t = THREE.MathUtils.clamp(p / 0.38, 0, 1);
      passageCurve.getPointAt(t, targetPos);
      const lookT = Math.min(t + 0.12, 1);
      passageCurve.getPointAt(lookT, targetLook);
      targetLook.z -= 2.2;
    } else if (p <= 0.62) {
      // Chapter 02: Liquid Crystal Wordmark Hero Framing
      const t = THREE.MathUtils.clamp((p - 0.38) / 0.24, 0, 1);
      targetPos.set(
        Math.sin(t * Math.PI) * 0.25,
        0.08 + Math.sin(t * Math.PI) * 0.08,
        THREE.MathUtils.lerp(2.45, 2.15, t)
      );
      targetLook.set(0, 0.02, -2.2);
    } else if (p <= 0.72) {
      // Chapter 02 -> 03: Geometric Camera-Through-The-Letter-O Transition
      const t = THREE.MathUtils.clamp((p - 0.62) / 0.1, 0, 1);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      throughOCurve.getPointAt(eased, targetPos);
      targetLook.set(
        THREE.MathUtils.lerp(-2.29, 0.0, eased),
        THREE.MathUtils.lerp(0.0, 0.05, eased),
        THREE.MathUtils.lerp(-4.8, -9.6, eased)
      );
    } else {
      // Chapter 03: 115° Orbital Sweep around the 7-Perfume Installation
      const t = THREE.MathUtils.clamp((p - 0.72) / 0.28, 0, 1);
      const angle = THREE.MathUtils.lerp(-0.18, 1.85, t);
      const radius = 5.35;
      targetPos.set(
        Math.sin(angle) * radius,
        0.48 + Math.sin(t * Math.PI) * 0.42,
        -9.6 + Math.cos(angle) * radius
      );
      targetLook.set(0, 0.12, -9.6);
    }

    // Restrained pointer parallax (±2.5° yaw / ±1.5° pitch equivalent via look offset)
    if (!reducedMotion) {
      targetPos.x += ptr.x * 0.18;
      targetPos.y += ptr.y * 0.1;
      targetLook.x += ptr.x * 0.14;
      targetLook.y += ptr.y * 0.08;
    }

    const alpha = reducedMotion ? 1 : 1 - Math.exp(-7.5 * dt);
    smoothPos.current.lerp(targetPos, alpha);
    smoothLook.current.lerp(targetLook, alpha);

    camera.position.copy(smoothPos.current);
    camera.lookAt(smoothLook.current);
  });

  return null;
}

export function ImmersiveWorldJourney({
  reducedMotion,
}: ImmersiveWorldJourneyProps) {
  const sectionTrackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<number>(0);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isActive, setIsActive] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [uiProgress, setUiProgress] = useState(0);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Strict active-range gating: pause WebGL frameloop completely when offscreen
  useEffect(() => {
    const el = sectionTrackRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        setIsActive(visible);
      },
      { rootMargin: "220px 0px 220px 0px", threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Pinned GSAP ScrollTrigger (works regardless of ancestor overflow-x: hidden)
  useEffect(() => {
    const el = sectionTrackRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        id: "orea-about-journey",
        trigger: el,
        start: "top top",
        end: isMobile ? "+=260%" : "+=320%",
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        scrub: 0.55,
        invalidateOnRefresh: true,
        refreshPriority: 30,
        onUpdate: (self) => {
          progressRef.current = self.progress;
          setUiProgress((prev) =>
            Math.abs(prev - self.progress) > 0.008 ? self.progress : prev
          );
        },
      });
    }, sectionTrackRef);

    return () => ctx.revert();
  }, [isMobile]);

  const handlePointerMove: React.PointerEventHandler<HTMLDivElement> = (e) => {
    if (reducedMotion || isMobile) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    pointerRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
    pointerRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
  };

  const handlePointerLeave = () => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
  };

  // Compute active editorial cue
  const activeCue =
    STORY_CUES.find((c) => uiProgress >= c.start && uiProgress <= c.end) ??
    null;

  const activeChapterIdx = uiProgress < 0.38 ? 0 : uiProgress < 0.7 ? 1 : 2;

  return (
    <div className="relative w-full bg-[#F7F4EC]">
      {/* Architectural Burgundy-to-Warm-Porcelain Curved Bridge from Section 07 */}
      <div
        aria-hidden="true"
        className="relative -mt-px h-24 w-full overflow-hidden bg-[#301015] md:h-36"
      >
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <path
            d="M0,160 L0,96 Q720,-28 1440,96 L1440,160 Z"
            fill="#F7F4EC"
          />
        </svg>
      </div>

      {/* Pinned 100svh Viewport for Chapters 01, 02 & 03 */}
      <div
        ref={sectionTrackRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative h-[100svh] w-full overflow-hidden bg-[#F7F4EC]"
      >
        <div className="relative h-full w-full overflow-hidden bg-[#F7F4EC]">
          {/* Dedicated Scoped WebGL Canvas (Single Context for Chapters 01–03) */}
          <WebGLErrorBoundary label="About 3D World">
            <Canvas
              frameloop={isActive ? "always" : "never"}
              dpr={isMobile ? [1, 1.15] : [1, 1.35]}
              camera={{ fov: isMobile ? 48 : 38, near: 0.1, far: 60 }}
              gl={{
                antialias: true,
                alpha: false,
                localClippingEnabled: true,
                powerPreference: "high-performance",
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1.08,
              }}
              className="h-full w-full"
            >
              <color attach="background" args={["#F7F4EC"]} />
              <fog attach="fog" args={["#F7F4EC", 9.5, 24]} />

              {/* Fast Controlled Warm Studio 3-Point + Hemisphere Lighting */}
              <hemisphereLight args={["#FFFDF7", "#D9CCB8", 0.95]} />
              <ambientLight intensity={0.48} color="#FFF8EE" />
              <directionalLight
                position={[5.5, 8.5, 6.5]}
                intensity={1.75}
                color="#FFF3DF"
              />
              <directionalLight
                position={[-6, 3, -4]}
                intensity={0.9}
                color="#E7C893"
              />
              <pointLight
                position={[0, 1.4, -2.0]}
                intensity={1.35}
                distance={12}
                color="#F2C272"
              />
              <pointLight
                position={[0, 2.2, -9.6]}
                intensity={1.4}
                distance={14}
                color="#FFF1D6"
              />

              <AboutCameraRig
                progressRef={progressRef}
                pointerRef={pointerRef}
                reducedMotion={reducedMotion}
              />

              <Suspense fallback={null}>
                <FragrancePassageGroup
                  progressRef={progressRef}
                  reducedMotion={reducedMotion}
                  isMobile={isMobile}
                />
                <LiquidWordmarkGroup
                  progressRef={progressRef}
                  reducedMotion={reducedMotion}
                />
                <FragranceInstallationGroup
                  progressRef={progressRef}
                  reducedMotion={reducedMotion}
                />
              </Suspense>
            </Canvas>
          </WebGLErrorBoundary>

          {/* Subtle Top & Bottom Atmospheric Vignette for Editorial Contrast */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#F7F4EC]/75 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#F7F4EC]/85 via-[#F7F4EC]/35 to-transparent"
          />

          {/* Chapter Navigation Progress Indicator (Top Right) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[5vw] top-24 z-20 hidden items-center gap-4 text-[10px] uppercase tracking-[0.26em] text-[#5C4E41] md:flex"
          >
            {["01 Passage", "02 Wordmark", "03 Installation"].map(
              (label, idx) => (
                <span
                  key={label}
                  className={`transition-colors duration-500 ${
                    activeChapterIdx === idx
                      ? "font-semibold text-[#211815]"
                      : "opacity-45"
                  }`}
                >
                  {label}
                </span>
              )
            )}
          </div>

          {/* Synchronized Editorial Typography Overlay */}
          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-between px-[6vw] py-20 md:py-16">
            {/* Top Eyebrow */}
            <div className="text-center">
              <p className="text-[11px] font-medium uppercase tracking-[0.32em] text-[#8E6F3E]">
                {activeCue?.chapterLabel ?? "08 / THE WORLD OF ORÉA"}
              </p>
            </div>

            {/* Center or Bottom Masked Headline */}
            <div
              className={`w-full max-w-5xl text-center transition-all duration-700 ease-out ${
                activeCue
                  ? "translate-y-0 opacity-100"
                  : "translate-y-4 opacity-0"
              } ${
                activeCue?.align === "bottom"
                  ? "mt-auto pb-4 md:pb-6"
                  : "my-auto"
              }`}
            >
              {activeCue && (
                <>
                  <h2
                    id={
                      activeCue.id === "cue-01"
                        ? "about-orea-heading"
                        : undefined
                    }
                    className="font-editorial font-normal tracking-[-0.035em] text-[#211815]"
                    style={{
                      fontSize:
                        activeCue.align === "bottom"
                          ? "clamp(34px, 4.4vw, 68px)"
                          : "clamp(54px, 8.2vw, 148px)",
                      lineHeight: activeCue.align === "bottom" ? 1.04 : 0.92,
                    }}
                  >
                    <span className="block">{activeCue.line1}</span>
                    {activeCue.line2 && (
                      <span
                        className={`block ${
                          activeCue.italicSecond ? "italic text-[#3A281E]" : ""
                        }`}
                      >
                        {activeCue.line2}
                      </span>
                    )}
                  </h2>
                </>
              )}
            </div>

            {/* Thin Champagne-Gold Scroll Progress Hairline */}
            <div className="w-full max-w-xs">
              <div className="h-[1px] w-full overflow-hidden bg-[#211815]/12">
                <div
                  className="h-full bg-[#B99A61] transition-[width] duration-150 ease-out"
                  style={{ width: `${Math.round(uiProgress * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Accessible Semantic Brand Narrative for Screen Readers */}
      <div className="sr-only">
        <h2>The World of ORÉA</h2>
        <p>
          More than a fragrance. A feeling that stays. A world you can wear.
          Some moments stay with us long after they have passed — a familiar
          place, a fleeting feeling, a memory of someone. We carry them in scent.
        </p>
      </div>
    </div>
  );
}
