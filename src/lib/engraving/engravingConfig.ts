import { ParfumId } from "@/data/products/parfumCollection";

export type EngravingFinishId = "champagne-gold" | "rose-gold" | "platinum-silver";
export type EngravingFontId = "classic-serif" | "modern-minimal" | "elegant-script";

export interface EngravingSpec {
  text: string;
  finish: EngravingFinishId;
  font: EngravingFontId;
  confirmed: boolean;
}

export interface EngravingFinishDef {
  id: EngravingFinishId;
  label: string;
  hex: string;
  swatchGradient: string;
  metalness: number;
  roughness: number;
}

export interface EngravingFontDef {
  id: EngravingFontId;
  label: string;
  canvasFont: string;
  letterSpacingPx: number;
}

export interface BottleEngravingAnchor {
  anchorName: string;
  /** Local Y offset in normalized bottle units (-0.5..+0.5), cleanly below EAU DE PARFUM */
  y: number;
  /** Local Z offset in front of crystal surface (calculated per bottle depth) */
  z: number;
  /** Safe engraving width in normalized bottle units */
  width: number;
  /** Safe engraving height in normalized bottle units */
  height: number;
  /** Cylinder curvature radius (higher = flatter glass face, lower = more curved) */
  curveRadius: number;
  /** Maximum characters permitted for this bottle's safe surface */
  maxChars: number;
}

/**
 * Commercial fulfillment flag:
 * ORÉA currently runs without a physical engraving fulfillment backend,
 * so personalization is honestly presented as an interactive design preview
 * with zero invented surcharge.
 */
export const ENGRAVING_FULFILLMENT_ENABLED = false;

export const ENGRAVING_FINISHES: EngravingFinishDef[] = [
  {
    id: "champagne-gold",
    label: "Champagne Gold",
    hex: "#C9A463",
    swatchGradient: "linear-gradient(135deg, #E8CA8C 0%, #C9A463 55%, #9B7738 100%)",
    metalness: 0.94,
    roughness: 0.24,
  },
  {
    id: "rose-gold",
    label: "Rose Gold",
    hex: "#C18470",
    swatchGradient: "linear-gradient(135deg, #E3B09F 0%, #C18470 55%, #8F5846 100%)",
    metalness: 0.92,
    roughness: 0.25,
  },
  {
    id: "platinum-silver",
    label: "Platinum Silver",
    hex: "#CBCDD0",
    swatchGradient: "linear-gradient(135deg, #F0F2F5 0%, #CBCDD0 55%, #8E9298 100%)",
    metalness: 0.96,
    roughness: 0.2,
  },
];

export const ENGRAVING_FONTS: EngravingFontDef[] = [
  {
    id: "classic-serif",
    label: "Classic Serif",
    canvasFont: "500 84px 'Cormorant Garamond', Georgia, serif",
    letterSpacingPx: 14,
  },
  {
    id: "modern-minimal",
    label: "Modern Minimal",
    canvasFont: "500 66px 'Manrope', 'Helvetica Neue', sans-serif",
    letterSpacingPx: 18,
  },
  {
    id: "elegant-script",
    label: "Elegant Script",
    canvasFont: "italic 104px 'Pinyon Script', Georgia, cursive",
    letterSpacingPx: 3,
  },
];

/**
 * Per-fragrance calibrated engraving anchors placed cleanly beneath the
 * original ORÉA / Fragrance Name / EAU DE PARFUM front glass typography.
 */
export const BOTTLE_ENGRAVING_ANCHORS: Record<ParfumId, BottleEngravingAnchor> = {
  signature: {
    anchorName: "EngravingAnchor_Signature",
    y: -0.25,
    z: 0.255,
    width: 0.48,
    height: 0.11,
    curveRadius: 1.85,
    maxChars: 12,
  },
  "rose-de-soie": {
    anchorName: "EngravingAnchor_Rose",
    y: -0.23,
    z: 0.265,
    width: 0.44,
    height: 0.105,
    curveRadius: 1.15,
    maxChars: 10,
  },
  "oud-nocturne": {
    anchorName: "EngravingAnchor_Oud",
    y: -0.26,
    z: 0.245,
    width: 0.44,
    height: 0.105,
    curveRadius: 2.8,
    maxChars: 12,
  },
  "neroli-verde": {
    anchorName: "EngravingAnchor_Neroli",
    y: -0.24,
    z: 0.235,
    width: 0.4,
    height: 0.1,
    curveRadius: 1.65,
    maxChars: 10,
  },
  "iris-lunaire": {
    anchorName: "EngravingAnchor_Iris",
    y: -0.22,
    z: 0.255,
    width: 0.42,
    height: 0.105,
    curveRadius: 1.05,
    maxChars: 10,
  },
  "sel-azur": {
    anchorName: "EngravingAnchor_SelAzur",
    y: -0.24,
    z: 0.235,
    width: 0.4,
    height: 0.1,
    curveRadius: 1.7,
    maxChars: 10,
  },
  "vanille-ambree": {
    anchorName: "EngravingAnchor_Vanille",
    y: -0.25,
    z: 0.25,
    width: 0.46,
    height: 0.108,
    curveRadius: 2.1,
    maxChars: 12,
  },
};

export function sanitizeEngravingText(raw: string, maxChars: number): {
  cleaned: string;
  warning: string | null;
} {
  const allowed = raw.replace(/[^a-zA-Z0-9À-ÿ\s&.\-·']/g, "");
  const hadUnsupported = allowed.length !== raw.length;
  const trimmed = allowed.slice(0, maxChars);
  return {
    cleaned: trimmed,
    warning: hadUnsupported
      ? "Only letters, numbers, spaces, and basic punctuation (& . - ·) are supported."
      : null,
  };
}

export function getFinishDef(id: EngravingFinishId): EngravingFinishDef {
  return ENGRAVING_FINISHES.find((f) => f.id === id) ?? ENGRAVING_FINISHES[0];
}

export function getFontDef(id: EngravingFontId): EngravingFontDef {
  return ENGRAVING_FONTS.find((f) => f.id === id) ?? ENGRAVING_FONTS[0];
}
