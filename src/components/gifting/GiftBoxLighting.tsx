"use client";

import React, { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";

interface GiftBoxLightingProps {
  /** Subtle illumination sweep trigger (e.g. on 3/3 completion or closing settle) */
  sweepTick?: number;
  isMobile?: boolean;
}

export function GiftBoxLighting({
  sweepTick = 0,
  isMobile = false,
}: GiftBoxLightingProps) {
  const sweepLightRef = useRef<THREE.DirectionalLight>(null);
  const lastSweepTickRef = useRef(sweepTick);
  const sweepProgressRef = useRef(1);

  useFrame((_, delta) => {
    if (sweepTick !== lastSweepTickRef.current) {
      lastSweepTickRef.current = sweepTick;
      sweepProgressRef.current = 0;
    }

    const light = sweepLightRef.current;
    if (!light) return;

    if (sweepProgressRef.current < 1) {
      sweepProgressRef.current = Math.min(1, sweepProgressRef.current + delta * 0.72);
      const t = sweepProgressRef.current;
      // Narrow champagne-gold highlight sweeping gracefully across the box
      const x = THREE.MathUtils.lerp(-4.2, 4.2, t);
      const bell = Math.sin(t * Math.PI);
      light.position.set(x, 2.8, 2.4);
      light.intensity = 0.35 + bell * 1.65;
    } else {
      light.intensity = THREE.MathUtils.lerp(light.intensity, 0.35, 0.08);
    }
  });

  return (
    <>
      {/* Restrained dark burgundy ambient fill */}
      <ambientLight intensity={0.42} color="#F7ECE0" />

      {/* Large warm key softbox */}
      <directionalLight
        position={[-3.2, 4.6, 3.6]}
        intensity={1.75}
        color="#FFF4E4"
        castShadow={!isMobile}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0004}
      />

      {/* Narrow champagne-gold rim light */}
      <directionalLight
        position={[3.4, 2.6, -3.2]}
        intensity={1.35}
        color="#E9C789"
      />

      {/* Soft overhead boutique fill */}
      <directionalLight
        position={[0.0, 5.2, 0.8]}
        intensity={0.62}
        color="#FFF8F0"
      />

      {/* Controlled gold reflection sweep light */}
      <directionalLight
        ref={sweepLightRef}
        position={[-2.5, 2.8, 2.4]}
        intensity={0.35}
        color="#F0CE8D"
      />

      {/* Shared studio environment lighting for realistic crystal, gold foil, ivory paper & satin */}
      <Environment
        resolution={isMobile ? 128 : 256}
        frames={1}
        environmentIntensity={0.86}
      >
        {/* Warm key softbox strip */}
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#FFF5E6"
          position={[-4.2, 2.4, 2.2]}
          rotation={[0, Math.PI / 2.8, 0]}
          scale={[3.2, 6.2, 1]}
        />
        {/* Narrow champagne-gold rim strip */}
        <Lightformer
          form="rect"
          intensity={2.1}
          color="#E5C07B"
          position={[4.2, 1.8, -2.0]}
          rotation={[0, -Math.PI / 1.4, 0]}
          scale={[1.4, 6.0, 1]}
        />
        {/* Soft overhead ring fill */}
        <Lightformer
          form="ring"
          intensity={1.15}
          color="#FFF9F0"
          position={[0, 5.8, 0.2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={5.2}
        />
        {/* Subtle burgundy negative-fill bounce on floor */}
        <Lightformer
          form="rect"
          intensity={0.45}
          color="#5B1929"
          position={[0, -2.5, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[8, 8, 1]}
        />
      </Environment>

      {/* Soft contact shadow anchoring the rigid ivory box (baked once, restrained density) */}
      <ContactShadows
        position={[0, -0.015, 0]}
        frames={1}
        opacity={0.42}
        scale={6.5}
        blur={2.4}
        far={2.6}
        resolution={isMobile ? 128 : 256}
        color="#170609"
      />
    </>
  );
}
