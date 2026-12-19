"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { ArrowLeft, ArrowRight, Plus } from "lucide-react";
import { EDITIONS, type Edition } from "@/data/editions";
import { useCart } from "@/context/CartContext";
import { ArtisanBottleModel } from "./three/ArtisanBottleModel";
import { StudioLighting } from "./three/StudioLighting";
import { useInView } from "@/hooks/useInView";

function EditionBottleRig({
  edition,
  spinTrigger,
  spinDirection,
}: {
  edition: Edition;
  spinTrigger: number;
  spinDirection: number;
}) {
  const groupRef = useRef<THREE.Group | null>(null);
  const spinState = useRef({ baseRotationY: 0 });

  useEffect(() => {
    if (spinTrigger === 0) return;
    gsap.to(spinState.current, {
      baseRotationY: spinState.current.baseRotationY + spinDirection * Math.PI * 2,
      duration: 1.05,
      ease: "power3.out",
    });
  }, [spinTrigger, spinDirection]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.rotation.y =
      spinState.current.baseRotationY + Math.sin(t * 0.5) * 0.14;
    groupRef.current.position.y = Math.sin(t * 1.2) * 0.025;
  });

  return (
    <group ref={groupRef}>
      <ArtisanBottleModel
        glassColor={edition.glassColor}
        capColor={edition.capColor}
        editionTitle={edition.name}
        editionBatch={edition.batch}
        editionAccent={edition.accentHex}
        scale={11.5}
      />
    </group>
  );
}

export function EditionSwitcher() {
  const { ref: sectionRef, inView } = useInView("250px");
  const { addItem } = useCart();
  const [activeIndex, setActiveIndex] = useState(0);
  const [spinTrigger, setSpinTrigger] = useState(0);
  const [spinDirection, setSpinDirection] = useState(1);

  const edition = EDITIONS[activeIndex];

  const handleStep = (dir: -1 | 1) => {
    setSpinDirection(dir);
    setSpinTrigger((prev) => prev + 1);
    setActiveIndex((prev) => (prev + dir + EDITIONS.length) % EDITIONS.length);
  };

  const handleAddToBag = () => {
    addItem({
      id: edition.id,
      name: edition.name,
      price: edition.price,
      subtitle: `Batch ${edition.batch} · ${edition.volume}`,
    });
  };

  return (
    <section
      id="editions"
      ref={sectionRef}
      className="relative w-full overflow-hidden border-y border-[#D8D4CA] bg-[#FAF9F6] py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        {/* Top editorial bar */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D8D4CA] pb-6">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#B83227]">
              Seasonal Editions — {edition.number} / 0{EDITIONS.length}
            </p>
            <h2 className="mt-2 font-serif text-4xl font-normal tracking-[-0.01em] text-[#161513] md:text-5xl">
              The Botanical Cellar
            </h2>
          </div>

          {/* Edition quick-index tabs */}
          <div className="flex items-center gap-2">
            {EDITIONS.map((ed, idx) => (
              <button
                key={ed.id}
                type="button"
                onClick={() => {
                  if (idx === activeIndex) return;
                  setSpinDirection(idx > activeIndex ? 1 : -1);
                  setSpinTrigger((prev) => prev + 1);
                  setActiveIndex(idx);
                }}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
                  idx === activeIndex
                    ? "bg-[#161513] text-[#FAF9F6]"
                    : "border border-[#D8D4CA] text-[#5C5852] hover:border-[#161513] hover:text-[#161513]"
                }`}
              >
                {ed.number} · {ed.shortName}
              </button>
            ))}
          </div>
        </div>

        {/* Main Slider Stage: Giant faint watermark behind 3D bottle + Circular Arrows */}
        <div className="relative my-8 flex min-h-[460px] items-center justify-center md:min-h-[540px]">
          {/* Faint oversized watermark */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 flex select-none items-center justify-center overflow-hidden"
          >
            <span className="whitespace-nowrap font-display text-[17vw] uppercase tracking-[-0.02em] text-[#161513]/[0.045] transition-all duration-700 md:text-[13.5vw]">
              {edition.watermark}
            </span>
          </div>

          {/* Left circular arrow */}
          <button
            type="button"
            onClick={() => handleStep(-1)}
            aria-label="Previous edition"
            className="absolute left-0 z-20 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-[#161513] bg-[#FAF9F6]/90 text-[#161513] transition-colors hover:bg-[#161513] hover:text-[#FAF9F6] md:left-4 md:h-14 md:w-14"
          >
            <ArrowLeft className="h-4 w-4 md:h-5 md:w-5" />
          </button>

          {/* 3D Bottle Canvas */}
          <div className="relative z-10 h-[440px] w-full max-w-[540px] md:h-[520px]">
            <Canvas
              dpr={[1, 1.5]}
              frameloop={inView ? "always" : "never"}
              camera={{ position: [0, 0.1, 4.7], fov: 34 }}
              gl={{
                antialias: true,
                alpha: true,
                powerPreference: "high-performance",
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1.08,
              }}
            >
              <Suspense fallback={null}>
                <StudioLighting
                  accentLightColor={edition.lightColor}
                  shadowY={-1.42}
                  shadowOpacity={0.26}
                />
                <EditionBottleRig
                  edition={edition}
                  spinTrigger={spinTrigger}
                  spinDirection={spinDirection}
                />
              </Suspense>
            </Canvas>
          </div>

          {/* Right circular arrow */}
          <button
            type="button"
            onClick={() => handleStep(1)}
            aria-label="Next edition"
            className="absolute right-0 z-20 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-[#161513] bg-[#FAF9F6]/90 text-[#161513] transition-colors hover:bg-[#161513] hover:text-[#FAF9F6] md:right-4 md:h-14 md:w-14"
          >
            <ArrowRight className="h-4 w-4 md:h-5 md:w-5" />
          </button>
        </div>

        {/* Bottom Edition Details & Add to Bag */}
        <div className="grid grid-cols-1 items-end gap-8 border-t border-[#D8D4CA] pt-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#7A756D]">
              Batch {edition.batch} · {edition.origin} · {edition.volume}
            </p>
            <h3 className="mt-2 font-serif text-3xl font-normal text-[#161513] md:text-4xl">
              {edition.name}
            </h3>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#5C5852]">
              {edition.description}
            </p>
          </div>

          <div className="md:col-span-4">
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#7A756D]">
              Tasting Notes
            </p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {edition.notes.map((note) => (
                <li
                  key={note}
                  className="rounded-full border border-[#D8D4CA] bg-[#F4F2EC] px-3.5 py-1 text-xs text-[#161513]"
                >
                  {note}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-between gap-5 md:col-span-3 md:justify-end">
            <div className="text-left md:text-right">
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#7A756D]">
                Single Bottle
              </p>
              <p className="font-serif text-3xl font-normal text-[#161513]">
                ${edition.price}
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddToBag}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#161513] px-6 py-3.5 text-[12px] font-medium uppercase tracking-[0.14em] text-[#FAF9F6] transition-colors hover:bg-[#B83227]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add to Bag</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
