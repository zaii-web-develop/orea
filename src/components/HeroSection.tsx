"use client";

import React, { Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ArrowDownRight } from "lucide-react";
import type Lenis from "lenis";
import { ArtisanBottleModel } from "./three/ArtisanBottleModel";
import { StudioLighting } from "./three/StudioLighting";
import { useInView } from "@/hooks/useInView";

function HeroBottleRig({
  mouseRef,
}: {
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const groupRef = useRef<THREE.Group | null>(null);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    const targetRotY = mouseRef.current.x * 0.38 + Math.sin(t * 0.45) * 0.08;
    const targetRotX = mouseRef.current.y * 0.14;
    const targetFloatY = Math.sin(t * 1.1) * 0.035;

    const damp = 1 - Math.exp(-4.5 * delta);
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotY,
      damp
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotX,
      damp
    );
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetFloatY,
      damp
    );
  });

  return (
    <group ref={groupRef}>
      <ArtisanBottleModel
        glassColor="#C85519"
        capColor="#C8A878"
        editionTitle="Blood Orange & Thyme"
        editionBatch="042"
        editionAccent="#B83227"
        scale={11.8}
      />
    </group>
  );
}

export function HeroSection() {
  const { ref: sectionRef, inView } = useInView("200px");
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      mouseRef.current.x = nx;
      mouseRef.current.y = ny;
    };
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMouseMove);
  }, []);

  const scrollToEditions = () => {
    const el = document.querySelector("#editions");
    if (!el) return;
    const lenis = (window as unknown as { __solisLenis?: Lenis }).__solisLenis;
    if (lenis) {
      lenis.scrollTo(el as HTMLElement, { offset: -64, duration: 1.25 });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative flex min-h-[calc(100vh-4rem)] w-full flex-col justify-between overflow-hidden bg-[#F4F2EC] px-6 py-8 md:px-10 md:py-10"
    >
      {/* Top Row: Eyebrow left + 1px Bordered Spec Box right */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] items-start justify-between gap-6">
        <div className="flex items-center gap-3">
          <span className="h-2 w-2 rounded-full bg-[#B83227]" />
          <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#5C5852]">
            Autumn Release · Botanical Apothecary
          </span>
        </div>

        {/* Crisp 1px Bordered Editorial Spec Box */}
        <div className="border border-[#161513] bg-[#F4F2EC]/85 backdrop-blur-xs">
          <div className="grid grid-cols-3 divide-x divide-[#D8D4CA] text-[11px]">
            <div className="px-3.5 py-2.5 md:px-4">
              <p className="text-[9px] uppercase tracking-[0.18em] text-[#7A756D]">
                Batch
              </p>
              <p className="mt-0.5 font-medium tracking-[0.06em] text-[#161513]">
                042
              </p>
            </div>
            <div className="px-3.5 py-2.5 md:px-4">
              <p className="text-[9px] uppercase tracking-[0.18em] text-[#7A756D]">
                Volume
              </p>
              <p className="mt-0.5 font-medium tracking-[0.06em] text-[#161513]">
                330ml
              </p>
            </div>
            <div className="px-3.5 py-2.5 md:px-4">
              <p className="text-[9px] uppercase tracking-[0.18em] text-[#7A756D]">
                Origin
              </p>
              <p className="mt-0.5 font-medium tracking-[0.06em] text-[#161513]">
                Hand-Pressed
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Center Stage: Oversized Poster Type BEHIND the 3D Bottle */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
        {/* Layer 0: Giant condensed display poster typography */}
        <div
          aria-hidden="true"
          className="z-0 flex w-full select-none flex-col items-center justify-center text-center leading-[0.84]"
        >
          <span className="font-display text-[20vw] uppercase tracking-[-0.02em] text-[#161513] sm:text-[18vw] lg:text-[16.5vw]">
            SMALL BATCH
          </span>
          <span className="font-display text-[20vw] uppercase tracking-[-0.02em] text-[#161513]/[0.12] sm:text-[18vw] lg:text-[16.5vw]">
            CRAFTED
          </span>
        </div>

        {/* Layer 1: Centered Three.js 3D Bottle */}
        <div className="absolute inset-0 z-10 flex items-center justify-center">
          <div className="h-[78vh] w-full max-w-[680px]">
            <Canvas
              dpr={[1, 1.5]}
              frameloop={inView ? "always" : "never"}
              camera={{ position: [0, 0.12, 4.9], fov: 34 }}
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
                  accentLightColor="#E8623C"
                  shadowY={-1.44}
                  shadowOpacity={0.34}
                />
                <HeroBottleRig mouseRef={mouseRef} />
              </Suspense>
            </Canvas>
          </div>
        </div>
      </div>

      {/* Bottom Row: Tagline + Pill CTA left, Edition stamp right */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
        <div className="max-w-sm">
          <p className="font-serif text-xl leading-snug text-[#161513] md:text-2xl">
            Cold-macerated botanical elixirs, bottled in UV-protective amber
            glass.
          </p>
          <div className="mt-5 flex items-center gap-4">
            <button
              type="button"
              onClick={scrollToEditions}
              className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-[#161513] px-6 py-3 text-[12px] font-medium uppercase tracking-[0.15em] text-[#FAF9F6] transition-colors hover:bg-[#B83227]"
            >
              <span>Explore Editions</span>
              <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </button>
          </div>
        </div>

        <div className="hidden text-right sm:block">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#7A756D]">
            Interactive Studio View
          </p>
          <p className="mt-1 font-serif text-base italic text-[#5C5852]">
            Move cursor to inspect amber refraction
          </p>
        </div>
      </div>
    </section>
  );
}
