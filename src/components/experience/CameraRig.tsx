"use client";

import React, { useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { HeroAnimationState } from "@/components/hero/heroTypes";
import { wrapArcDelta } from "@/data/products/parfumCollection";
import {
  getCameraTransform,
  CAROUSEL_AUTO_SPEED,
  CAROUSEL_AUTO_START,
  CAROUSEL_RESUME_DELAY_MS,
  CAROUSEL_SCROLL_RELEASE_MS,
  CAROUSEL_WRAP_PERIOD,
} from "./arcMath";

function normalizeIdx(raw: number): number {
  return ((Math.round(raw) % 7) + 7) % 7;
}

interface CameraRigProps {
  animRef: React.MutableRefObject<HeroAnimationState>;
  reducedMotion: boolean;
}

/**
 * Persistent CameraController + Authoritative Carousel Visual Damping +
 * Section 03 <-> Section 04 State Machine + Per-Bottle Hit Tester.
 *
 * Vertical scrolling NEVER overwrites the visitor's locked carousel selection.
 */
export function CameraRig({ animRef, reducedMotion }: CameraRigProps) {
  const { camera, size } = useThree();
  const prevS4Ref = useRef(0);

  useFrame((_, delta) => {
    const st = animRef.current;
    const dt = Math.min(delta, 0.05);
    const isPortrait = size.width / Math.max(1, size.height) < 0.85;

    // 1. Continuous physical camera dolly across Sections 02 -> 03 -> 04 -> 05
    const camTarget = getCameraTransform(
      st.s3Progress,
      st.s4Progress,
      isPortrait,
      st.s5Progress
    );

    // Optional Section 02 "Explore details ↗" restrained focus offset
    let targetZ = camTarget.z;
    let targetY = camTarget.y;
    let targetLookY = camTarget.lookY;

    if (
      st.inspectedPart &&
      st.s3Progress < 0.02 &&
      st.scrollProgress > 0.36 &&
      st.scrollProgress < 0.88
    ) {
      const focusYMap: Record<string, number> = {
        cap: 0.42,
        atomizer: 0.22,
        pump: 0.05,
        vessel: -0.18,
        fragrance: -0.22,
      };
      const fy = focusYMap[st.inspectedPart] ?? 0;
      targetZ = isPortrait ? 3.55 : 3.05;
      targetY = fy + 0.04;
      targetLookY = fy;
    }

    camera.position.z = reducedMotion
      ? targetZ
      : THREE.MathUtils.damp(camera.position.z, targetZ, 6.5, dt);
    camera.position.y = reducedMotion
      ? targetY
      : THREE.MathUtils.damp(camera.position.y, targetY, 6.5, dt);
    camera.position.x = 0;
    camera.lookAt(0, targetLookY, 0);

    // 2. Authoritative Section 03 <-> 04 interaction state machine
    //    INTRO → AUTO_ROTATING ⇄ HOVER_PAUSED → (DRAGGING | SNAPPING) → LOCKED → EXITING → SECTION04 → RETURNING
    const now = performance.now();
    const enteringS4 = st.s4Progress >= 0.01 && st.s4Progress < 0.16;
    const inS4 = st.s4Progress >= 0.16;
    const returningFromS4 = prevS4Ref.current > 0.02 && st.s4Progress < 0.01;
    prevS4Ref.current = st.s4Progress;

    if (inS4 || enteringS4) {
      // Safety net (e.g. a single fast fling): if nothing is locked yet, freeze the product that
      // is visually centred RIGHT NOW — never let the orbit advance to the next fragrance.
      if (!st.isSelectionLocked) {
        st.carouselActiveIndex = normalizeIdx(st.carouselIndex);
        st.isSelectionLocked = true;
        st.isScrollCaptured = true;
      }
      st.carouselAutoSpeed = 0;
    }

    if (inS4) {
      st.carouselInteractionMode = "SECTION04";
    } else if (enteringS4) {
      st.carouselInteractionMode = "EXITING";
      st.isCarouselDragging = false;
      // Let an in-flight capture/selection snap finish on its own (it already targets the
      // locked index); otherwise align directly to the locked fragrance.
      if (!st.isCarouselSnapping) {
        const deltaToLocked = wrapArcDelta(
          st.carouselActiveIndex,
          st.carouselTargetIndex,
          7
        );
        if (Math.abs(deltaToLocked) > 0.001) {
          st.carouselTargetIndex += deltaToLocked;
        }
      }
      st.s4SelectedIndex = st.carouselActiveIndex;
    } else if (returningFromS4) {
      // Restore exact locked fragrance pose when scrolling back from Section 04 —
      // kept locked (as an explicit selection) so the orbit never rotates away from it.
      st.carouselInteractionMode = "RETURNING";
      st.carouselActiveIndex = st.s4SelectedIndex;
      st.isSelectionLocked = true;
      st.isManuallyLocked = true;
      st.isScrollCaptured = false;
      st.carouselAutoSpeed = 0;
      const deltaToLocked = wrapArcDelta(
        st.s4SelectedIndex,
        st.carouselTargetIndex,
        7
      );
      st.carouselTargetIndex += deltaToLocked;
    } else if (st.s3Progress < 0.28) {
      // Reverse-scrolling back into Section 02: smoothly return to Signature (0) before anatomy handoff.
      // A fresh entrance from Section 02 restarts the automatic presentation.
      st.carouselInteractionMode = "INTRO";
      st.isSelectionLocked = false;
      st.isManuallyLocked = false;
      st.isScrollCaptured = false;
      st.carouselAutoSpeed = 0;
      if (Math.abs(wrapArcDelta(0, st.carouselTargetIndex, 7)) > 0.002) {
        const backDelta = wrapArcDelta(0, st.carouselTargetIndex, 7);
        const targetZero = st.carouselTargetIndex + backDelta;
        st.carouselTargetIndex = THREE.MathUtils.damp(
          st.carouselTargetIndex,
          targetZero,
          8,
          dt
        );
        if (Math.abs(targetZero - st.carouselTargetIndex) < 0.01) {
          st.carouselTargetIndex = 0;
          st.carouselIndex = 0;
          st.carouselActiveIndex = 0;
          st.s4SelectedIndex = 0;
          st.carouselLockedFragranceId = "signature";
        }
      }
    } else if (st.isCarouselDragging) {
      st.carouselInteractionMode = "DRAGGING";
    } else if (st.isCarouselSnapping) {
      st.carouselInteractionMode = "SNAPPING";
    } else if (st.s3Progress < 0.4) {
      st.carouselInteractionMode = "INTRO";
    } else if (st.isSelectionLocked) {
      // A scroll-captured (non-explicit) lock releases back to the automatic presentation once
      // the visitor has stopped scrolling inside Section 03. Explicit selections stay locked.
      if (
        st.isScrollCaptured &&
        !st.isManuallyLocked &&
        st.s4Progress <= 0.001 &&
        now - st.carouselLastScrollAt > CAROUSEL_SCROLL_RELEASE_MS
      ) {
        st.isSelectionLocked = false;
        st.isScrollCaptured = false;
        st.carouselResumeAt = now + CAROUSEL_RESUME_DELAY_MS * 0.4;
        st.carouselInteractionMode = "HOVER_PAUSED";
      } else {
        st.carouselInteractionMode = "LOCKED";
      }
    } else if (st.s3Progress < CAROUSEL_AUTO_START) {
      // Bottles are still completing their entrance along the arc
      st.carouselInteractionMode = "INTRO";
    } else {
      // Pause holds: hover, touch contact, keyboard focus, open modal/menu, hidden tab
      const held =
        st.hoveredBottleIndex !== null ||
        st.carouselTouchHold ||
        st.carouselFocusHold ||
        (typeof document !== "undefined" &&
          (document.hidden || document.body.style.overflow === "hidden"));
      if (held) st.carouselResumeAt = now + CAROUSEL_RESUME_DELAY_MS;
      st.carouselInteractionMode =
        now < st.carouselResumeAt ? "HOVER_PAUSED" : "AUTO_ROTATING";
    }

    // 3. Automatic orbital rotation (frame-rate independent, single render loop).
    //    Only AUTO_ROTATING accelerates; HOVER_PAUSED coasts smoothly to rest (~0.45 s).
    //    Any explicit owner (drag, snap, lock, exit) cancels auto updates immediately.
    const mode = st.carouselInteractionMode;
    const autoOwnsPosition =
      (mode === "AUTO_ROTATING" || mode === "HOVER_PAUSED") &&
      !st.isSelectionLocked &&
      !reducedMotion;
    if (autoOwnsPosition) {
      const targetSpeed = mode === "AUTO_ROTATING" ? CAROUSEL_AUTO_SPEED : 0;
      // Gentle ease-in on resume, quicker (0.35–0.55 s) deceleration on pause
      const lambda = targetSpeed > st.carouselAutoSpeed ? 2.6 : 7;
      st.carouselAutoSpeed = THREE.MathUtils.damp(
        st.carouselAutoSpeed,
        targetSpeed,
        lambda,
        dt
      );
      if (Math.abs(st.carouselAutoSpeed) < 1e-5) st.carouselAutoSpeed = 0;
      // +index = products travel right → left
      st.carouselTargetIndex += st.carouselAutoSpeed * dt;

      // Prevent unbounded float growth (period keeps orbit AND backdrop typography seamless)
      if (Math.abs(st.carouselTargetIndex) > CAROUSEL_WRAP_PERIOD) {
        const shift =
          Math.sign(st.carouselTargetIndex) * CAROUSEL_WRAP_PERIOD;
        st.carouselTargetIndex -= shift;
        st.carouselIndex -= shift;
      }

      // The fragrance presented at centre follows the orbit (display only — not a lock)
      st.carouselActiveIndex = normalizeIdx(st.carouselIndex);
    } else {
      st.carouselAutoSpeed = 0;
    }

    // 4. Apply smooth frame-rate-independent damping toward authoritative carouselTargetIndex
    // Vertical scroll NEVER modifies carouselTargetIndex during Section 03!
    if (st.isCarouselDragging || reducedMotion) {
      st.carouselIndex = st.carouselTargetIndex;
    } else {
      st.carouselIndex = THREE.MathUtils.damp(
        st.carouselIndex,
        st.carouselTargetIndex,
        10.5,
        dt
      );
    }

    // Keep s4SelectedIndex strictly synchronized with the confirmed/intended active index
    if (st.s4Progress < 0.01) {
      st.s4SelectedIndex = st.carouselActiveIndex;
    }

    // 5. Per-bottle hover hit-testing (desktop pointer inspection ONLY — never changes selection)
    if (
      st.s3Progress >= 0.4 &&
      st.s4Progress < 0.02 &&
      st.pointerInside &&
      !st.isCarouselDragging &&
      !isPortrait
    ) {
      let bestIdx: number | null = null;
      let bestZ = Infinity;
      let localX = 0;
      let localY = 0;

      for (let i = 0; i < 7; i++) {
        const b = st.carouselBounds[i];
        if (!b || !b.visible || b.width < 20 || b.height < 20) continue;
        const halfW = b.width * 0.56;
        const halfH = b.height * 0.54;
        const dx = st.clientX - b.centerX;
        const dy = st.clientY - b.centerY;
        if (Math.abs(dx) <= halfW && Math.abs(dy) <= halfH) {
          if (b.zDepth < bestZ) {
            bestZ = b.zDepth;
            bestIdx = i;
            localX = THREE.MathUtils.clamp(dx / halfW, -1, 1);
            localY = THREE.MathUtils.clamp(dy / halfH, -1, 1);
          }
        }
      }

      st.hoveredBottleIndex = bestIdx;
      st.hoveredLocalX = localX;
      st.hoveredLocalY = localY;
    } else {
      st.hoveredBottleIndex = null;
      st.hoveredLocalX = 0;
      st.hoveredLocalY = 0;
    }
  });

  return null;
}
