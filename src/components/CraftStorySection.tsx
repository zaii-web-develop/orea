"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CRAFT_STEPS } from "@/data/editions";
import { ArtisanBottleModel } from "./three/ArtisanBottleModel";
import { StudioLighting } from "./three/StudioLighting";
import { useInView } from "@/hooks/useInView";

gsap.registerPlugin(ScrollTrigger);

function CraftBottleChoreography({
  progressRef,
}: {
  progressRef: React.MutableRefObject<number>;
}) {
  const groupRef = useRef<THREE.Group | null>(null);
  const { camera } = useThree();
  const targetLookAt = useRef(new THREE.Vector3(0, 0, 0));

  useFrame((_, delta) => {
    const p = progressRef.current; // 0 -> 1
    const damp = 1 - Math.exp(-5.5 * delta);

    // 3 choreographed scroll keyframes:
    // 0.0 -> Full establishing view (Botanical Extraction)
    // 0.5 -> Orbit + macro zoom toward paper label (Cold Maceration)
    // 1.0 -> Orbit + macro zoom toward slender neck & bronze crown cap (Small-Batch Bottling)
    let targetZ = 4.9;
    let targetY = 0.05;
    let targetX = 0.0;
    let lookY = 0.0;
    let rotY = p * Math.PI * 1.65;
    let rotZ = 0;

    if (p < 0.5) {
      const t = p / 0.5;
      targetZ = THREE.MathUtils.lerp(4.9, 3.15, t);
      targetY = THREE.MathUtils.lerp(0.05, -0.22, t);
      targetX = THREE.MathUtils.lerp(0.0, 0.25, t);
      lookY = THREE.MathUtils.lerp(0.0, -0.25, t);
      rotZ = THREE.MathUtils.lerp(0.0, -0.05, t);
    } else {
      const t = (p - 0.5) / 0.5;
      targetZ = THREE.MathUtils.lerp(3.15, 2.55, t);
      targetY = THREE.MathUtils.lerp(-0.22, 0.92, t);
      targetX = THREE.MathUtils.lerp(0.25, -0.18, t);
      lookY = THREE.MathUtils.lerp(-0.25, 0.88, t);
      rotZ = THREE.MathUtils.lerp(-0.05, 0.06, t);
    }

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, damp);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, damp);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, damp);

    targetLookAt.current.y = THREE.MathUtils.lerp(
      targetLookAt.current.y,
      lookY,
      damp
    );
    camera.lookAt(targetLookAt.current);

    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        rotY,
        damp
      );
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        rotZ,
        damp
      );
    }
  });

  return (
    <group ref={groupRef}>
      <ArtisanBottleModel
        glassColor="#C85519"
        capColor="#C8A878"
        editionTitle="Blood Orange & Thyme"
        editionBatch="042"
        editionAccent="#B83227"
        scale={11.5}
      />
    </group>
  );
}

export function CraftStorySection() {
  const { ref: inViewRef, inView } = useInView("300px");
  const pinSectionRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(0);
  const [activeStep, setActiveStep] = useState(0);
  const [progressPct, setProgressPct] = useState(0);

  useEffect(() => {
    const el = pinSectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top top+=64",
        end: "+=2100",
        pin: true,
        scrub: 0.85,
        anticipatePin: 1,
        onUpdate: (self) => {
          progressRef.current = self.progress;
          setProgressPct(Math.round(self.progress * 100));
          const stepIdx = Math.min(
            CRAFT_STEPS.length - 1,
            Math.floor(self.progress * CRAFT_STEPS.length)
          );
          setActiveStep(stepIdx);
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="craft"
      ref={inViewRef}
      className="relative w-full bg-[#F4F2EC]"
    >
      <div
        ref={pinSectionRef}
        className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-[1440px] flex-col justify-center px-6 py-10 md:px-10"
      >
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Pinned 3D Bottle Stage */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-[24px] border border-[#D8D4CA] bg-[#FAF9F6] p-6 lg:col-span-6 lg:h-[76vh] lg:min-h-[540px]">
            <div className="relative z-10 flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.2em] text-[#7A756D]">
              <span>The Craft · Study {CRAFT_STEPS[activeStep].index}</span>
              <span className="text-[#161513]">{progressPct}%</span>
            </div>

            <div className="relative my-2 h-[360px] w-full flex-1 lg:h-full">
              <Canvas
                dpr={[1, 1.5]}
                frameloop={inView ? "always" : "never"}
                camera={{ position: [0, 0.05, 4.9], fov: 34 }}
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
                    shadowY={-1.42}
                    shadowOpacity={0.28}
                  />
                  <CraftBottleChoreography progressRef={progressRef} />
                </Suspense>
              </Canvas>
            </div>

            {/* Subtle hairline progress bar */}
            <div className="relative z-10">
              <div className="h-[1px] w-full bg-[#D8D4CA]">
                <div
                  className="h-[1px] bg-[#B83227] transition-all duration-150"
                  style={{ width: `${Math.max(4, progressPct)}%` }}
                />
              </div>
              <div className="mt-3 flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-[#7A756D]">
                <span>01 Silhouette</span>
                <span>02 Rag Label</span>
                <span>03 Crown Seal</span>
              </div>
            </div>
          </div>

          {/* Right: 3 Editorial Craft Steps */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#B83227]">
              Atelier Methodology
            </p>
            <h2 className="mt-2 font-serif text-4xl font-normal tracking-[-0.01em] text-[#161513] md:text-5xl">
              From Root to Amber Glass
            </h2>

            <div className="mt-10 divide-y divide-[#D8D4CA] border-y border-[#D8D4CA]">
              {CRAFT_STEPS.map((step, idx) => {
                const isActive = idx === activeStep;
                return (
                  <div
                    key={step.index}
                    className={`py-6 transition-all duration-500 ${
                      isActive ? "opacity-100" : "opacity-35"
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <div className="flex items-baseline gap-4">
                        <span
                          className={`text-xs font-medium tracking-[0.16em] ${
                            isActive ? "text-[#B83227]" : "text-[#7A756D]"
                          }`}
                        >
                          {step.index}
                        </span>
                        <h3 className="font-serif text-2xl font-normal text-[#161513] md:text-3xl">
                          {step.title}
                        </h3>
                      </div>
                      <span className="hidden text-[11px] uppercase tracking-[0.14em] text-[#5C5852] sm:inline">
                        {step.metricValue}
                      </span>
                    </div>

                    <div
                      className={`grid transition-all duration-500 ${
                        isActive
                          ? "mt-3 grid-rows-[1fr] opacity-100"
                          : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden pl-8">
                        <p className="max-w-lg text-sm leading-relaxed text-[#5C5852]">
                          {step.body}
                        </p>
                        <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.2em] text-[#7A756D]">
                          {step.metricLabel}:{" "}
                          <span className="text-[#161513]">
                            {step.metricValue}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
