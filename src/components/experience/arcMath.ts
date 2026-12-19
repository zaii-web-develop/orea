import * as THREE from "three";
import { wrapArcDelta } from "@/data/products/parfumCollection";

export function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / Math.max(1e-5, e1 - e0)));
  return t * t * (3 - 2 * t);
}

/**
 * Physical camera Z & Y choreography continuously across Sections 01 -> 02 -> 03 -> 04.
 */
export function getCameraTransform(
  s3Progress: number,
  s4Progress: number,
  isPortrait: boolean,
  s5Progress = 0
): { y: number; z: number; lookY: number } {
  const s3TargetZ = isPortrait ? 7.9 : 7.05;
  const s3Z = THREE.MathUtils.lerp(4.2, s3TargetZ, smoothstep(0.05, 0.3, s3Progress));

  if (s4Progress <= 0.001) {
    return { y: 0, z: s3Z, lookY: 0 };
  }

  // Phase 02 (12% -> 25%): Cinematic product approach (44% -> 72% height)
  const approachT = smoothstep(0.12, 0.25, s4Progress);
  const approachZ = isPortrait ? 5.2 : 4.35;

  // Phase 03 (25% -> 36%): Macro approach toward upper cap & atomizer
  const macroT = smoothstep(0.25, 0.36, s4Progress);
  const macroZ = isPortrait ? 3.8 : 3.05;
  const macroY = isPortrait ? 0.34 : 0.40;

  // Phase 05 (46% -> 57%): Camera flies into mist (z=1.95 at 50%) then opens into Botanical World (z=5.45)
  const mistDiveT = smoothstep(0.46, 0.52, s4Progress);
  const worldOpenT = smoothstep(0.52, 0.62, s4Progress);
  const worldZ = isPortrait ? 6.2 : 5.35;

  // Phase 08 (86% -> 95%): Signature Beauty Shot framing
  const beautyT = smoothstep(0.86, 0.95, s4Progress);
  const beautyZ = isPortrait ? 5.8 : 4.95;

  // Section 05 Phase 01 (0% -> 16%): Gentle pullback as lifestyle campaign enters
  const s5PullT = smoothstep(0.0, 0.16, s5Progress);
  const s5Z = isPortrait ? 7.0 : 6.2;

  let z = THREE.MathUtils.lerp(s3TargetZ, approachZ, approachT);
  z = THREE.MathUtils.lerp(z, macroZ, macroT);
  z = THREE.MathUtils.lerp(z, isPortrait ? 2.4 : 1.95, mistDiveT);
  z = THREE.MathUtils.lerp(z, worldZ, worldOpenT);
  z = THREE.MathUtils.lerp(z, beautyZ, beautyT);
  z = THREE.MathUtils.lerp(z, s5Z, s5PullT);

  let y = THREE.MathUtils.lerp(0, macroY, macroT);
  y = THREE.MathUtils.lerp(y, 0.02, worldOpenT);

  const lookY = THREE.MathUtils.lerp(0, macroY * 0.85, macroT * (1 - worldOpenT));

  return { y, z, lookY };
}

/**
 * Deterministic real cap lift in Section 04:
 * Opens smoothly in Phase 03 (26% -> 36%), stays cleanly out of spray path, closes in Phase 08 (86% -> 93%).
 */
export function getS4CapOpen(s4Progress: number): number {
  if (s4Progress <= 0.25 || s4Progress >= 0.94) return 0;
  if (s4Progress < 0.36) return smoothstep(0.26, 0.36, s4Progress);
  if (s4Progress > 0.86) return 1 - smoothstep(0.86, 0.93, s4Progress);
  return 1;
}

/**
 * Deterministic atomizer nozzle compression during Phase 04 spray (36% -> 46%).
 */
export function getS4NozzlePress(s4Progress: number): number {
  if (s4Progress <= 0.35 || s4Progress >= 0.46) return 0;
  if (s4Progress < 0.39) return smoothstep(0.36, 0.39, s4Progress);
  return 1 - smoothstep(0.41, 0.46, s4Progress);
}

/**
 * Vertical scroll MUST NOT overwrite carousel selection after introduction.
 * Kept as a 0-return helper for backward compatibility with any external import.
 */
export function getScrollCarouselAdvance(_s3Progress: number): number {
  return 0;
}

/** Section 03 automatic orbital presentation tuning (1 unit = 1 product spacing). */
export const CAROUSEL_AUTO_SPEED = 0.25; // ≈ one product every 4 s, right → left
/** s3Progress after which every bottle has finished its entrance and auto rotation may begin */
export const CAROUSEL_AUTO_START = 0.54;
/** Pause grace after hover / touch / focus ends before automatic rotation resumes */
export const CAROUSEL_RESUME_DELAY_MS = 1000;
/** Idle time after which a scroll-captured (non-manual) lock releases back to auto rotation */
export const CAROUSEL_SCROLL_RELEASE_MS = 1600;
/** Period that keeps both the orbital index AND the backdrop typography rotation (27° × 0.35) seamless */
export const CAROUSEL_WRAP_PERIOD = 5600;

interface CenterBounds {
  centerX: number;
  width: number;
  visible: boolean;
}

/**
 * Resolves the product visually closest to the viewport centre, using the live projected
 * screen-space bottle boxes. Products beyond ±1.25 slots (behind the presentation plane)
 * are excluded. Returns the CONTINUOUS target index along the shortest orbital path.
 */
