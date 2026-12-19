/**
 * Shared mutable timeline state scrubbed by Section 05's GSAP ScrollTrigger
 * and consumed at 60fps by OreaPersistentStage's Three.js useFrame loop.
 */
export interface IngredientsTimelineState {
  /** True while Section 05 ScrollTrigger is actively pinned */
  isActive: boolean;
  /** Scrubbed progress 0..1 */
  progress: number;
  /** Cap vertical lift in world units (0 -> 0.55) */
  capLiftWorld: number;
  /** Cap Z-axis tilt in radians (0 -> 0.22) */
  capTiltZ: number;
  /** Cap X-axis subtle tilt in radians (0 -> 0.06) */
  capTiltX: number;
  /** Locked bottle Y-axis rotation in radians (-0.22 / +0.22 / -0.16 / 0) */
  rotY: number;
  /** Pending one-shot liquid slosh impulse X/Z consumed by OreaBottleRig */
  pendingSloshX: number;
  pendingSloshZ: number;
}

const GLOBAL_KEY = "__oreaIngredientsTimelineState";

function getSharedState(): IngredientsTimelineState {
  const g = globalThis as unknown as Record<string, IngredientsTimelineState | undefined>;
  if (!g[GLOBAL_KEY]) {
    g[GLOBAL_KEY] = {
      isActive: false,
      progress: 0,
      capLiftWorld: 0,
      capTiltZ: 0,
      capTiltX: 0,
      rotY: 0,
      pendingSloshX: 0,
      pendingSloshZ: 0,
    };
  }
  return g[GLOBAL_KEY]!;
}

export const ingredientsTimelineState: IngredientsTimelineState = getSharedState();

export function triggerIngredientsSloshImpulse(ix: number, iz: number) {
  ingredientsTimelineState.pendingSloshX += ix;
  ingredientsTimelineState.pendingSloshZ += iz;
}
