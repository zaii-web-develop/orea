import { ParfumId } from "@/data/products/parfumCollection";

export type CarouselInteractionMode =
  | "INTRO"
  | "AUTO_ROTATING"
  | "HOVER_PAUSED"
  | "DRAGGING"
  | "SNAPPING"
  | "LOCKED"
  | "EXITING"
  | "SECTION04"
  | "RETURNING";

export type AnatomyPartId =
  | "cap"
  | "atomizer"
  | "pump"
  | "vessel"
  | "fragrance";

export interface ProjectedAnchor {
  x: number;
  y: number;
  visible: boolean;
}

export interface ProjectedBottleBox {
  centerX: number;
  centerY: number;
  width: number;
  height: number;
  zDepth: number;
  visible: boolean;
}

export interface HeroAnimationState {
  /** Normalized 0..1 entrance progress of the bottle rise */
  bottleRise: number;
  /** Y rotation in radians driven by GSAP entrance */
  bottleRotY: number;
  /** Z rotation in radians driven by GSAP entrance */
  bottleRotZ: number;
  /** Scale multiplier driven by GSAP entrance (0.96 -> 1.0) */
  bottleScale: number;
  /** Contact shadow opacity 0 -> 0.24 */
  shadowOpacity: number;
  /** Studio highlight sweep progress 0 -> 1 */
  highlightSweep: number;
  /** Normalized pointer coordinates (-1..1) */
  pointerX: number;
  pointerY: number;
  /** Raw client pointer coordinates for per-bottle screen-space hit testing */
  clientX: number;
  clientY: number;
  pointerInside: boolean;
  /** True once arrival completes */
  interactiveReady: boolean;
  /** Master normalized scroll progress 0..1 across Sections 01+02+03 */
  masterProgress: number;
  /** Normalized Section 01+02 scroll progress 0..1 (maps from masterProgress 0..0.52) */
  scrollProgress: number;
  /** Normalized Section 03 scroll progress 0..1 (maps from masterProgress 0.34..0.64) */
  s3Progress: number;
  /** Normalized Section 04 scroll progress 0..1 */
  s4Progress: number;
  /** Normalized Section 05 scroll progress 0..1 */
  s5Progress: number;
  /** Index (0..6) of the fragrance selected in Section 03 and carried seamlessly into Section 04 */
  s4SelectedIndex: number;
  /** Live world-space position of the selected bottle's physical Spray_Emitter nozzle aperture */
  sprayEmitterWorld: [number, number, number];
  /** Live screen-space projection of the active nozzle for the "Press to spray" leader line */
  sprayNozzleScreen: ProjectedAnchor;
  /** Interactive spray burst age in seconds (< 0 when inactive) */
  manualSprayBurstAge: number;
  /** Interactive atomizer nozzle compression (0..1) */
  manualNozzlePress: number;
  /** Currently hovered/selected botanical note tier in Section 04 */
  hoveredNote: "top" | "heart" | "base" | null;
  /** Live 3D-projected screen coordinates for Section 04 Top/Heart/Base note leader lines */
  noteAnchors: Record<"top" | "heart" | "base", ProjectedAnchor>;
  /** Manual carousel offset added via arrows, click-to-focus, drag, or swipe */
  carouselManualOffset: number;
  /** Smoothly damped active continuous carousel index (authoritative visual position) */
  carouselIndex: number;
  /** Authoritative target continuous carousel position (driven by drag/snap/click/arrows, NEVER vertical scroll) */
  carouselTargetIndex: number;
  /** Confirmed integer fragrance index (0..6) */
  carouselActiveIndex: number;
  /** Confirmed locked fragrance ID preserved across scroll, refresh, resize, and S04 handoff */
  carouselLockedFragranceId: ParfumId;
  /** Current Section 03 carousel state machine mode */
  carouselInteractionMode: CarouselInteractionMode;
  isCarouselDragging: boolean;
  isCarouselSnapping: boolean;
  isSelectionLocked: boolean;
  /** True only for explicit visitor selections (click, tap, drag, swipe, keyboard, S04 return) */
  isManuallyLocked: boolean;
  /** True when the lock was captured automatically by downward scroll intent during auto rotation */
  isScrollCaptured: boolean;
  /** Current (damped) automatic orbital speed in product-slots per second */
  carouselAutoSpeed: number;
  /** performance.now() timestamp before which automatic rotation stays paused (hover/touch/focus grace) */
  carouselResumeAt: number;
  /** performance.now() timestamp of the latest master scroll progress update */
  carouselLastScrollAt: number;
  /** Temporary pause holds (touch contact, keyboard focus inside the section) */
  carouselTouchHold: boolean;
  carouselFocusHold: boolean;
  /** Becomes true after visitor's first intentional Section 03 interaction (hides hint) */
  hasInteractedCarousel: boolean;
  /** Increments on confirmed selection lock to trigger 1px gold indicator & subtle cap highlight */
  selectionConfirmTick: number;
  /** Index (0..6) of the bottle currently hovered in Section 03, or null */
  hoveredBottleIndex: number | null;
  /** Per-bottle normalized pointer (-1..1) relative to that bottle's neutral projected box */
  hoveredLocalX: number;
  hoveredLocalY: number;
  /** Mounted Signature Three.js object UUID for continuity verification */
  signatureUuid: string;
  /** Neutral projected screen-space bounding boxes for all 7 bottles (0..6) */
  carouselBounds: Record<number, ProjectedBottleBox>;
  /** Currently hovered/selected anatomy part for subtle 3D highlight */
  hoveredPart: AnatomyPartId | null;
  /** Optional focused inspection part ("Explore details ↗" mode in Section 02) */
  inspectedPart?: AnatomyPartId | null;
  /** Live screen-space projected anchors for each of the 5 technical annotations */
  anchors: Record<AnatomyPartId, ProjectedAnchor>;
}

