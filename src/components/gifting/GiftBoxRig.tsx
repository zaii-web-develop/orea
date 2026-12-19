"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import gsap from "gsap";
import { GiftStage, GiftState, LaunchOrigin } from "@/lib/gifting/giftTypes";
import {
  createLidController,
  LidController,
} from "@/lib/gifting/giftTransforms";
import { GiftSlot } from "./GiftSlot";
import { GiftCard } from "./GiftCard";
import { GiftAnimState, GiftRibbon } from "./GiftRibbon";

interface GiftBoxRigProps {
  state: GiftState;
  scrollProgressRef: React.MutableRefObject<number>;
  hasInteracted: boolean;
  isActive?: boolean;
  animatingSlots: Record<number, "entering" | "removing">;
  launchOrigin: LaunchOrigin | null;
  hoveredSlot: number | null;
  pointerRef: React.MutableRefObject<{ x: number; y: number; active: boolean }>;
  skipWrapTick: number;
  reducedMotion?: boolean;
  onEnterComplete: (slotIndex: number) => void;
  onRemoveComplete: (slotIndex: number) => void;
  onHoverSlot: (slotIndex: number | null) => void;
  onWrapComplete: () => void;
  onTriggerSweep: () => void;
}

/**
 * Single authoritative animation controller & transform writer for the Section 07 gift box.
 * GSAP animates normalized values in `animStateRef`; `useFrame` is the ONLY transform writer.
 * Strict visual invariants prevent the ribbon from ever appearing while the lid is open.
 */
