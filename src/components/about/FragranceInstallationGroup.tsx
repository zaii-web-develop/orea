"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import {
  COLLECTION_GALLERY_ORDER,
  ParfumId,
  getParfumById,
} from "@/data/products/parfumCollection";
import { getFragranceAssets } from "@/lib/assets/assetManifest";

interface FragranceInstallationGroupProps {
  progressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

const INSTALLATION_CENTER_Z = -9.6;

interface PlatformLayout {
  id: ParfumId;
  platformName: string;
  angle: number;
  radius: number;
  yOffset: number;
  pedestalHeight: number;
  phase: number;
}

const PLATFORM_LAYOUTS: PlatformLayout[] = [
  {
    id: "signature",
    platformName: "Platform_Signature",
    angle: 0,
    radius: 0.0,
    yOffset: 0.22,
    pedestalHeight: 0.52,
    phase: 0.0,
  },
  {
    id: "rose-de-soie",
    platformName: "Platform_Rose",
    angle: -0.95,
    radius: 2.35,
    yOffset: -0.08,
    pedestalHeight: 0.36,
    phase: 0.9,
  },
  {
    id: "iris-lunaire",
    platformName: "Platform_Iris",
    angle: 0.95,
    radius: 2.35,
    yOffset: 0.04,
    pedestalHeight: 0.38,
    phase: 1.8,
  },
  {
    id: "neroli-verde",
    platformName: "Platform_Neroli",
    angle: -1.95,
    radius: 2.65,
    yOffset: 0.26,
    pedestalHeight: 0.32,
    phase: 2.7,
  },
  {
    id: "sel-azur",
    platformName: "Platform_SelAzur",
    angle: 1.95,
    radius: 2.65,
    yOffset: -0.22,
    pedestalHeight: 0.34,
    phase: 3.6,
  },
  {
    id: "oud-nocturne",
    platformName: "Platform_Oud",
    angle: -2.85,
    radius: 2.55,
    yOffset: -0.14,
    pedestalHeight: 0.4,
    phase: 4.5,
  },
  {
    id: "vanille-ambree",
    platformName: "Platform_Vanille",
    angle: 2.85,
    radius: 2.55,
    yOffset: 0.16,
    pedestalHeight: 0.36,
    phase: 5.4,
  },
];

function PerfumePedestal({
  layout,
  reducedMotion,
}: {
  layout: PlatformLayout;
  reducedMotion: boolean;
}) {
  const assets = getFragranceAssets(layout.id);
  const def = getParfumById(layout.id);
  const { scene } = useGLTF(assets.glbModel);
  const groupRef = useRef<THREE.Group>(null);
  const bottleRef = useRef<THREE.Group>(null);

  const normalizedModel = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxH = Math.max(size.y, 0.001);
    const targetH = layout.id === "signature" ? 1.48 : 1.28;
    const scale = targetH / maxH;

    clone.scale.setScalar(scale);
    clone.position.set(
      -center.x * scale,
      -box.min.y * scale,
      -center.z * scale
    );

    // Apply crisp single-pass PBR glass, jewel-toned liquid & metallic cap materials
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const n = mesh.name.toLowerCase();
        const mat = mesh.material as THREE.MeshPhysicalMaterial | undefined;
        const mName = (mat?.name ?? "").toLowerCase();

        if (n.includes("liquid") || mName.includes("liquid")) {
          mesh.material = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color(def.palette.liquidColor),
            emissive: new THREE.Color(def.palette.liquidEmissive),
            emissiveIntensity: 0.28,
            roughness: 0.14,
            metalness: 0.06,
            clearcoat: 0.9,
          });
        } else if (
          n.includes("cap") ||
          n.includes("collar") ||
          n.includes("nozzle") ||
          mName.includes("gold") ||
          mName.includes("cap")
        ) {
          mesh.material = new THREE.MeshStandardMaterial({
            color: new THREE.Color(def.palette.capColor),
            metalness: Math.min(def.palette.capMetalness, 0.72),
            roughness: Math.max(def.palette.capRoughness, 0.24),
          });
        } else if (mat && "transmission" in mat && mat.transmission > 0.2) {
          const clonedMat = mat.clone();
          clonedMat.transmission = 0;
          clonedMat.transparent = true;
          clonedMat.opacity = 0.32;
          clonedMat.roughness = 0.08;
          clonedMat.clearcoat = 1.0;
          clonedMat.depthWrite = false;
          mesh.material = clonedMat;
        }
      }
    });

    return clone;
  }, [scene, layout.id]);

  const baseX = Math.sin(layout.angle) * layout.radius;
  const baseZ = Math.cos(layout.angle) * layout.radius;

  useFrame((state) => {
    const g = groupRef.current;
    if (!g || reducedMotion) return;
    const t = state.clock.elapsedTime;
    g.position.y = layout.yOffset + Math.sin(t * 0.72 + layout.phase) * 0.055;
    if (bottleRef.current) {
      bottleRef.current.rotation.y = Math.sin(t * 0.35 + layout.phase) * 0.22;
    }
  });

  return (
    <group
      ref={groupRef}
      name={layout.platformName}
      position={[baseX, layout.yOffset, baseZ]}
    >
      {/* Sculpted honed travertine pedestal */}
      <mesh position={[0, -layout.pedestalHeight / 2 - 0.04, 0]}>
        <cylinderGeometry args={[0.52, 0.58, layout.pedestalHeight, 40]} />
        <meshStandardMaterial
          color="#EAE1D2"
          roughness={0.78}
          metalness={0.04}
        />
      </mesh>

      {/* Recessed champagne-gold top trim ring */}
      <mesh position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.48, 0.012, 12, 48]} />
        <meshStandardMaterial
          color="#C9A66B"
          metalness={0.9}
          roughness={0.24}
        />
      </mesh>

      {/* Subtle fragrance-tinted botanical aura ring */}
      <mesh position={[0, -0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.22, 0.44, 32]} />
        <meshBasicMaterial
          color={def.palette.liquidColor}
          transparent
          opacity={0.14}
        />
      </mesh>

      {/* Original ORÉA Perfume Bottle */}
      <group ref={bottleRef} position={[0, 0, 0]}>
        <primitive object={normalizedModel} />
      </group>
    </group>
  );
}

/**
 * Chapter 03 — The Floating Fragrance Installation
 * All 7 original ORÉA perfumes arranged in a sculptural 3D spiral atop
 * floating honed travertine stone pedestals behind the Liquid Crystal Wordmark.
 */
export function FragranceInstallationGroup({
  progressRef,
  reducedMotion,
}: FragranceInstallationGroupProps) {
  const rootRef = useRef<THREE.Group>(null);

  useFrame(() => {
    const p = progressRef.current;
    if (rootRef.current) {
      rootRef.current.visible = p >= 0.56;
    }
  });

  return (
    <group ref={rootRef} position={[0, -0.25, INSTALLATION_CENTER_Z]}>
      {PLATFORM_LAYOUTS.map((layout) => (
        <PerfumePedestal
          key={layout.id}
          layout={layout}
          reducedMotion={reducedMotion}
        />
      ))}
    </group>
  );
}

// Preload all 7 original perfume models smoothly
COLLECTION_GALLERY_ORDER.forEach((id) => {
  useGLTF.preload(getFragranceAssets(id).glbModel);
});
