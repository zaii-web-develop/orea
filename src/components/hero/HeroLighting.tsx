"use client";

import React, { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { HeroAnimationState } from "./heroTypes";
import { PARFUM_COLLECTION } from "@/data/products/parfumCollection";
import { FRAGRANCE_WORLDS } from "@/data/products/fragranceWorlds";
import { smoothstep } from "@/components/experience/arcMath";

interface HeroLightingProps {
  animRef: React.MutableRefObject<HeroAnimationState>;
}

/**
 * Refined soft studio lighting rig:
 * - Main key light reduced by 15% (1.75 -> 1.48)
 * - Rear rim light reduced by 20% (2.10 -> 1.68)
 * - Metallic highlight sweep reduced by 15% (2.20 -> 1.85)
 * - Environment Lightformers reduced by 10% for softer, photographically natural reflections
 */
export function HeroLighting({ animRef }: HeroLightingProps) {
  const sweepLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);

  useFrame((_, delta) => {
    const st = animRef.current;
    const dt = Math.min(delta, 0.05);
    const k = 1 - Math.exp(-dt * 5);

    // Final studio reflection sweep at 99%..100% reassembly as well as 1.70s..2.60s arrival
    const reassembleSweep =
      st.scrollProgress > 0.96
        ? Math.min(1, (st.scrollProgress - 0.96) / 0.04)
        : 0;
    const activeSweep =
      reassembleSweep > 0 ? reassembleSweep : st.highlightSweep;

    if (sweepLightRef.current) {
      const sweepAngle = THREE.MathUtils.lerp(-3.6, 3.6, activeSweep);
      const pointerShift = st.interactiveReady ? st.pointerX * 0.95 : 0;
      sweepLightRef.current.position.x = THREE.MathUtils.lerp(
        sweepLightRef.current.position.x,
        sweepAngle + pointerShift,
        k
      );
      const sweepIntensity =
        activeSweep > 0.01 && activeSweep < 0.99
          ? 1.85 * Math.sin(activeSweep * Math.PI)
          : 0.36;
      sweepLightRef.current.intensity = THREE.MathUtils.lerp(
        sweepLightRef.current.intensity,
        sweepIntensity,
        k
      );
    }

    if (rimLightRef.current) {
      if (st.interactiveReady) {
        rimLightRef.current.position.x = THREE.MathUtils.lerp(
          rimLightRef.current.position.x,
          -0.4 - st.pointerX * 0.8,
          k
        );
      }
      // Smoothly tint rim light into active fragrance world palette during Section 04
      const s4Blend = smoothstep(0.12, 0.25, st.s4Progress);
      const def = PARFUM_COLLECTION[st.s4SelectedIndex] ?? PARFUM_COLLECTION[0];
      const worldRim = new THREE.Color(FRAGRANCE_WORLDS[def.id].rimLightColor);
      const baseRim = new THREE.Color("#f4bd6c");
      rimLightRef.current.color.copy(baseRim).lerp(worldRim, s4Blend);
    }
  });

  return (
    <>
      <ambientLight intensity={0.44} color="#fffbf5" />

      {/* Main upper-left daylight key (-15% intensity) */}
      <directionalLight
        position={[-4.2, 5.8, 4.6]}
        intensity={1.48}
        color="#fff9f0"
      />

      {/* Right clean soft edge strip */}
      <directionalLight
        position={[4.6, 2.2, 2.4]}
        intensity={0.82}
        color="#fff4e4"
      />

      {/* Controlled highlight sweep (-15% peak) */}
      <directionalLight
        ref={sweepLightRef}
        position={[-3.6, 3.2, 5.0]}
        intensity={0.36}
        color="#ffefd6"
      />

      {/* Warm amber rear rim (-20% intensity) */}
      <pointLight
        ref={rimLightRef}
        position={[-0.4, 0.4, -3.2]}
        intensity={1.68}
        distance={10}
        color="#f4bd6c"
      />

      {/* Broad soft studio reflections (-10% environment intensity) */}
      <Environment resolution={512}>
        <Lightformer
          form="rect"
          intensity={2.65}
          color="#fffaf3"
          position={[-5.2, 2.4, 3.4]}
          rotation={[0, Math.PI / 3.2, 0]}
          scale={[3.2, 7.2, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.35}
          color="#fff6e8"
          position={[5.0, 1.2, 2.2]}
          rotation={[0, -Math.PI / 2.5, 0]}
          scale={[1.0, 7.2, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.1}
          color="#fffdf9"
          position={[0, 6.2, 1.0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[5.6, 3.2, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.5}
          color="#f4c780"
          position={[0.2, 0.4, -5.2]}
          rotation={[0, 0, 0]}
          scale={[4.5, 5.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.78}
          color="#fffcf8"
          position={[0, 0.2, 6.5]}
          rotation={[0, Math.PI, 0]}
          scale={[4.2, 3.4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.08}
          color="#1d1a16"
          position={[-4.2, 0.5, -1.6]}
          rotation={[0, Math.PI / 2.1, 0]}
          scale={[1.3, 6.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.08}
          color="#1d1a16"
          position={[4.2, 0.5, -1.6]}
          rotation={[0, -Math.PI / 2.1, 0]}
          scale={[1.3, 6.5, 1]}
        />
      </Environment>
    </>
  );
}
