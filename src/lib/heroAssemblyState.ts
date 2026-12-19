/**
 * Shared deterministic state scrubbed by Section 01's GSAP master ScrollTrigger
 * timeline (HeroAssemblySection) and consumed at 60fps by HeroAssemblyScene and
 * OreaPersistentStage (guaranteeing atomic visibility handoff into Section 02).
 */
export interface HeroAssemblyState {
  /** True while Section 01 owns the 3D bottle (persistent Section 02-05 bottle stays hidden) */
  heroOwnsStage: boolean;
  /** Normalized master timeline progress 0..1 */
  progress: number;
  /** Whole product group orientation (radians) */
  groupRotX: number;
  groupRotY: number;
  groupRotZ: number;
  /** World-unit offsets relative to exact GLB rest transforms (0 = assembled) */
  bodyOffsetY: number;
  liquidOffsetY: number;
  liquidScaleY: number;
  liquidOpacity: number;
  /** Deterministic local progress (0..1) for Scene 03 damped liquid surface wave */
  liquidWaveProgress: number;
  /** Normalized progress (0..1) along the 3D cubic Bézier trajectory for Bottle_Label */
  labelBezierT: number;
  /** Bottle_Seal vertical world offset */
  sealOffsetY: number;
  /** Bottle_Cap vertical world offset, explicit accumulated twist (270° -> 0°), and tilt */
  capOffsetY: number;
  capTwistY: number;
  capTiltZ: number;
  /** Soft grounding contact shadow opacity beneath the crystal base */
  shadowOpacity: number;
  /** Weight (0..1) for desktop pointer parallax (reduced during precision assembly) */
  parallaxWeight: number;
  /** Subtle warm rear rim light intensity modulated for Scene 03 amber nectar reveal */
  rimIntensity: number;
  /** Subtle studio light orbit angle (radians) so reflections travel naturally */
  studioLightPhase: number;
}

const GLOBAL_KEY = "__oreaHeroAssemblyState";

export const HERO_INITIAL_STATE: HeroAssemblyState = {
  heroOwnsStage: true,
  progress: 0,
  groupRotX: 0,
  groupRotY: -0.35,
  groupRotZ: -0.06,
  bodyOffsetY: -0.55,
  liquidOffsetY: 1.4,
  liquidScaleY: 0.7,
  liquidOpacity: 0.72,
  liquidWaveProgress: 0,
  labelBezierT: 0,
  sealOffsetY: 1.15,
  capOffsetY: 1.72,
  capTwistY: Math.PI * 1.5,
  capTiltZ: 0.14,
  shadowOpacity: 0,
  parallaxWeight: 1.0,
  rimIntensity: 2.3,
  studioLightPhase: 0,
};

function getSharedHeroState(): HeroAssemblyState {
  const g = globalThis as unknown as Record<string, HeroAssemblyState | undefined>;
  if (!g[GLOBAL_KEY]) {
    g[GLOBAL_KEY] = { ...HERO_INITIAL_STATE };
  }
  return g[GLOBAL_KEY]!;
}

export const heroAssemblyState: HeroAssemblyState = getSharedHeroState();
