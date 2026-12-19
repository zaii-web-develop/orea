"use client";

import React, { useRef, useEffect } from "react";
import { Environment, Lightformer, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";

interface StudioLightingProps {
  accentLightColor?: string;
  shadowY?: number;
  shadowOpacity?: number;
}

export function StudioLighting({
  accentLightColor = "#E8623C",
  shadowY = -1.39,
  shadowOpacity = 0.3,
}: StudioLightingProps) {
  const rimLightRef = useRef<THREE.PointLight | null>(null);

  useEffect(() => {
    if (!rimLightRef.current) return;
    const target = new THREE.Color(accentLightColor);
    gsap.to(rimLightRef.current.color, {
      r: target.r,
      g: target.g,
      b: target.b,
      duration: 0.85,
      ease: "power2.out",
    });
  }, [accentLightColor]);

  return (
    <>
      <ambientLight intensity={0.75} color="#FAF7F0" />
      <directionalLight
        position={[4, 6, 5]}
        intensity={1.6}
        color="#FFFBF5"
      />
      <directionalLight
        position={[-4, 3, -3]}
        intensity={0.7}
        color="#F2EAE0"
      />
      <pointLight
        ref={rimLightRef}
        position={[2.2, 0.4, -2.2]}
        intensity={3.2}
        distance={8}
        color={accentLightColor}
      />

      {/* Lightweight procedural studio HDRI — zero external network requests */}
      <Environment resolution={128} frames={1}>
        <group rotation={[0, 0, 0]}>
          {/* Overhead diffused softbox */}
          <Lightformer
            form="rect"
            intensity={2.2}
            color="#FFFDF8"
            position={[0, 5, 1]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[8, 6, 1]}
          />
          {/* Left tall editorial bounce strip */}
          <Lightformer
            form="rect"
            intensity={3.0}
            color="#FFFFFF"
            position={[-5, 1.5, 2.5]}
            rotation={[0, Math.PI / 2.6, 0]}
            scale={[2.2, 8, 1]}
          />
          {/* Right warm key reflector */}
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#FFF4E6"
            position={[5, 1.2, 2.0]}
            rotation={[0, -Math.PI / 2.6, 0]}
            scale={[2.4, 7, 1]}
          />
          {/* Back amber glow strip for glass translucency */}
          <Lightformer
            form="rect"
            intensity={1.8}
            color="#FFE4C4"
            position={[0, 0.5, -5]}
            rotation={[0, 0, 0]}
            scale={[5, 6, 1]}
          />
        </group>
      </Environment>

      <ContactShadows
        position={[0, shadowY, 0]}
        opacity={shadowOpacity}
        scale={4.2}
        blur={2.5}
        far={3.2}
        resolution={256}
        frames={1}
        color="#161513"
      />
    </>
  );
}
