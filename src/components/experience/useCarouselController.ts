"use client";

import { useCallback, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HeroAnimationState } from "@/components/hero/heroTypes";
import {
  PARFUM_COLLECTION,
  ParfumId,
  wrapArcDelta,
} from "@/data/products/parfumCollection";
import { getFragranceAssets } from "@/lib/assets/assetManifest";
import {
  CAROUSEL_AUTO_START,
  resolveCenteredCarouselTarget,
} from "./arcMath";

interface UseCarouselControllerOptions {
  containerRef: React.RefObject<HTMLElement | null>;
  animRef: React.MutableRefObject<HeroAnimationState>;
  s3EndProgress: number;
  reducedMotion: boolean;
  onActiveFragranceChange?: (id: ParfumId) => void;
}

function normalizeIdx(raw: number): number {
  return ((Math.round(raw) % 7) + 7) % 7;
}

/** Click / tap travel time: 0.65 s for a neighbour, up to 0.95 s for the far side of the arc */
function selectionDuration(slots: number): number {
  return Math.min(0.95, Math.max(0.65, 0.6 + Math.abs(slots) * 0.11));
}

/**
 * Single authoritative Section 03 carousel controller.
 *
 * Ownership of `carouselTargetIndex`:
 * - AUTO_ROTATING / HOVER_PAUSED → CameraRig useFrame (automatic orbit, frame-rate independent)
 * - DRAGGING                     → pointer / horizontal wheel handlers below
 * - SNAPPING                     → the single GSAP snap tween below
 * - LOCKED / EXITING / SECTION04 → nobody (frozen on the locked fragrance)
 *
 * Locks:
 * - Explicit (click, tap, drag, swipe, keyboard) → `isManuallyLocked`, never auto-released.
 * - Scroll intent during auto rotation → `isScrollCaptured`: the product visually centred at the
 *   moment the visitor begins scrolling toward Section 04 is frozen before the transition starts.
 */
