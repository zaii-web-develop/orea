"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { ABOUT_ASSETS } from "@/lib/assets/assetManifest";

interface LiquidWordmarkGroupProps {
  progressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

const LETTER_KEYS = ["O", "R", "E", "A", "Accent"] as const;
type LetterKey = (typeof LETTER_KEYS)[number];

/** Starting 3D offsets for staggered letter assembly (Chapter 02) */
const ENTRY_OFFSETS: Record<LetterKey, [number, number, number]> = {
  O: [-2.6, 0.25, 1.2],
  R: [0.0, -2.1, 0.9],
  E: [0.0, 2.1, 0.9],
  A: [2.6, -0.25, 1.2],
  Accent: [0.0, 1.8, 0.6],
};

/** Staggered liquid fill windows inside normalized progress (0.47 -> 0.62) */
const LIQUID_WINDOWS: Record<LetterKey, [number, number]> = {
  O: [0.47, 0.54],
  R: [0.50, 0.57],
  E: [0.53, 0.60],
  A: [0.56, 0.62],
  Accent: [0.58, 0.63],
};

const WORDMARK_Z = -2.2;
const WORDMARK_SCALE = 1.05;

/**
 * Chapter 02 — The Liquid Crystal Wordmark
 * Loads the Blender-authored `orea-liquid-wordmark.glb` with independent
 * crystal glass shells and golden amber liquid cores for O, R, É, and A.
 * Supports staggered 3D assembly, progressive bottom-to-top liquid fill via
 * Three.js local clipping planes, and camera pass-through inside Letter_O.
 */
export function LiquidWordmarkGroup({
  progressRef,
  reducedMotion,
}: LiquidWordmarkGroupProps) {
  const { scene } = useGLTF(ABOUT_ASSETS.liquidWordmarkGlb);
  const rootRef = useRef<THREE.Group>(null);

  const { clonedScene, letterNodes, restPositions, clipPlanes, liquidMats } =
    useMemo(() => {
      const clone = scene.clone(true);
      const nodes: Partial<Record<LetterKey, THREE.Object3D>> = {};
      const rest: Partial<Record<LetterKey, THREE.Vector3>> = {};
      const planes: Record<LetterKey, THREE.Plane> = {
        O: new THREE.Plane(new THREE.Vector3(0, -1, 0), -1.2),
        R: new THREE.Plane(new THREE.Vector3(0, -1, 0), -1.2),
        E: new THREE.Plane(new THREE.Vector3(0, -1, 0), -1.2),
        A: new THREE.Plane(new THREE.Vector3(0, -1, 0), -1.2),
        Accent: new THREE.Plane(new THREE.Vector3(0, -1, 0), -1.2),
      };

      const glassMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#FFFDF8"),
        roughness: 0.06,
        metalness: 0.04,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        envMapIntensity: 1.6,
      });

      const liqMats: Record<LetterKey, THREE.MeshPhysicalMaterial> = {
        O: new THREE.MeshPhysicalMaterial({
          color: new THREE.Color("#DC9428"),
          emissive: new THREE.Color("#7A3F08"),
          emissiveIntensity: 0.34,
          roughness: 0.1,
          metalness: 0.15,
          clearcoat: 0.9,
          clippingPlanes: [planes.O],
          clipShadows: false,
        }),
        R: new THREE.MeshPhysicalMaterial({
          color: new THREE.Color("#DC9428"),
          emissive: new THREE.Color("#7A3F08"),
          emissiveIntensity: 0.34,
          roughness: 0.1,
          metalness: 0.15,
          clearcoat: 0.9,
          clippingPlanes: [planes.R],
          clipShadows: false,
        }),
        E: new THREE.MeshPhysicalMaterial({
          color: new THREE.Color("#DC9428"),
          emissive: new THREE.Color("#7A3F08"),
          emissiveIntensity: 0.34,
          roughness: 0.1,
          metalness: 0.15,
          clearcoat: 0.9,
          clippingPlanes: [planes.E],
          clipShadows: false,
        }),
        A: new THREE.MeshPhysicalMaterial({
          color: new THREE.Color("#DC9428"),
          emissive: new THREE.Color("#7A3F08"),
          emissiveIntensity: 0.34,
          roughness: 0.1,
          metalness: 0.15,
          clearcoat: 0.9,
          clippingPlanes: [planes.A],
          clipShadows: false,
        }),
        Accent: new THREE.MeshPhysicalMaterial({
          color: new THREE.Color("#E5A83B"),
          emissive: new THREE.Color("#8B4D0E"),
          emissiveIntensity: 0.4,
          roughness: 0.08,
          metalness: 0.22,
          clearcoat: 1.0,
          clippingPlanes: [planes.Accent],
          clipShadows: false,
        }),
      };

      clone.traverse((child) => {
        for (const key of LETTER_KEYS) {
          if (child.name === `Letter_${key}`) {
            nodes[key] = child;
            rest[key] = child.position.clone();
          }
        }
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          if (mesh.name.startsWith("Glass_")) {
            mesh.material = glassMat;
            mesh.renderOrder = 2;
          } else if (mesh.name.startsWith("Liquid_")) {
            const key = mesh.name.replace("Liquid_", "") as LetterKey;
            mesh.material = liqMats[key] ?? liqMats.O;
            mesh.renderOrder = 1;
          }
        }
      });

