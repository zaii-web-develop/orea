"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { getParfumById } from "@/data/products/parfumCollection";
import { FragranceId, LaunchOrigin } from "@/lib/gifting/giftTypes";
import {
  GIFT_BOTTLE_SCALE,
  projectNdcToParentLocal,
} from "@/lib/gifting/giftTransforms";
import {
  flyPerfumeToSlot,
  returnPerfumeFromSlot,
} from "@/lib/gifting/giftAnimation";

interface GiftSlotProps {
  slotIndex: number;
  fragranceId: FragranceId;
  anchor: THREE.Object3D | null;
  launchOrigin: LaunchOrigin | null;
  isRemoving: boolean;
  isHovered: boolean;
  reducedMotion?: boolean;
  onEnterComplete: (slotIndex: number) => void;
  onRemoveComplete: (slotIndex: number) => void;
  onPointerHover?: (slotIndex: number | null) => void;
}

/**
 * Renders one fitted 3D perfume bottle inside its designated velvet cavity.
 * Reuses the exact calibrated luxury crystal/elixir/cap/mirror/ink materials
 * from Section 06's ShopBottleViewer and executes the signature flying
 * CubicBezierCurve3 flight into and out of SlotAnchor_01..03.
 */
export function GiftSlot({
  slotIndex,
  fragranceId,
  anchor,
  launchOrigin,
  isRemoving,
  isHovered,
  reducedMotion = false,
  onEnterComplete,
  onRemoveComplete,
  onPointerHover,
}: GiftSlotProps) {
  const def = useMemo(() => getParfumById(fragranceId), [fragranceId]);
  const { scene } = useGLTF(def.shopModelPath);
  const { camera } = useThree();

  const bottleRef = useRef<THREE.Group>(null);
  const hoverOffsetRef = useRef(0);
  const activeTweenRef = useRef<gsap.core.Tween | null>(null);
  const settledRef = useRef(false);
  const restYRef = useRef(0.315);

  // Clone GLB safely & apply authentic calibrated luxury materials
  const { clonedScene, mats } = useMemo(() => {
    const clone = scene.clone(true);
    const pal = def.palette;

    // Single-pass specular clearcoat crystal (avoids expensive per-frame multi-pass
    // transmission targets when 3 bottles are displayed simultaneously)
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(pal.glassTint),
      roughness: 0.04,
      metalness: 0.08,
      reflectivity: 0.92,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1.75,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });

    const elixirMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(pal.liquidColor),
      emissive: new THREE.Color(pal.liquidEmissive),
      emissiveIntensity: 0.22,
      roughness: 0.06,
      metalness: 0.06,
      clearcoat: 0.82,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.35,
    });

    const capMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(pal.capColor),
      metalness: pal.capMetalness,
      roughness: pal.capRoughness,
      envMapIntensity: 1.35,
    });

    const mirrorMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(pal.mirrorColor),
      metalness: 0.96,
      roughness: 0.12,
      envMapIntensity: 1.4,
    });

    const inkMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(pal.inkColor),
      metalness: pal.inkColor === "#e6c580" ? 0.65 : 0.08,
      roughness: 0.28,
      envMapIntensity: 0.75,
    });

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const k = mesh.name.toLowerCase();
        if (k.includes("crystal") || k.includes("body") || k.includes("glass")) {
          mesh.material = crystalMat;
          mesh.renderOrder = 3;
        } else if (
          (k.includes("parfum") && !k.includes("eau")) ||
          k.includes("liquid") ||
          k.includes("meniscus")
        ) {
          mesh.material = elixirMat;
          mesh.renderOrder = 1;
        } else if (
          k.includes("crown") ||
          k.includes("silk") ||
          k.includes("onyx") ||
          k.includes("disc") ||
          k.includes("core") ||
          k.includes("cap")
        ) {
          mesh.material = capMat;
          mesh.renderOrder = 2;
        } else if (
          k.includes("ferrule") ||
          k.includes("atomizer") ||
          k.includes("collar") ||
          k.includes("nozzle") ||
          k.includes("lip") ||
          k.includes("rim") ||
          k.includes("inlay") ||
          k.includes("bevel")
        ) {
          mesh.material = mirrorMat;
          mesh.renderOrder = 2;
        } else {
          mesh.material = inkMat;
          mesh.renderOrder = 5;
        }
      }
    });

    // Center the bottle geometry around its bounding box center so it sits
    // symmetrically inside SlotAnchor_01..03 without clipping neighboring walls
    clone.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(clone);
    const center = new THREE.Vector3();
    box.getCenter(center);
    clone.position.set(-center.x, -center.y, -center.z);

    return {
      clonedScene: clone,
      mats: [crystalMat, elixirMat, capMat, mirrorMat, inkMat],
    };
  }, [scene, def]);

  useEffect(() => {
    return () => {
      mats.forEach((m) => m.dispose());
    };
  }, [mats]);

  // Signature Flying Entry Animation into SlotAnchor
  useEffect(() => {
    const product = bottleRef.current;
    if (!product || !anchor || !product.parent) return;

    activeTweenRef.current?.kill();
    settledRef.current = false;

    const isFreshLaunch =
      launchOrigin &&
      launchOrigin.slotIndex === slotIndex &&
      launchOrigin.fragranceId === fragranceId;

    if (isFreshLaunch && !reducedMotion) {
      // Position bottle at projected screen-space origin of clicked thumbnail
      const startLocal = projectNdcToParentLocal(
        launchOrigin.ndcX,
        launchOrigin.ndcY,
        camera,
        product.parent,
        3.1
      );
      product.position.copy(startLocal);
      product.rotation.set(0.12, 0.35, 0.08);
      product.scale.setScalar(GIFT_BOTTLE_SCALE * 0.72);

      const tween = flyPerfumeToSlot(product, anchor, {
        lift: 1.22,
        duration: 1.12,
        startScale: GIFT_BOTTLE_SCALE * 0.72,
        endScale: GIFT_BOTTLE_SCALE,
        reducedMotion: false,
        onComplete: () => {
          product.scale.setScalar(GIFT_BOTTLE_SCALE);
          restYRef.current = product.position.y;
          settledRef.current = true;
          onEnterComplete(slotIndex);
        },
      });
      activeTweenRef.current = tween;
    } else {
      // Instant settle (e.g., restored from sessionStorage or reduced-motion)
      product.parent.updateWorldMatrix(true, false);
      anchor.updateWorldMatrix(true, false);
      const endPos = product.parent.worldToLocal(
        anchor.getWorldPosition(new THREE.Vector3())
      );
      const parentQ = product.parent.getWorldQuaternion(new THREE.Quaternion());
      const targetQ = parentQ
        .invert()
        .multiply(anchor.getWorldQuaternion(new THREE.Quaternion()));
      product.position.copy(endPos);
      product.quaternion.copy(targetQ);
      product.scale.setScalar(GIFT_BOTTLE_SCALE);
      restYRef.current = endPos.y;
      settledRef.current = true;
      onEnterComplete(slotIndex);
    }

    return () => {
      activeTweenRef.current?.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fragranceId, slotIndex, anchor, launchOrigin?.tick]);

  // Controlled Removal Trajectory out of Velvet Cavity
  useEffect(() => {
    if (!isRemoving) return;
    const product = bottleRef.current;
    if (!product || !product.parent) {
      onRemoveComplete(slotIndex);
      return;
    }

    activeTweenRef.current?.kill();
    settledRef.current = false;

    const returnLocal = projectNdcToParentLocal(
      -0.65,
      -0.15,
      camera,
      product.parent,
      3.4
    );

    activeTweenRef.current = returnPerfumeFromSlot(product, returnLocal, {
      lift: 0.95,
      duration: 0.7,
      reducedMotion,
      onComplete: () => {
        onRemoveComplete(slotIndex);
      },
    });
  }, [isRemoving, slotIndex, camera, reducedMotion, onRemoveComplete]);

  // Subtle hover elevation when visitor hovers an occupied slot
  useFrame((_, delta) => {
    const product = bottleRef.current;
    if (!product || !settledRef.current || isRemoving) return;
    const targetLift = isHovered && !reducedMotion ? 0.085 : 0;
    const dt = Math.min(delta, 0.05);
    hoverOffsetRef.current = THREE.MathUtils.lerp(
      hoverOffsetRef.current,
      targetLift,
      1 - Math.exp(-9 * dt)
    );
    product.position.y = restYRef.current + hoverOffsetRef.current;
  });

  return (
    <group
      ref={bottleRef}
      scale={GIFT_BOTTLE_SCALE}
      onPointerOver={(e) => {
        e.stopPropagation();
        onPointerHover?.(slotIndex);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onPointerHover?.(null);
      }}
    >
      <primitive object={clonedScene} />
    </group>
  );
}