export function useCarouselController({
  containerRef,
  animRef,
  s3EndProgress,
  reducedMotion,
  onActiveFragranceChange,
}: UseCarouselControllerOptions) {
  const snapTweenRef = useRef<gsap.core.Tween | null>(null);
  const wheelSnapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const preloadTokenRef = useRef<number>(0);

  const preloadSelectedAssets = useCallback((id: ParfumId) => {
    if (typeof window === "undefined") return;
    const token = ++preloadTokenRef.current;
    const assets = getFragranceAssets(id);
    const urls = [assets.campaignFashion, assets.campaignProduct];
    urls.forEach((url) => {
      const img = new window.Image();
      img.decoding = "async";
      img.src = url;
      if (typeof img.decode === "function") {
        img.decode().catch(() => {
          // Ignore abort/decode errors for superseded tokens
          if (token !== preloadTokenRef.current) return;
        });
      }
    });
  }, []);

  const commitLock = useCallback(
    (integerIdx: number, notify = true, manual = true) => {
      const st = animRef.current;
      const wrapped = normalizeIdx(integerIdx);
      const def = PARFUM_COLLECTION[wrapped] ?? PARFUM_COLLECTION[0];

      st.carouselActiveIndex = wrapped;
      st.s4SelectedIndex = wrapped;
      st.carouselLockedFragranceId = def.id;
      st.isSelectionLocked = true;
      if (manual) {
        st.isManuallyLocked = true;
        st.isScrollCaptured = false;
      }
      st.isCarouselSnapping = false;
      st.isCarouselDragging = false;
      st.carouselAutoSpeed = 0;
      if (st.s4Progress < 0.01 && st.s3Progress >= 0.36) {
        st.carouselInteractionMode = "LOCKED";
      }
      st.selectionConfirmTick += 1;

      preloadSelectedAssets(def.id);
      if (notify) {
        onActiveFragranceChange?.(def.id);
      }
    },
    [animRef, onActiveFragranceChange, preloadSelectedAssets]
  );

  /**
   * Smoothly animates carouselTargetIndex to the exact destination along the shortest
   * orbital path, immediately registering the intended fragrance lock so even an early
   * downward scroll preserves the visitor's intended perfume.
   */
  const snapToContinuousTarget = useCallback(
    (
      continuousTarget: number,
      duration = 0.55,
      manual = true,
      onComplete?: () => void,
      ease = "power3.out"
    ) => {
      const st = animRef.current;
      if (st.s4Progress >= 0.02) return;

      snapTweenRef.current?.kill();
      const snappedInt = Math.round(continuousTarget);
      const wrappedIdx = normalizeIdx(snappedInt);
      const def = PARFUM_COLLECTION[wrappedIdx] ?? PARFUM_COLLECTION[0];

      // Immediately register intended target so scrolling mid-snap preserves it!
      // Taking the lock here also cancels automatic orbital updates on the very next frame.
      st.carouselActiveIndex = wrappedIdx;
      st.s4SelectedIndex = wrappedIdx;
      st.carouselLockedFragranceId = def.id;
      st.isSelectionLocked = true;
      if (manual) {
        st.isManuallyLocked = true;
        st.isScrollCaptured = false;
        st.hasInteractedCarousel = true;
      }
      st.isCarouselDragging = false;
      st.isCarouselSnapping = true;
      st.carouselAutoSpeed = 0;
      st.carouselInteractionMode = "SNAPPING";

      preloadSelectedAssets(def.id);
      onActiveFragranceChange?.(def.id);

      if (reducedMotion || duration <= 0.02) {
        st.carouselTargetIndex = snappedInt;
        st.carouselIndex = snappedInt;
        commitLock(snappedInt, false, manual);
        onComplete?.();
        return;
      }

      const proxy = { val: st.carouselTargetIndex };
      snapTweenRef.current = gsap.to(proxy, {
        val: snappedInt,
        duration,
        ease,
        overwrite: true,
        onUpdate: () => {
          st.carouselTargetIndex = proxy.val;
        },
        onComplete: () => {
          st.carouselTargetIndex = snappedInt;
          snapTweenRef.current = null;
          commitLock(snappedInt, false, manual);
          onComplete?.();
        },
      });
    },
    [
      animRef,
      commitLock,
      onActiveFragranceChange,
      preloadSelectedAssets,
      reducedMotion,
    ]
  );

  /** Continuous target of the product currently closest to the viewport centre */
  const resolveCenteredTarget = useCallback((): number => {
    const st = animRef.current;
    const vw = typeof window !== "undefined" ? window.innerWidth : 1;
    return resolveCenteredCarouselTarget(st.carouselIndex, st.carouselBounds, vw);
  }, [animRef]);

  const selectByIndex = useCallback(
    (targetIdx: number, duration?: number) => {
      const st = animRef.current;
      if (st.s3Progress < 0.36 || st.s4Progress >= 0.02) return;
      const shortestDelta = wrapArcDelta(targetIdx, st.carouselTargetIndex, 7);
      if (Math.abs(shortestDelta) < 0.002 && !st.isCarouselSnapping) {
        // Clicking the already-centered bottle confirms lock without resetting
        st.carouselTargetIndex = Math.round(st.carouselTargetIndex);
        commitLock(targetIdx, true, true);
        st.hasInteractedCarousel = true;
        return;
      }
      snapToContinuousTarget(
        st.carouselTargetIndex + shortestDelta,
        duration ?? selectionDuration(shortestDelta),
        true,
        undefined,
        "power3.inOut"
      );
    },
    [animRef, commitLock, snapToContinuousTarget]
  );

  const stepCarousel = useCallback(
    (delta: number) => {
      const st = animRef.current;
      if (st.s3Progress < 0.36 || st.s4Progress >= 0.02) return;
      // Base off the intended target (locked) or the visually centred product (auto rotating)
      const base = st.isSelectionLocked
        ? Math.round(st.carouselTargetIndex)
        : Math.round(resolveCenteredTarget());
      snapToContinuousTarget(base + delta, 0.7, true, undefined, "power3.inOut");
    },
    [animRef, resolveCenteredTarget, snapToContinuousTarget]
  );

  /**
   * Scroll-intent capture: called from the single master ScrollTrigger onUpdate BEFORE the new
   * progress is written, so the fragrance is frozen before any Section 04 choreography begins.
   */
  const handleScrollProgress = useCallback(
    (prevS3: number, s3: number, s4: number) => {
      const st = animRef.current;
      st.carouselLastScrollAt = performance.now();

      const movingDown = s3 > prevS3 + 1e-6 || s4 > st.s4Progress + 1e-6;
      if (!movingDown || st.isSelectionLocked) return;
      if (st.s4Progress >= 0.02) return;
      const mode = st.carouselInteractionMode;
      if (mode !== "AUTO_ROTATING" && mode !== "HOVER_PAUSED") return;
      if (prevS3 < CAROUSEL_AUTO_START) return;

      // Freeze the product visually centred at the instant the visitor began progressing
      const target = resolveCenteredTarget();
      st.isScrollCaptured = true;
      st.isManuallyLocked = false;
      const dist = Math.abs(target - st.carouselTargetIndex);
      snapToContinuousTarget(
        target,
        Math.min(0.6, 0.38 + dist * 0.4),
        false,
        undefined,
        "power2.out"
      );
    },
    [animRef, resolveCenteredTarget, snapToContinuousTarget]
  );

  const exploreActiveFragrance = useCallback(() => {
    const st = animRef.current;
    // While auto rotating, the intended fragrance is the one visually centred right now
    if (!st.isSelectionLocked) {
      const t = Math.round(resolveCenteredTarget());
      st.carouselActiveIndex = normalizeIdx(t);
    }
    const targetIdx = st.carouselActiveIndex;
    const def = PARFUM_COLLECTION[targetIdx] ?? PARFUM_COLLECTION[0];

    // Confirm lock and finish any in-flight snap smoothly
    st.carouselLockedFragranceId = def.id;
    st.s4SelectedIndex = targetIdx;
    st.isSelectionLocked = true;
    st.isManuallyLocked = true;
    st.isScrollCaptured = false;
    st.carouselAutoSpeed = 0;
    st.hasInteractedCarousel = true;
    onActiveFragranceChange?.(def.id);

    const scrollToSection04 = () => {
      const masterST = (
        window as unknown as { __oreaAnatomyST?: ScrollTrigger }
      ).__oreaAnatomyST;
      const lenis = (
        window as unknown as {
          __solisLenis?: {
            scrollTo: (
              target: number | HTMLElement,
              opts?: { duration?: number }
            ) => void;
          };
        }
      ).__solisLenis;

      if (masterST) {
        // Land cleanly inside Section 04's cinematic product approach (~18% of S04)
        const s4TargetMaster = s3EndProgress + 0.055;
        const destY =
          masterST.start + (masterST.end - masterST.start) * s4TargetMaster;
        if (lenis) {
          lenis.scrollTo(destY, { duration: reducedMotion ? 0.2 : 1.35 });
        } else {
          window.scrollTo({
            top: destY,
            behavior: reducedMotion ? "auto" : "smooth",
          });
        }
      }
    };

    const residual = Math.abs(
      wrapArcDelta(targetIdx, st.carouselTargetIndex, 7)
    );
    if (residual > 0.004) {
      snapToContinuousTarget(
        st.carouselTargetIndex + wrapArcDelta(targetIdx, st.carouselTargetIndex, 7),
        0.4,
        true,
        scrollToSection04,
        "power3.inOut"
      );
    } else {
      scrollToSection04();
    }
  }, [
    animRef,
    onActiveFragranceChange,
    reducedMotion,
    resolveCenteredTarget,
    s3EndProgress,
    snapToContinuousTarget,
  ]);

  // Unified pointer drag, touch swipe, click/tap-any-bottle, trackpad wheel, keyboard and focus
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let pointerDown = false;
    let pointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastTime = 0;
    let velocityPxPerSec = 0;
    let movedPx = 0;
    let lockedAxis: "none" | "x" | "y" = "none";

    const releaseTouchHold = () => {
      animRef.current.carouselTouchHold = false;
    };

    const hitTestBottleAt = (clientX: number, clientY: number): number | null => {
      const st = animRef.current;
      let bestIdx: number | null = null;
      let bestZ = Infinity;
      for (let i = 0; i < 7; i++) {
        const b = st.carouselBounds[i];
        if (!b || !b.visible || b.width < 18 || b.height < 18) continue;
        const halfW = b.width * 0.58;
        const halfH = b.height * 0.56;
        if (
          Math.abs(clientX - b.centerX) <= halfW &&
          Math.abs(clientY - b.centerY) <= halfH
        ) {
          if (b.zDepth < bestZ) {
            bestZ = b.zDepth;
            bestIdx = i;
          }
        }
      }
      return bestIdx;
    };

    const isCarouselInteractive = () => {
      const st = animRef.current;
      return st.s3Progress >= 0.4 && st.s4Progress < 0.02;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!isCarouselInteractive()) return;
      if ((e.target as HTMLElement)?.closest("button, a, input")) return;

      pointerDown = true;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastTime = performance.now();
      velocityPxPerSec = 0;
      movedPx = 0;
      lockedAxis = "none";
      // Touching the carousel pauses the automatic orbit (smooth deceleration in CameraRig)
      animRef.current.carouselTouchHold = true;
    };

    const onPointerMove = (e: PointerEvent) => {
      const st = animRef.current;
      st.clientX = e.clientX;
      st.clientY = e.clientY;
      st.pointerInside = e.pointerType !== "touch";

      if (!pointerDown || (pointerId !== null && e.pointerId !== pointerId)) {
        return;
      }
      if (!isCarouselInteractive()) {
        pointerDown = false;
        releaseTouchHold();
        return;
      }

      const totalDx = e.clientX - startX;
      const totalDy = e.clientY - startY;

      // Gesture direction detection (10px threshold) — never blocks vertical page scroll
      if (lockedAxis === "none" && (Math.abs(totalDx) > 10 || Math.abs(totalDy) > 10)) {
        lockedAxis = Math.abs(totalDx) > Math.abs(totalDy) * 1.15 ? "x" : "y";
        if (lockedAxis === "x") {
          snapTweenRef.current?.kill();
          snapTweenRef.current = null;
          // Dragging takes temporary ownership of the carousel position
          st.carouselTargetIndex = st.carouselIndex;
          st.isCarouselDragging = true;
          st.isCarouselSnapping = false;
          st.carouselAutoSpeed = 0;
          st.carouselInteractionMode = "DRAGGING";
          st.hasInteractedCarousel = true;
        } else {
          // Vertical intent → native page scroll continues; scroll capture handles selection
          releaseTouchHold();
        }
      }

      if (lockedAxis === "x") {
        const now = performance.now();
        const dtMs = Math.max(8, now - lastTime);
        const stepDx = e.clientX - lastX;
        const instantVel = (stepDx / dtMs) * 1000;
        velocityPxPerSec = velocityPxPerSec * 0.65 + instantVel * 0.35;

        const pxPerSlot = Math.max(175, window.innerWidth * 0.25);
        st.carouselTargetIndex += -stepDx / pxPerSlot;
        st.carouselIndex = st.carouselTargetIndex;
        movedPx += Math.abs(stepDx);
        lastX = e.clientX;
        lastTime = now;
      }
    };

    const finishDragOrTap = (clientX: number, clientY: number) => {
      if (!pointerDown) return;
      const st = animRef.current;
      const wasHorizontalDrag = lockedAxis === "x";
      const wasVertical = lockedAxis === "y";

      pointerDown = false;
      pointerId = null;
      lockedAxis = "none";
      releaseTouchHold();

      if (!isCarouselInteractive()) {
        st.isCarouselDragging = false;
        return;
      }

      if (wasHorizontalDrag) {
        // Restrained velocity-weighted magnetic snap, then automatic lock:
        // Normal drag favors moving 1 bottle; fast deliberate flick can move up to 2–3
        const pxPerSlot = Math.max(175, window.innerWidth * 0.25);
        const velSlots = -velocityPxPerSec / pxPerSlot;
        const clampedMomentum = Math.max(-2.1, Math.min(2.1, velSlots * 0.22));
        const projected = st.carouselTargetIndex + clampedMomentum;
        const isFastSwipe = Math.abs(velocityPxPerSec) > 850;
        snapToContinuousTarget(projected, isFastSwipe ? 0.68 : 0.52, true);
      } else if (!wasVertical && movedPx < 10) {
        // Direct click / mobile tap on ANY visible bottle → shortest path to centre + lock
        const hitIdx = hitTestBottleAt(clientX, clientY);
        if (hitIdx !== null) {
          selectByIndex(hitIdx);
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      finishDragOrTap(e.clientX, e.clientY);
    };

    const onPointerCancel = () => {
      releaseTouchHold();
      if (!pointerDown) return;
      const wasHorizontal = lockedAxis === "x";
      pointerDown = false;
      pointerId = null;
      lockedAxis = "none";
      if (wasHorizontal) {
        snapToContinuousTarget(animRef.current.carouselTargetIndex, 0.48, true);
      }
    };

    const onPointerLeave = () => {
      animRef.current.pointerInside = false;
    };

    // Horizontal trackpad wheel support (vertical wheel stays 100% native page scroll!)
    const onWheel = (e: WheelEvent) => {
      if (!isCarouselInteractive()) return;
      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);
      if (absX > absY * 1.3 && absX > 6) {
        e.preventDefault();
        const st = animRef.current;
        if (!st.isCarouselDragging) {
          snapTweenRef.current?.kill();
          snapTweenRef.current = null;
          st.carouselTargetIndex = st.carouselIndex;
        }
        st.isCarouselDragging = true;
        st.isCarouselSnapping = false;
        st.carouselAutoSpeed = 0;
        st.carouselInteractionMode = "DRAGGING";
        st.hasInteractedCarousel = true;

        const pxPerSlot = Math.max(220, window.innerWidth * 0.3);
        st.carouselTargetIndex += e.deltaX / pxPerSlot;

        if (wheelSnapTimerRef.current) clearTimeout(wheelSnapTimerRef.current);
        wheelSnapTimerRef.current = setTimeout(() => {
          snapToContinuousTarget(st.carouselTargetIndex, 0.52, true);
        }, 120);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!isCarouselInteractive()) return;
      if (
        document.activeElement &&
        ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)
      ) {
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        stepCarousel(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepCarousel(-1);
      }
    };

    // Keyboard focus inside the section pauses the automatic orbit
    const onFocusIn = (e: FocusEvent) => {
      const t = e.target as Element | null;
      let keyboardFocus = false;
      try {
        keyboardFocus = !!t && t.matches(":focus-visible");
      } catch {
        keyboardFocus = false;
      }
      animRef.current.carouselFocusHold = keyboardFocus;
    };
    const onFocusOut = (e: FocusEvent) => {
      const next = e.relatedTarget as Node | null;
      if (!next || !el.contains(next)) {
        animRef.current.carouselFocusHold = false;
      }
    };

    el.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerCancel, { passive: true });
    el.addEventListener("pointerleave", onPointerLeave);
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("focusin", onFocusIn);
    el.addEventListener("focusout", onFocusOut);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      snapTweenRef.current?.kill();
      if (wheelSnapTimerRef.current) clearTimeout(wheelSnapTimerRef.current);
      el.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerCancel);
      el.removeEventListener("pointerleave", onPointerLeave);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("focusin", onFocusIn);
      el.removeEventListener("focusout", onFocusOut);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [animRef, containerRef, selectByIndex, snapToContinuousTarget, stepCarousel]);

  return {
    stepCarousel,
    selectByIndex,
    exploreActiveFragrance,
    handleScrollProgress,
  };
}
