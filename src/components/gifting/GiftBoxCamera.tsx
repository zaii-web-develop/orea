"use client";

import React, { useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { GiftStage } from "@/lib/gifting/giftTypes";

interface GiftBoxCameraProps {
  stage: GiftStage;
  selectedCount: number;
  scrollProgressRef: React.MutableRefObject<number>;
  hasInteracted: boolean;
  isMobile?: boolean;
  reducedMotion?: boolean;
}

/**
 * Smooth cinematic camera controller for Section 07:
 * - Closed intro (0-20%): 3/4 architectural photography angle
 * - Opening (20-72%): rises into 3/4 overhead presentation showing all 3 velvet slots
 * - 3/3 Complete: moves gently closer to frame the finished trio
 * - Personalising: shifts slightly right to frame both the box and the floating gift card
 * - Wrapping / Ready: glides down to an elegant front 3/4 commercial presentation
 */
export function GiftBoxCamera({
  stage,
  selectedCount,
  scrollProgressRef,
  hasInteracted,
  isMobile = false,
  reducedMotion = false,
}: GiftBoxCameraProps) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(2.2, 2.3, 5.6));
  const targetLook = useRef(new THREE.Vector3(0, 0.35, 0));
  const currentLook = useRef(new THREE.Vector3(0, 0.35, 0));

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const sp = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
    const distScale = isMobile ? 1.24 : 1.0;

    if (!hasInteracted && stage === "selecting" && sp < 0.9) {
      // Scroll-choreographed intro camera
      const openT = THREE.MathUtils.smoothstep(sp, 0.18, 0.85);
      const px = THREE.MathUtils.lerp(2.25, 0.0, openT) * distScale;
      const py = THREE.MathUtils.lerp(2.15, 4.45, openT) * distScale;
      const pz = THREE.MathUtils.lerp(5.55, 5.15, openT) * distScale;
      targetPos.current.set(px, py, pz);
      targetLook.current.set(0, THREE.MathUtils.lerp(0.32, 0.42, openT), -0.15);
    } else if (stage === "selecting") {
      // Interactive open presentation — frames entire rigid box + open hinged lid with breathing room
      const zoom = selectedCount === 3 ? 0.93 : 1.0;
      targetPos.current.set(
        0.0,
        4.45 * distScale * zoom,
        5.15 * distScale * zoom
      );
      targetLook.current.set(0, 0.42, -0.18);
    } else if (stage === "personalising") {
      // Shift gently right & slightly lower to reveal both the open trio and the ivory gift card
      targetPos.current.set(
        1.05 * distScale,
        3.55 * distScale,
        5.45 * distScale
      );
      targetLook.current.set(0.35, 0.45, 0.08);
    } else {
      // Wrapping & Ready: elegant front three-quarter commercial product photography angle
      targetPos.current.set(
        1.85 * distScale,
        2.35 * distScale,
        5.15 * distScale
      );
      targetLook.current.set(0.0, 0.35, 0.0);
    }

    const alpha = reducedMotion ? 1 : 1 - Math.exp(-4.8 * dt);
    camera.position.lerp(targetPos.current, alpha);
    currentLook.current.lerp(targetLook.current, alpha);
    camera.lookAt(currentLook.current);
  });

  return null;
}