export function GiftBoxRig({
  state,
  scrollProgressRef,
  hasInteracted,
  isActive = true,
  animatingSlots,
  launchOrigin,
  hoveredSlot,
  pointerRef,
  skipWrapTick,
  reducedMotion = false,
  onEnterComplete,
  onRemoveComplete,
  onHoverSlot,
  onWrapComplete,
  onTriggerSweep,
}: GiftBoxRigProps) {
  const { scene } = useGLTF("/models/gifting/orea-giftbox.glb");

  const rootGroupRef = useRef<THREE.Group>(null);
  const lidCtrlRef = useRef<LidController | null>(null);
  const activeTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const prevStageRef = useRef<GiftStage>(state.stage);
  const ownershipTransferredRef = useRef(
    state.stage !== "selecting" || hasInteracted
  );

  // Authoritative normalized animation state (single source of truth)
  const animStateRef = useRef<GiftAnimState>({
    lidProgress: state.stage === "ready" || state.stage === "adding" ? 0 : 0,
    ribbonProgress: state.stage === "ready" || state.stage === "adding" ? 1 : 0,
    bowProgress: state.stage === "ready" || state.stage === "adding" ? 1 : 0,
    cardProgress: state.stage === "personalising" ? 1 : 0,
    presentationProgress:
      state.stage === "ready" || state.stage === "adding" ? 1 : 0,
  });

  const onWrapCompleteRef = useRef(onWrapComplete);
  const onTriggerSweepRef = useRef(onTriggerSweep);
  onWrapCompleteRef.current = onWrapComplete;
  onTriggerSweepRef.current = onTriggerSweep;

  const [anchors, setAnchors] = useState<(THREE.Object3D | null)[]>([
    null,
    null,
    null,
  ]);
  const [cardMode, setCardMode] = useState<"hidden" | "presenting" | "tucked">(
    state.stage === "personalising" ? "presenting" : "hidden"
  );

  // Clone GLB safely with refined luxury materials (#F2E9DC ivory, #571725 velvet, #C4A36A gold)
  const { clonedBox, extraMats } = useMemo(() => {
    const clone = scene.clone(true);

    const ivoryPaperMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#F2E9DC"),
      roughness: 0.66,
      metalness: 0.0,
      sheen: 0.14,
      sheenRoughness: 0.74,
      sheenColor: new THREE.Color("#FFF9F0"),
      envMapIntensity: 0.68,
    });

    const burgundyVelvetMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#571725"),
      roughness: 0.91,
      metalness: 0.0,
      sheen: 0.92,
      sheenRoughness: 0.45,
      sheenColor: new THREE.Color("#A2354D"),
      envMapIntensity: 0.5,
    });

    const champagneGoldMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#C4A36A"),
      metalness: 0.95,
      roughness: 0.25,
      envMapIntensity: 1.4,
    });

    const satinTabMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#C4A36A"),
      metalness: 0.42,
      roughness: 0.32,
      sheen: 0.75,
      sheenColor: new THREE.Color("#F2DEB4"),
      envMapIntensity: 1.15,
    });

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const n = mesh.name;
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        if (n.includes("Velvet")) {
          mesh.material = burgundyVelvetMat;
        } else if (n.includes("RemovalTab")) {
          mesh.material = satinTabMat;
        } else if (
          n.includes("Logo") ||
          n.includes("Interior_Typography") ||
          n.includes("Hinge") ||
          n.includes("Magnet") ||
          n.includes("LidGoldFrame")
        ) {
          mesh.material = champagneGoldMat;
        } else {
          mesh.material = ivoryPaperMat;
        }
      }
    });

    return {
      clonedBox: clone,
      extraMats: [
        ivoryPaperMat,
        burgundyVelvetMat,
        champagneGoldMat,
        satinTabMat,
      ],
    };
  }, [scene]);

  useEffect(() => {
    return () => {
      extraMats.forEach((m) => m.dispose());
    };
  }, [extraMats]);

  // Bind Box_LidPivot (exported in exact closed rest pose) and SlotAnchor_01..03
  useEffect(() => {
    const pivot = clonedBox.getObjectByName("Box_LidPivot");
    if (pivot) {
      // Ensure closed rest pose is exact identity before constructing controller
      pivot.quaternion.identity();
      lidCtrlRef.current = createLidController(
        pivot,
        new THREE.Vector3(1, 0, 0),
        -110
      );
      lidCtrlRef.current.setProgress(animStateRef.current.lidProgress);
    }

    const a1 = clonedBox.getObjectByName("SlotAnchor_01") ?? null;
    const a2 = clonedBox.getObjectByName("SlotAnchor_02") ?? null;
    const a3 = clonedBox.getObjectByName("SlotAnchor_03") ?? null;
    setAnchors([a1, a2, a3]);
  }, [clonedBox]);

  // Subtle illumination sweep when 3/3 trio is completed
  const filledCount = state.slots.filter(Boolean).length;
  useEffect(() => {
    if (filledCount === 3 && state.stage === "selecting") {
      onTriggerSweepRef.current();
    }
  }, [filledCount, state.stage]);

  // Authoritative stage transitions (GSAP only mutates animStateRef)
  useEffect(() => {
    const prevStage = prevStageRef.current;
    prevStageRef.current = state.stage;
    const anim = animStateRef.current;

    if (state.stage !== "selecting" || hasInteracted) {
      ownershipTransferredRef.current = true;
    }

    if (state.stage === "personalising") {
      activeTimelineRef.current?.kill();
      setCardMode("presenting");
      anim.ribbonProgress = 0;
      anim.bowProgress = 0;
      activeTimelineRef.current = gsap.timeline().to(anim, {
        lidProgress: 1,
        cardProgress: 1,
        presentationProgress: 0,
        duration: reducedMotion ? 0.01 : 0.65,
        ease: "power2.out",
      });
    } else if (state.stage === "wrapping") {
      activeTimelineRef.current?.kill();

      if (reducedMotion) {
        setCardMode("hidden");
        anim.cardProgress = 0;
        anim.lidProgress = 0;
        anim.ribbonProgress = 1;
        anim.bowProgress = 1;
        anim.presentationProgress = 1;
        lidCtrlRef.current?.setProgress(0);
        onWrapCompleteRef.current();
        return;
      }

      // Strictly enforce unwrapped state before lid closes
      anim.ribbonProgress = 0;
      anim.bowProgress = 0;

      const tl = gsap.timeline({
        onComplete: () => {
          // Double-check closed invariant before transitioning UI to READY
          anim.lidProgress = 0;
          anim.ribbonProgress = 1;
          anim.bowProgress = 1;
          anim.presentationProgress = 1;
          setCardMode("hidden");
          onWrapCompleteRef.current();
        },
      });

      // 0.00–0.60s: Personalized card slides into packaging
      tl.call(() => setCardMode("tucked"), [], 0.0);
      tl.to(anim, { cardProgress: 0.5, duration: 0.6, ease: "power2.inOut" }, 0.0);

      // 0.60–1.85s: Lid closes smoothly around physical hinge (ribbon & bow stay 0)
      tl.to(anim, { lidProgress: 0, duration: 1.25, ease: "power3.inOut" }, 0.6);

      // 1.85–2.10s: Magnetic closing settle + subtle gold sweep
      tl.call(() => {
        anim.lidProgress = 0;
        setCardMode("hidden");
        onTriggerSweepRef.current();
      }, [], 1.85);

      // 2.10–2.70s: Smooth transition into front 3/4 presentation pose
      tl.to(
        anim,
        { presentationProgress: 1, duration: 0.6, ease: "power2.inOut" },
        2.1
      );

      // 2.70–3.50s: First satin ribbon wraps exterior
      tl.to(
        anim,
        { ribbonProgress: 0.55, duration: 0.8, ease: "power2.inOut" },
        2.7
      );

      // 3.40–4.15s: Second satin ribbon crosses the first
      tl.to(
        anim,
        { ribbonProgress: 1.0, duration: 0.75, ease: "power2.inOut" },
        3.4
      );

      // 4.15–4.95s: Sculptural bow & tails form naturally
      tl.to(
        anim,
        { bowProgress: 1.0, duration: 0.8, ease: "power2.out" },
        4.15
      );

      // 4.95–5.40s: Final settle beat before revealing READY
      tl.to({}, { duration: 0.45 }, 4.95);

      activeTimelineRef.current = tl;
    } else if (state.stage === "ready" || state.stage === "adding") {
      // Enforce exact closed & wrapped invariants on restore or ready
      activeTimelineRef.current?.kill();
      setCardMode("hidden");
      anim.lidProgress = 0;
      anim.ribbonProgress = 1;
      anim.bowProgress = 1;
      anim.cardProgress = 0;
      anim.presentationProgress = 1;
      lidCtrlRef.current?.setProgress(0);
    } else if (
      state.stage === "selecting" &&
      (prevStage === "ready" ||
        prevStage === "wrapping" ||
        prevStage === "personalising")
    ) {
      // EDITING: Strictly retract bow & ribbon COMPLETELY BEFORE opening the lid
      activeTimelineRef.current?.kill();
      setCardMode("hidden");

      const tl = gsap.timeline();
      if (anim.bowProgress > 0.01 || anim.ribbonProgress > 0.01) {
        tl.to(
          anim,
          {
            bowProgress: 0,
            duration: reducedMotion ? 0.01 : 0.35,
            ease: "power2.in",
          },
          0
        );
        tl.to(
          anim,
          {
            ribbonProgress: 0,
            duration: reducedMotion ? 0.01 : 0.5,
            ease: "power2.inOut",
          },
          reducedMotion ? 0 : 0.2
        );
        tl.to(
          anim,
          {
            presentationProgress: 0,
            lidProgress: 1,
            duration: reducedMotion ? 0.01 : 1.1,
            ease: "power2.out",
          },
          reducedMotion ? 0.01 : 0.72
        );
      } else {
        tl.to(
          anim,
          {
            presentationProgress: 0,
            lidProgress: 1,
            duration: reducedMotion ? 0.01 : 0.85,
            ease: "power2.out",
          },
          0
        );
      }
      activeTimelineRef.current = tl;
    }
  }, [state.stage, hasInteracted, reducedMotion]);

  // Skippable wrapping animation (immediately enforces closed & wrapped state)
  useEffect(() => {
    if (skipWrapTick === 0 || state.stage !== "wrapping") return;
    activeTimelineRef.current?.kill();
    const anim = animStateRef.current;
    anim.lidProgress = 0;
    anim.ribbonProgress = 1;
    anim.bowProgress = 1;
    anim.cardProgress = 0;
    anim.presentationProgress = 1;
    setCardMode("hidden");
    lidCtrlRef.current?.setProgress(0);
    onWrapCompleteRef.current();
  }, [skipWrapTick, state.stage]);

  useEffect(() => {
    return () => {
      activeTimelineRef.current?.kill();
    };
  }, []);

  // SINGLE TRANSFORM WRITER
  useFrame((_, delta) => {
    const root = rootGroupRef.current;
    const lidCtrl = lidCtrlRef.current;
    if (!root || !lidCtrl) return;

    const dt = Math.min(delta, 0.05);
    const sp = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
    const anim = animStateRef.current;

    // Transfer ownership permanently once intro finishes (>= 90%) or user interacts
    if (
      !ownershipTransferredRef.current &&
      (sp >= 0.9 || hasInteracted || state.stage !== "selecting")
    ) {
      ownershipTransferredRef.current = true;
      if (state.stage === "selecting") {
        anim.lidProgress = 1;
        anim.ribbonProgress = 0;
        anim.bowProgress = 0;
      }
    }

    if (!ownershipTransferredRef.current) {
      // ScrollTrigger-driven entrance (0% -> 90%)
      const riseT = THREE.MathUtils.smoothstep(sp, 0.0, 0.22);
      const targetY = THREE.MathUtils.lerp(-0.9, 0.0, riseT);
      const rotT = THREE.MathUtils.smoothstep(sp, 0.16, 0.44);
      const targetRotY = THREE.MathUtils.lerp(-0.34, 0.0, rotT);
      const lidT = THREE.MathUtils.smoothstep(sp, 0.38, 0.74);
      const easedLid = 1 - Math.pow(1 - lidT, 3);

      anim.lidProgress = easedLid;
      anim.ribbonProgress = 0;
      anim.bowProgress = 0;
      lidCtrl.setProgress(anim.lidProgress);

      const alpha = 1 - Math.exp(-10 * dt);
      root.position.y = THREE.MathUtils.lerp(root.position.y, targetY, alpha);
      root.rotation.y = THREE.MathUtils.lerp(root.rotation.y, targetRotY, alpha);
      root.rotation.x = THREE.MathUtils.lerp(root.rotation.x, 0, alpha);
    } else {
      // Interactive controller strictly owns all transforms
      if (state.stage === "ready" || state.stage === "adding") {
        // Hard lock closed & wrapped in READY
        anim.lidProgress = 0;
        anim.ribbonProgress = 1;
        anim.bowProgress = 1;
      }

      lidCtrl.setProgress(anim.lidProgress);

      let targetRotY = 0;
      let targetRotX = 0;
      let targetPosY = 0;

      if (state.stage === "ready" || state.stage === "adding") {
        const ptr = pointerRef.current;
        targetRotY = ptr.active && !reducedMotion ? ptr.x * 0.26 : 0.16;
        targetRotX = ptr.active && !reducedMotion ? ptr.y * 0.08 : 0.02;
        targetPosY = 0.04;
      } else if (state.stage === "personalising") {
        targetRotY = -0.16;
        targetRotX = 0.0;
        targetPosY = 0.0;
      }

      const alpha = 1 - Math.exp(-5.5 * dt);
      root.position.y = THREE.MathUtils.lerp(root.position.y, targetPosY, alpha);
      root.rotation.y = THREE.MathUtils.lerp(root.rotation.y, targetRotY, alpha);
      root.rotation.x = THREE.MathUtils.lerp(root.rotation.x, targetRotX, alpha);
    }
  });

  // Hide interior perfume slots completely when lid is closed in READY/ADDING so zero bleed-through is possible
  const showInteriorPerfumes =
    state.stage !== "ready" && state.stage !== "adding";

  return (
    <group ref={rootGroupRef} position={[0, 0, 0]} visible={isActive}>
      <primitive object={clonedBox} />

      {/* Three precision velvet slots holding independent fitted 3D perfume instances */}
      {showInteriorPerfumes &&
        state.slots.map((fragranceId, idx) =>
          fragranceId ? (
            <GiftSlot
              key={`${idx}-${fragranceId}`}
              slotIndex={idx}
              fragranceId={fragranceId}
              anchor={anchors[idx]}
              launchOrigin={launchOrigin}
              isRemoving={animatingSlots[idx] === "removing"}
              isHovered={hoveredSlot === idx}
              reducedMotion={reducedMotion}
              onEnterComplete={onEnterComplete}
              onRemoveComplete={onRemoveComplete}
              onPointerHover={onHoverSlot}
            />
          ) : null
        )}

      {/* Personalized ivory stationery card */}
      <GiftCard
        recipient={state.recipient}
        message={state.message}
        mode={cardMode}
        reducedMotion={reducedMotion}
      />

      {/* Authoritative champagne-gold satin ribbon (strictly hidden whenever lid is open) */}
      <GiftRibbon animStateRef={animStateRef} />
    </group>
  );
}

useGLTF.preload("/models/gifting/orea-giftbox.glb");