export function resolveCenteredCarouselTarget(
  carouselIndex: number,
  bounds: Record<number, CenterBounds | undefined>,
  viewportWidth: number
): number {
  const cx = viewportWidth * 0.5;
  let bestIdx = -1;
  let bestDist = Infinity;
  for (let i = 0; i < 7; i++) {
    const d = wrapArcDelta(i, carouselIndex, 7);
    if (Math.abs(d) > 1.25) continue;
    const b = bounds[i];
    if (!b || !b.visible || b.width < 8) continue;
    // Screen distance, tie-broken by orbital distance for perfectly symmetric frames
    const dist = Math.abs(b.centerX - cx) + Math.abs(d) * 0.001;
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  if (bestIdx < 0) return Math.round(carouselIndex);
  return carouselIndex + wrapArcDelta(bestIdx, carouselIndex, 7);
}

export interface ArcPose {
  x: number;
  y: number;
  z: number;
  tiltZ: number;
  presRotY: number;
  scaleMult: number;
  visible: boolean;
  entryT: number;
}

export function computeArcPose(
  arcIndex: number,
  staggerRing: 0 | 1 | 2 | 3,
  carouselIndex: number,
  s3Progress: number,
  isPortrait: boolean,
  s4Progress = 0,
  s4SelectedIndex = 0
): ArcPose {
  let entryT = 1;
  if (arcIndex !== 0) {
    const start = 0.38 + (staggerRing - 1) * 0.032;
    const end = start + 0.085;
    entryT = smoothstep(start, end, s3Progress);
  }

  const delta = wrapArcDelta(arcIndex, carouselIndex, 7);
  const absD = Math.abs(delta);

  const angularSpacing = THREE.MathUtils.degToRad(isPortrait ? 25 : 27);
  const angle = delta * angularSpacing;

  const radiusX = isPortrait ? 3.55 : 4.75;
  const radiusY = isPortrait ? 0.95 : 1.15;
  const radiusZ = isPortrait ? 2.4 : 3.2;

  const baseX = Math.sin(angle) * radiusX;
  const baseY = -0.04 - (1 - Math.cos(angle)) * radiusY;
  const baseZ = -(1 - Math.cos(angle)) * radiusZ;

  const sign = delta >= 0 ? 1 : -1;
  const entryOffX =
    arcIndex === 0 ? 0 : sign * (1 - entryT) * (isPortrait ? 4.2 : 5.8);
  const entryOffY = arcIndex === 0 ? 0 : -(1 - entryT) * 0.65;
  const entryOffZ = arcIndex === 0 ? 0 : -(1 - entryT) * 1.8;

  // Section 04 Phase 01 (0% -> 12%): non-selected bottles travel smoothly outward along their orbital sides!
  const isSelected = arcIndex === s4SelectedIndex;
  const dissolveT = smoothstep(0.0, 0.13, s4Progress);
  const exitX = !isSelected ? sign * dissolveT * (isPortrait ? 5.2 : 7.4) : 0;
  const exitY = !isSelected ? -dissolveT * 0.7 : 0;
  const exitZ = !isSelected ? -dissolveT * 2.2 : 0;

  // Selected bottle glides cleanly into exact center (0, 0, 0) with restrained 14° three-quarter presentation turn
  const isolateT = isSelected ? smoothstep(0.02, 0.16, s4Progress) : 0;
  const s4Turn = isSelected
    ? THREE.MathUtils.degToRad(14) *
        smoothstep(0.12, 0.25, s4Progress) *
        (1 - smoothstep(0.86, 0.95, s4Progress) * 0.65)
    : 0;

  const maxTiltRad = THREE.MathUtils.degToRad(isPortrait ? 14 : 20);
  const tiltZ =
    THREE.MathUtils.clamp(-angle * 0.42, -maxTiltRad, maxTiltRad) *
    (1 - isolateT);
  const presRotY =
    (-angle * 0.22 +
      THREE.MathUtils.degToRad(5) * smoothstep(0.15, 0.35, s3Progress)) *
      (1 - isolateT) +
    s4Turn;
  const scaleMult = THREE.MathUtils.lerp(
    THREE.MathUtils.clamp(1.0 - absD * 0.115, 0.58, 1.0),
    1.0,
    isolateT
  );

  // Subtle premium emphasis for the active centered perfume during Section 03 browsing/locked states
  const centerEmphasis =
    smoothstep(0.36, 0.48, s3Progress) *
    (1 - isolateT) *
    THREE.MathUtils.clamp(1 - absD * 1.45, 0, 1);
  const emphasisScale = 1 + centerEmphasis * 0.075;
  const emphasisLiftY = centerEmphasis * 0.075;

  const x = THREE.MathUtils.lerp(baseX + entryOffX + exitX, 0, isolateT);
  const y = THREE.MathUtils.lerp(
    baseY + entryOffY + exitY + emphasisLiftY,
    -0.02,
    isolateT
  );
  const z = THREE.MathUtils.lerp(baseZ + entryOffZ + exitZ, 0, isolateT);

  const visible = isSelected
    ? true
    : (arcIndex === 0 ? true : entryT > 0.005) && dissolveT < 0.98;

  return {
    x,
    y,
    z,
    tiltZ,
    presRotY,
    scaleMult: scaleMult * emphasisScale,
    visible,
    entryT,
  };
}
