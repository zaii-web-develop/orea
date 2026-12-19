"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";

export interface GiftAnimState {
  /** 0 = fully closed, 1 = fully open (-110 deg) */
  lidProgress: number;
  /** 0 = completely unwrapped, 1 = both bands wrapped */
  ribbonProgress: number;
  /** 0 = hidden, 1 = sculptural bow & tails settled */
  bowProgress: number;
  /** 0 = hidden, 0.5 = tucked inside, 1 = presenting beside box */
  cardProgress: number;
  /** 0 = open selection, 1 = finished 3/4 wrapped pose */
  presentationProgress: number;
}

interface GiftRibbonProps {
  animStateRef: React.MutableRefObject<GiftAnimState>;
}

/**
 * Authoritative ribbon renderer driven strictly by the single GiftAnimState.
 * Enforces the hard invariant: ribbon and bow are ALWAYS invisible if lidProgress > 0.01.
 */
export function GiftRibbon({ animStateRef }: GiftRibbonProps) {
  const { scene } = useGLTF("/models/gifting/orea-ribbon.glb");
  const rootRef = useRef<THREE.Group>(null);

  const { cloned, parts, satinMat } = useMemo(() => {
    const clone = scene.clone(true);

    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#C4A36A"),
      metalness: 0.45,
      roughness: 0.27,
      sheen: 0.9,
      sheenRoughness: 0.3,
      sheenColor: new THREE.Color("#F3DFB4"),
      clearcoat: 0.22,
      clearcoatRoughness: 0.28,
      envMapIntensity: 1.3,
    });

    const found: {
      horizontal: THREE.Object3D | null;
      vertical: THREE.Object3D | null;
      bow: THREE.Object3D | null;
      tailLeft: THREE.Object3D | null;
      tailRight: THREE.Object3D | null;
    } = {
      horizontal: null,
      vertical: null,
      bow: null,
      tailLeft: null,
      tailRight: null,
    };

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const m = child as THREE.Mesh;
        m.material = mat;
        m.castShadow = true;
        m.receiveShadow = true;
      }
      if (child.name === "Ribbon_Horizontal") found.horizontal = child;
      else if (child.name === "Ribbon_Vertical") found.vertical = child;
      else if (child.name === "Ribbon_Bow") found.bow = child;
      else if (child.name === "Ribbon_Tail_Left") found.tailLeft = child;
      else if (child.name === "Ribbon_Tail_Right") found.tailRight = child;
    });

    return { cloned: clone, parts: found, satinMat: mat };
  }, [scene]);

  useEffect(() => {
    return () => {
      satinMat.dispose();
    };
  }, [satinMat]);

  useFrame(() => {
    const anim = animStateRef.current;
    // HARD INVARIANT: Never show ribbon or bow while lid is open (> 1%)
    const isClosed = anim.lidProgress <= 0.01;
    const r = isClosed ? THREE.MathUtils.clamp(anim.ribbonProgress, 0, 1) : 0;
    const b = isClosed ? THREE.MathUtils.clamp(anim.bowProgress, 0, 1) : 0;

    if (rootRef.current) {
      rootRef.current.visible = isClosed && (r > 0.005 || b > 0.005);
    }
    if (!isClosed || (r <= 0.005 && b <= 0.005)) return;

    // 1. First ribbon band wraps around exterior (r: 0.0 -> 0.55)
    const hT = THREE.MathUtils.smoothstep(r, 0.0, 0.55);
    if (parts.horizontal) {
      parts.horizontal.visible = hT > 0.01;
      const easeH = 1 - Math.pow(1 - hT, 3);
      parts.horizontal.scale.set(
        THREE.MathUtils.lerp(0.02, 1, easeH),
        1,
        THREE.MathUtils.lerp(0.88, 1, easeH)
      );
    }

    // 2. Second ribbon band crosses the first (r: 0.45 -> 1.0)
    const vT = THREE.MathUtils.smoothstep(r, 0.45, 1.0);
    if (parts.vertical) {
      parts.vertical.visible = vT > 0.01;
      const easeV = 1 - Math.pow(1 - vT, 3);
      parts.vertical.scale.set(
        1,
        THREE.MathUtils.lerp(0.88, 1, easeV),
        THREE.MathUtils.lerp(0.02, 1, easeV)
      );
    }

    // 3. Sculptural bow blooms naturally (b: 0.0 -> 0.85)
    const bT = THREE.MathUtils.smoothstep(b, 0.0, 0.85);
    if (parts.bow) {
      parts.bow.visible = bT > 0.01;
      const easeB = 1 - Math.pow(1 - bT, 3);
      parts.bow.scale.setScalar(THREE.MathUtils.lerp(0.04, 1, easeB));
      parts.bow.position.y = THREE.MathUtils.lerp(0.12, 0, easeB);
    }

    // 4. Draped ribbon tails settle softly (b: 0.35 -> 1.0)
    const tT = THREE.MathUtils.smoothstep(b, 0.35, 1.0);
    const easeTail = 1 - Math.pow(1 - tT, 3);
    if (parts.tailLeft) {
      parts.tailLeft.visible = tT > 0.01;
      parts.tailLeft.scale.setScalar(THREE.MathUtils.lerp(0.08, 1, easeTail));
    }
    if (parts.tailRight) {
      parts.tailRight.visible = tT > 0.01;
      parts.tailRight.scale.setScalar(THREE.MathUtils.lerp(0.08, 1, easeTail));
    }
  });

  return (
    <group ref={rootRef} visible={false}>
      <primitive object={cloned} />
    </group>
  );
}

useGLTF.preload("/models/gifting/orea-ribbon.glb");
