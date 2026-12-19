"use client";

import React, { Suspense, useState, useEffect } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { HeroAnimationState } from "./heroTypes";
import { HeroLighting } from "./HeroLighting";
import { AnatomyBottle } from "@/components/experience/AnatomyBottle";
import { CameraRig } from "@/components/experience/CameraRig";
import { FragranceArcGroup } from "@/components/experience/FragranceArcGroup";
import { FragranceSpray } from "@/components/experience/FragranceSpray";
import { BotanicalWorld3D } from "@/components/experience/BotanicalWorld3D";

interface HeroCanvasProps {
  animRef: React.MutableRefObject<HeroAnimationState>;
  onBottleReady: () => void;
  reducedMotion: boolean;
  loadAdditionalFragrances: boolean;
  loadBotanicals: boolean;
}

export function HeroCanvas({
  animRef,
  onBottleReady,
  reducedMotion,
  loadAdditionalFragrances,
  loadBotanicals,
}: HeroCanvasProps) {
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [dprMax, setDprMax] = useState(2);
  const [pageHidden, setPageHidden] = useState(false);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl2") || c.getContext("webgl");
      if (!gl) {
        setWebglAvailable(false);
        onBottleReady();
      }
    } catch {
      setWebglAvailable(false);
      onBottleReady();
    }

    const updateDpr = () => {
      const w = window.innerWidth;
      if (w < 768) setDprMax(1.5);
      else if (w < 1200) setDprMax(1.75);
      else setDprMax(2);
    };
    updateDpr();

    const onVis = () => setPageHidden(document.hidden);
    window.addEventListener("resize", updateDpr);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("resize", updateDpr);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [onBottleReady]);

  if (!webglAvailable) {
    return (
      <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center pt-[4vh]">
        <img
          src="/parfums/orea-signature-fallback.webp"
          alt="ORÉA Signature Eau de Parfum"
          className="h-[58vh] w-auto object-contain drop-shadow-[0_24px_32px_rgba(23,22,19,0.12)] md:h-[68vh]"
        />
      </div>
    );
  }

  return (
    <div className="pointer-events-none absolute inset-0 z-20" aria-hidden="true">
      <Canvas
        frameloop={pageHidden ? "demand" : "always"}
        dpr={[1, dprMax]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.98,
        }}
        camera={{
          position: [0, 0, 4.2],
          fov: 28,
          near: 0.1,
          far: 60,
        }}
      >
        <CameraRig animRef={animRef} reducedMotion={reducedMotion} />
        <HeroLighting animRef={animRef} />
        <Suspense fallback={null}>
          <AnatomyBottle
            animRef={animRef}
            onReady={onBottleReady}
            reducedMotion={reducedMotion}
          />
        </Suspense>
        <FragranceArcGroup
          animRef={animRef}
          reducedMotion={reducedMotion}
          loadAdditional={loadAdditionalFragrances}
        />
        <FragranceSpray animRef={animRef} reducedMotion={reducedMotion} />
        <BotanicalWorld3D
          animRef={animRef}
          reducedMotion={reducedMotion}
          loadBotanicals={loadBotanicals}
        />
      </Canvas>
    </div>
  );
}