export interface AnatomyAnnotationDef {
  id: AnatomyPartId;
  number: string;
  title: string;
  description: string;
  side: "left" | "right";
  /** Target mesh name in orea-signature-anatomy.glb */
  meshName: string;
  /** Local-space anchor offset on the target mesh */
  localAnchor: [number, number, number];
  /** Viewport-relative label position (x%, y%) on desktop */
  labelXPercent: number;
  labelYPercent: number;
  /** Scroll range [enterStart, enterEnd] for reveal */
  revealRange: [number, number];
}

export const ANATOMY_ANNOTATIONS: AnatomyAnnotationDef[] = [
  {
    id: "cap",
    number: "01",
    title: "SCULPTED CAP",
    description: "A sculptural finish in champagne gold.",
    side: "left",
    meshName: "Bottle_Cap",
    localAnchor: [-0.21, 0.11, 0.0],
    labelXPercent: 6,
    labelYPercent: 39,
    revealRange: [0.34, 0.43],
  },
  {
    id: "atomizer",
    number: "02",
    title: "THE ATOMIZER",
    description: "A fine mist of fragrance.",
    side: "right",
    meshName: "Bottle_Nozzle",
    localAnchor: [0.06, 0.865, 0.0],
    labelXPercent: 74,
    labelYPercent: 35,
    revealRange: [0.44, 0.53],
  },
  {
    id: "pump",
    number: "03",
    title: "PRECISION PUMP",
    description: "The mechanism behind every spray.",
    side: "left",
    meshName: "Bottle_PumpStem",
    localAnchor: [-0.045, 0.72, 0.0],
    labelXPercent: 6,
    labelYPercent: 58,
    revealRange: [0.54, 0.63],
  },
  {
    id: "vessel",
    number: "04",
    title: "CRYSTAL VESSEL",
    description: "Sculpted glass that captures the light.",
    side: "right",
    meshName: "Bottle_Body",
    localAnchor: [0.40, 0.45, 0.04],
    labelXPercent: 74,
    labelYPercent: 61,
    revealRange: [0.64, 0.72],
  },
  {
    id: "fragrance",
    number: "05",
    title: "THE FRAGRANCE",
    description: "The golden heart of ORÉA.",
    side: "left",
    meshName: "Bottle_Liquid",
    localAnchor: [-0.34, 0.36, 0.04],
    labelXPercent: 6,
    labelYPercent: 77,
    revealRange: [0.72, 0.79],
  },
];
