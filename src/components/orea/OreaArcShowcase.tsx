"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { OREA_FLAVOURS, type OreaFlavour } from "@/data/flavours";
import { useCart } from "@/context/CartContext";
import { useFlavour } from "@/context/FlavourContext";

export function OreaArcShowcase() {
  const { addItem } = useCart();
  const { setActiveFlavourById } = useFlavour();

  const stageRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const textPathRef = useRef<SVGTextPathElement | null>(null);

  // Continuous infinite orbital progress (0..5 wrapping seamlessly)
  const animState = useRef({ progress: 0 });
  const targetProgressRef = useRef(0);
  const isPausedRef = useRef(false);
  const isDraggingRef = useRef(false);
  const didDragRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartProgressRef = useRef(0);

  const [centerIndex, setCenterIndex] = useState(0);
  const [hoveredFlavour, setHoveredFlavour] = useState<OreaFlavour | null>(null);
  const lastCenterRef = useRef(0);

  const N = OREA_FLAVOURS.length;

  // 60fps Circular Arc Wheel Animation Loop (zero per-frame React re-renders)
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Gentle continuous slow auto-glide when not hovering or dragging
      if (!isPausedRef.current && !isDraggingRef.current) {
        targetProgressRef.current += dt * 0.16;
      }

      // Smooth exponential damping toward target progress
      const damp = 1 - Math.exp(-6.0 * dt);
      animState.current.progress +=
        (targetProgressRef.current - animState.current.progress) * damp;

      const prog = animState.current.progress;

      // Update active center flavour index only when it actually changes
      const nearest = ((Math.round(prog) % N) + N) % N;
      if (nearest !== lastCenterRef.current) {
        lastCenterRef.current = nearest;
        setCenterIndex(nearest);
      }

      // Gently drift curved SVG typography along the burgundy arch edges
      if (textPathRef.current) {
        const shift = (((prog * 10) % 28) + 28) % 28;
        textPathRef.current.setAttribute("startOffset", `${(2 + shift * 0.4).toFixed(2)}%`);
      }

      const stageW = stageRef.current?.clientWidth ?? 1280;
      const radius = 950; // Virtual circle arc radius (~950px)
      const angleStep = Math.min(0.32, Math.max(0.24, stageW / 4200));

      for (let i = 0; i < N; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;

        // Signed wrapped offset in [-N/2, +N/2] for infinite circular loop
        let offset = (((i - prog) % N) + N) % N;
        if (offset > N / 2) offset -= N;

        const absOff = Math.abs(offset);

        // Virtual circle arc horizontal position + exact parabolic drop (y = offset^2 * 75px)
        const x = Math.sin(offset * angleStep) * radius;
        const y = offset * offset * 75;

        // Scale: 1.15 near center (|offset| <= 0.6), smoothly down to 0.62 at edges (|offset| > 1.0)
        let scale: number;
        if (absOff <= 0.6) {
          scale = 1.15 - (absOff / 0.6) * 0.12;
        } else {
          const edgeT = Math.min(1, (absOff - 0.6) / 1.1);
          scale = 1.03 - edgeT * 0.41; // reaches 0.62 at edges
        }

        // Tilt: offset * 16deg near center -> offset * 22deg on outer edges
        const rotMultiplier = absOff <= 0.6 ? 16 : 16 + Math.min(1, (absOff - 0.6) / 0.8) * 6;
        const rotDeg = offset * rotMultiplier;

        // Z-index: 30 near center, 20 mid, 10 at edges
        const zIndex = absOff <= 0.6 ? 30 : absOff <= 1.0 ? 20 : 10;

        // Opacity: full sharpness at center, 0.85 at outer edges, fade smoothly past 2.2
        let opacity = absOff <= 0.6 ? 1.0 : absOff <= 1.6 ? 0.85 : Math.max(0, 0.85 - (absOff - 1.6) * 1.1);
        opacity = Math.min(1, Math.max(0, opacity));

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rotDeg.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        el.style.zIndex = String(zIndex);
        el.style.opacity = opacity.toFixed(3);
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [N]);

  const rotateToOffset = (delta: number) => {
    const dest = targetProgressRef.current + delta;
    gsap.to(targetProgressRef, {
      current: dest,
      duration: 0.75,
      ease: "power3.out",
      overwrite: true,
    });
  };

  const handleBottleClick = (index: number, flavour: OreaFlavour) => {
    if (didDragRef.current) return;

    // Compute shortest signed offset to bring clicked bottle to center
    let offset = (((index - animState.current.progress) % N) + N) % N;
    if (offset > N / 2) offset -= N;

    if (Math.abs(offset) > 0.25) {
      // Side bottle clicked -> smoothly rotate it to center
      rotateToOffset(offset);
      setActiveFlavourById(flavour.id);
    } else {
      // Center bottle clicked -> sync 3D flavour & add to bag
      setActiveFlavourById(flavour.id);
      addItem({
        id: flavour.id,
        name: flavour.name,
        price: flavour.price,
        subtitle: `${flavour.batchNumber} · ${flavour.volume}`,
      });
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    didDragRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartProgressRef.current = targetProgressRef.current;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 6) didDragRef.current = true;
    targetProgressRef.current = dragStartProgressRef.current - dx * 0.003;
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const activeBadgeFlavour = hoveredFlavour ?? OREA_FLAVOURS[centerIndex];

  return (
    <section
      id="sec-arc"
      ref={stageRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={() => {
        isDraggingRef.current = false;
        isPausedRef.current = false;
        setHoveredFlavour(null);
      }}
      className="relative flex min-h-[92vh] w-full select-none flex-col justify-between overflow-hidden border-t border-[#E2D6CA] bg-[#FAF4EE] pt-14 md:pt-16"
    >
      {/* Top Minimal Header & Left/Right Controls */}
      <div className="relative z-40 mx-auto flex w-full max-w-[1440px] items-center justify-between px-6 md:px-10">
        <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#5E1A22]">
          06 / 06 · Seasonal Wheel
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => rotateToOffset(-1)}
            aria-label="Previous bottle"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#E2D6CA] bg-[#FAF4EE]/90 text-[#1F1512] transition-colors hover:border-[#1F1512] hover:bg-[#1F1512] hover:text-[#FAF4EE]"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => rotateToOffset(1)}
            aria-label="Next bottle"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#E2D6CA] bg-[#FAF4EE]/90 text-[#1F1512] transition-colors hover:border-[#1F1512] hover:bg-[#1F1512] hover:text-[#FAF4EE]"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Center-Bottom Organic Rounded-Diamond / Tilted Arch Velvet Burgundy (#5E1A22) Shape */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[12%] left-1/2 z-10 h-[62%] w-[68vw] max-w-[920px] min-w-[340px] -translate-x-1/2"
      >
        <svg
          viewBox="0 0 920 560"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full overflow-visible"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            {/* Large rounded-diamond / tilted arch with rx=85 corners, rotated -6deg */}
            <rect
              id="oreaBurgundyArch"
              x="70"
              y="55"
              width="780"
              height="520"
              rx="85"
              ry="85"
            />
            <clipPath id="oreaBurgundyClip">
              <use href="#oreaBurgundyArch" />
            </clipPath>
            {/* Curved text path running cleanly inside left, top, and right edges */}
            <path
              id="oreaArchTextPath"
              d="M 118,520 L 118,165 Q 118,105 178,105 L 742,105 Q 802,105 802,165 L 802,520"
            />
          </defs>

          <g transform="rotate(-6 460 320)">
            <use href="#oreaBurgundyArch" fill="#5E1A22" />
            <g clipPath="url(#oreaBurgundyClip)">
              <text
                fill="#C95D5B"
                fillOpacity="0.65"
                fontSize="44"
                letterSpacing="12"
                fontWeight="400"
                fontFamily="var(--font-cormorant), Georgia, serif"
              >
                <textPath
                  ref={textPathRef}
                  href="#oreaArchTextPath"
                  startOffset="4%"
                >
                  ORÉA  ◆  BOTANICAL ELIXIRS  ◆  SMALL BATCH  ◆  ORÉA  ◆  BOTANICAL ELIXIRS
                </textPath>
              </text>
            </g>
          </g>
        </svg>
      </div>

      {/* Circular Arc Bottle Carousel — Overlapping BOTH Cream Top & Burgundy Bottom */}
      <div className="relative z-20 mx-auto flex h-[56vh] min-h-[420px] w-full max-w-[1440px] items-center justify-center">
        {OREA_FLAVOURS.map((flavour, idx) => (
          <button
            key={flavour.id}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            type="button"
            onMouseEnter={() => {
              isPausedRef.current = true;
              setHoveredFlavour(flavour);
            }}
            onMouseLeave={() => {
              isPausedRef.current = false;
              setHoveredFlavour((prev) => (prev?.id === flavour.id ? null : prev));
            }}
            onClick={() => handleBottleClick(idx, flavour)}
            className="absolute flex cursor-pointer items-center justify-center bg-transparent p-0 focus:outline-none will-change-transform"
          >
            <img
              src={flavour.bottleImagePath}
              alt={`ORÉA ${flavour.name}`}
              draggable={false}
              style={{
                filter: "drop-shadow(0 28px 32px rgba(31,21,18,0.22))",
              }}
              className="h-[290px] w-auto object-contain sm:h-[340px] md:h-[380px] lg:h-[420px]"
            />
          </button>
        ))}

        {/* Single Minimal Floating White Pill Badge near the active/hovered center bottle */}
        <button
          type="button"
          onClick={() => {
            setActiveFlavourById(activeBadgeFlavour.id);
            addItem({
              id: activeBadgeFlavour.id,
              name: activeBadgeFlavour.name,
              price: activeBadgeFlavour.price,
              subtitle: `${activeBadgeFlavour.batchNumber} · ${activeBadgeFlavour.volume}`,
            });
          }}
          className="absolute bottom-6 left-1/2 z-40 inline-flex -translate-x-1/2 cursor-pointer items-center gap-2 rounded-full bg-white/95 px-4 py-1.5 text-xs font-medium tracking-[0.04em] text-[#1F1512] shadow-md transition-transform duration-300 hover:scale-105"
        >
          <span
            className="text-[11px]"
            style={{ color: activeBadgeFlavour.accentHex }}
          >
            ✦
          </span>
          <span>
            Explore {activeBadgeFlavour.name} — ${activeBadgeFlavour.price}
          </span>
        </button>
      </div>

      {/* Bottom Center Micro Tracking Text inside the Burgundy Shape */}
      <div className="relative z-30 pb-6 text-center">
        <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#FAF4EE]/75">
          DRAG OR CLICK TO EXPLORE
        </p>
      </div>
    </section>
  );
}