      return {
        clonedScene: clone,
        letterNodes: nodes,
        restPositions: rest,
        clipPlanes: planes,
        liquidMats: liqMats,
      };
    }, [scene]);

  useFrame((state) => {
    const p = progressRef.current;
    const root = rootRef.current;
    if (!root) return;

    // Show from late Chapter 01 approach through Camera-Through-O exit
    const visible = p >= 0.24 && p <= 0.74;
    root.visible = visible;
    if (!visible) return;

    const t = state.clock.elapsedTime;

    // 1. Staggered 3D Letter Assembly (0.34 -> 0.48)
    LETTER_KEYS.forEach((key, idx) => {
      const node = letterNodes[key];
      const rest = restPositions[key];
      if (!node || !rest) return;

      const start = 0.34 + idx * 0.022;
      const end = start + 0.11;
      const rawT = reducedMotion
        ? 1
        : THREE.MathUtils.clamp((p - start) / (end - start), 0, 1);
      // Cubic ease-out
      const ease = 1 - Math.pow(1 - rawT, 3);

      const off = ENTRY_OFFSETS[key];
      node.position.set(
        rest.x + off[0] * (1 - ease),
        rest.y + off[1] * (1 - ease),
        rest.z + off[2] * (1 - ease)
      );
      node.rotation.y = (1 - ease) * (idx % 2 === 0 ? -0.45 : 0.45);
      node.rotation.x = (1 - ease) * 0.18;

      // 2. Progressive Bottom-to-Top Golden Liquid Fill via Clipping Plane
      const [lStart, lEnd] = LIQUID_WINDOWS[key];
      const fillT = reducedMotion
        ? 1
        : THREE.MathUtils.smoothstep(p, lStart, lEnd);
      // World Y of wordmark letters spans roughly [-0.88, +1.08]
      const minY = key === "Accent" ? 0.55 : -0.88;
      const maxY = key === "Accent" ? 1.15 : 0.96;
      const meniscusWave =
        fillT > 0.02 && fillT < 0.98 && !reducedMotion
          ? Math.sin(t * 2.8 + idx) * 0.025
          : 0;
      clipPlanes[key].constant = THREE.MathUtils.lerp(minY, maxY, fillT) + meniscusWave;

      // Subtle golden emissive bloom as liquid fills
      liquidMats[key].emissiveIntensity = 0.22 + fillT * 0.26;
    });
  });

  return (
    <group
      ref={rootRef}
      position={[0, 0, WORDMARK_Z]}
      scale={[WORDMARK_SCALE, WORDMARK_SCALE, WORDMARK_SCALE]}
    >
      <primitive object={clonedScene} />
    </group>
  );
}

useGLTF.preload(ABOUT_ASSETS.liquidWordmarkGlb);
