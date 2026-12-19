"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useLoader } from "@react-three/fiber";
import { ABOUT_ASSETS, FRAGRANCE_ASSETS } from "@/lib/assets/assetManifest";

interface FragrancePassageGroupProps {
  progressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  isMobile: boolean;
}

interface PanelSpec {
  id: string;
  image: string;
  position: [number, number, number];
  rotation: [number, number, number];
  size: [number, number];
  driftPhase: number;
}

const PASSAGE_PANELS: PanelSpec[] = [
  {
    id: "panel-jasmine",
    image: ABOUT_ASSETS.jasmine,
    position: [-2.15, 0.35, 10.6],
    rotation: [0.02, 0.24, -0.015],
    size: [1.65, 2.2],
    driftPhase: 0.2,
  },
  {
    id: "panel-still-life",
    image: ABOUT_ASSETS.oreaStillLife,
    position: [2.2, -0.18, 8.7],
    rotation: [-0.02, -0.26, 0.015],
    size: [2.15, 1.48],
    driftPhase: 1.4,
  },
  {
    id: "panel-fashion",
    image: FRAGRANCE_ASSETS.signature.campaignFashion,
    position: [-2.05, 0.12, 6.7],
    rotation: [0.015, 0.22, -0.01],
    size: [1.72, 2.28],
    driftPhase: 2.6,
  },
  {
    id: "panel-process",
    image: ABOUT_ASSETS.processStillLife,
    position: [2.1, 0.25, 4.9],
    rotation: [-0.015, -0.24, 0.012],
    size: [2.05, 1.54],
    driftPhase: 3.8,
  },
  {
    id: "panel-gold-detail",
    image: ABOUT_ASSETS.goldDetail,
    position: [-1.95, -0.22, 3.1],
    rotation: [0.02, 0.2, -0.015],
    size: [1.58, 1.98],
    driftPhase: 4.9,
  },
  {
    id: "panel-sanctuary",
    image: ABOUT_ASSETS.signatureSanctuary,
    position: [2.05, 0.08, 1.5],
    rotation: [-0.01, -0.22, 0.01],
    size: [2.2, 1.32],
    driftPhase: 5.7,
  },
];

function CrystalPhotoPanel({
  spec,
  texture,
  reducedMotion,
}: {
  spec: PanelSpec;
  texture: THREE.Texture;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [w, h] = spec.size;

  useFrame((state) => {
    const g = groupRef.current;
    if (!g || reducedMotion) return;
    const t = state.clock.elapsedTime;
    g.position.y = spec.position[1] + Math.sin(t * 0.65 + spec.driftPhase) * 0.065;
    g.rotation.y = spec.rotation[1] + Math.sin(t * 0.4 + spec.driftPhase) * 0.02;
  });

  return (
    <group ref={groupRef} position={spec.position} rotation={spec.rotation}>
      {/* Sculpted crystal glass backing slab with physical thickness */}
      <mesh position={[0, 0, -0.02]}>
        <boxGeometry args={[w + 0.16, h + 0.16, 0.045]} />
        <meshPhysicalMaterial
          color="#FFFBF2"
          roughness={0.08}
          metalness={0.05}
          clearcoat={1}
          clearcoatRoughness={0.06}
          transparent
          opacity={0.42}
        />
      </mesh>

      {/* Hairline champagne-gold architectural bezel */}
      <mesh position={[0, 0, 0.004]}>
        <boxGeometry args={[w + 0.055, h + 0.055, 0.02]} />
        <meshStandardMaterial
          color="#C7A56B"
          metalness={0.86}
          roughness={0.26}
        />
      </mesh>

      {/* Crisp front-mounted editorial photograph (never veiled by glass slab) */}
      <mesh position={[0, 0, 0.018]}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial
          map={texture}
          roughness={0.38}
          metalness={0.02}
        />
      </mesh>
    </group>
  );
}

/**
 * Chapter 01 — The Infinite Fragrance Passage
 * Floating 3D crystal photography panels, suspended amber droplets, and
 * subtle architectural light columns along the camera's forward travel path.
 */
export function FragrancePassageGroup({
  progressRef,
  reducedMotion,
  isMobile,
}: FragrancePassageGroupProps) {
  const rootRef = useRef<THREE.Group>(null);
  const dropletsRef = useRef<THREE.Group>(null);

  const imageUrls = useMemo(() => PASSAGE_PANELS.map((p) => p.image), []);
  const textures = useLoader(THREE.TextureLoader, imageUrls);

  useMemo(() => {
    textures.forEach((tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      tex.needsUpdate = true;
    });
  }, [textures]);

  const droplets = useMemo(
    () =>
      [
        { pos: [-0.9, 0.72, 11.4] as [number, number, number], r: 0.065, p: 0.4 },
        { pos: [1.05, -0.58, 9.8] as [number, number, number], r: 0.085, p: 1.7 },
        { pos: [-1.15, -0.45, 7.6] as [number, number, number], r: 0.055, p: 2.9 },
        { pos: [0.85, 0.64, 5.8] as [number, number, number], r: 0.075, p: 4.1 },
        { pos: [-0.75, 0.52, 3.7] as [number, number, number], r: 0.06, p: 5.2 },
        { pos: [0.95, -0.4, 2.2] as [number, number, number], r: 0.07, p: 0.9 },
      ].slice(0, isMobile ? 4 : 6),
    [isMobile]
  );

  useFrame((state) => {
    const p = progressRef.current;
    if (rootRef.current) {
      // Visible during Chapter 01 and smoothly hidden once camera passes through O
      rootRef.current.visible = p < 0.67;
    }
    if (dropletsRef.current && !reducedMotion) {
      const t = state.clock.elapsedTime;
      dropletsRef.current.children.forEach((child, idx) => {
        const d = droplets[idx];
        if (!d) return;
        child.position.y = d.pos[1] + Math.sin(t * 0.9 + d.p) * 0.09;
        child.rotation.y = t * 0.35 + d.p;
      });
    }
  });

  const activePanels = isMobile ? PASSAGE_PANELS.slice(0, 4) : PASSAGE_PANELS;

  return (
    <group ref={rootRef}>
      {/* Floating 3D Crystal Panels */}
      {activePanels.map((spec, idx) => (
        <CrystalPhotoPanel
          key={spec.id}
          spec={spec}
          texture={textures[idx]}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Suspended Golden Amber Perfume Droplets (Near-Foreground Depth Layer) */}
      <group ref={dropletsRef}>
        {droplets.map((d, idx) => (
          <mesh key={idx} position={d.pos} scale={[1, 1.32, 1]}>
            <sphereGeometry args={[d.r, 24, 24]} />
            <meshPhysicalMaterial
              color="#D99B38"
              emissive="#6E3B0A"
              emissiveIntensity={0.24}
              roughness={0.07}
              metalness={0.08}
              clearcoat={1}
              clearcoatRoughness={0.05}
              transparent
              opacity={0.82}
            />
          </mesh>
        ))}
      </group>

      {/* Subtle architectural travertine floor runners defining the museum gallery */}
      <mesh position={[0, -2.15, 6.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9.5, 14]} />
        <meshStandardMaterial
          color="#EFE8DC"
          roughness={0.86}
          metalness={0.02}
        />
      </mesh>
    </group>
  );
}
