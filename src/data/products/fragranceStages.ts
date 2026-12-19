import { ParfumId } from "./parfumCollection";

export interface StageBotanicalProp {
  modelPath: string;
  /** Resting concealed position behind bottle */
  restPos: [number, number, number];
  /** Emerged hover position framing bottle without covering ORÉA label */
  hoverPos: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  /** Parallax depth multiplier (background ~0.5, foreground ~1.0) */
  depth: "back" | "front";
  floatSpeed: number;
  floatAmp: number;
}

export interface FragranceStageConfig {
  id: ParfumId;
  stageBg: string;
  stageHoverBg: string;
  isDark: boolean;
  backgroundWord: string;
  wordColor: string;
  accentColor: string;
  /** CSS ambient atmosphere gradient for hover environment */
  ambientGlow: string;
  /** Subtle environmental effect type */
  effect:
    | "golden-sweep"
    | "blush-silk"
    | "amber-smoke"
    | "botanical-shadow"
    | "opal-shimmer"
    | "aqua-caustics"
    | "warm-particles";
  botanicals: StageBotanicalProp[];
}

export const FRAGRANCE_STAGES: Record<ParfumId, FragranceStageConfig> = {
  signature: {
    id: "signature",
    stageBg: "#F1E7D5",
    stageHoverBg: "#EFE0C6",
    isDark: false,
    backgroundWord: "GOLDEN",
    wordColor: "rgba(178, 138, 77, 0.22)",
    accentColor: "#B28A4D",
    ambientGlow:
      "radial-gradient(circle at 50% 42%, rgba(242, 198, 114, 0.42) 0%, rgba(241, 231, 213, 0) 70%)",
    effect: "golden-sweep",
    botanicals: [
      {
        modelPath: "/models/botanicals/jasmine.glb",
        restPos: [-0.08, 0.05, -0.32],
        hoverPos: [-0.66, 0.42, -0.26],
        rotation: [0.35, 0.45, -0.25],
        scale: 0.92,
        depth: "back",
        floatSpeed: 1.2,
        floatAmp: 0.035,
      },
      {
        modelPath: "/models/botanicals/jasmine.glb",
        restPos: [0.08, -0.1, -0.32],
        hoverPos: [0.64, -0.34, -0.22],
        rotation: [0.22, -0.55, 0.4],
        scale: 0.85,
        depth: "back",
        floatSpeed: 1.05,
        floatAmp: 0.03,
      },
      {
        modelPath: "/models/botanicals/amber-resin.glb",
        restPos: [0.0, 0.12, -0.2],
        hoverPos: [0.56, 0.48, 0.18],
        rotation: [0.1, 0.3, -0.2],
        scale: 0.72,
        depth: "front",
        floatSpeed: 1.6,
        floatAmp: 0.045,
      },
    ],
  },
  "rose-de-soie": {
    id: "rose-de-soie",
    stageBg: "#F5E2E6",
    stageHoverBg: "#F2D5DC",
    isDark: false,
    backgroundWord: "ROSE",
    wordColor: "rgba(167, 78, 103, 0.19)",
    accentColor: "#A74E67",
    ambientGlow:
      "radial-gradient(circle at 50% 46%, rgba(235, 168, 182, 0.45) 0%, rgba(245, 226, 230, 0) 70%)",
    effect: "blush-silk",
    botanicals: [
      {
        modelPath: "/models/botanicals/satin-ribbon.glb",
        restPos: [0.0, 0.0, -0.42],
        hoverPos: [0.0, 0.12, -0.45],
        rotation: [0.15, 0.18, 0.22],
        scale: 1.25,
        depth: "back",
        floatSpeed: 0.9,
        floatAmp: 0.03,
      },
      {
        modelPath: "/models/botanicals/rose-petal.glb",
        restPos: [-0.05, 0.1, -0.26],
        hoverPos: [-0.68, 0.44, -0.18],
        rotation: [0.4, 0.6, -0.5],
        scale: 1.05,
        depth: "back",
        floatSpeed: 1.35,
        floatAmp: 0.04,
      },
      {
        modelPath: "/models/botanicals/rose-petal.glb",
        restPos: [0.06, -0.1, -0.22],
        hoverPos: [0.64, 0.28, -0.16],
        rotation: [-0.3, -0.5, 0.6],
        scale: 0.95,
        depth: "back",
        floatSpeed: 1.15,
        floatAmp: 0.035,
      },
      {
        modelPath: "/models/botanicals/rose-petal.glb",
        restPos: [0.0, -0.25, -0.1],
        hoverPos: [-0.52, -0.54, 0.24],
        rotation: [0.7, 0.2, 0.35],
        scale: 0.82,
        depth: "front",
        floatSpeed: 1.5,
        floatAmp: 0.04,
      },
    ],
  },
  "oud-nocturne": {
    id: "oud-nocturne",
    stageBg: "#271C19",
    stageHoverBg: "#1F1512",
    isDark: true,
    backgroundWord: "NOCTURNE",
    wordColor: "rgba(203, 153, 84, 0.18)",
    accentColor: "#CB9954",
    ambientGlow:
      "radial-gradient(circle at 50% 48%, rgba(203, 145, 72, 0.34) 0%, rgba(39, 28, 25, 0) 68%)",
    effect: "amber-smoke",
    botanicals: [
      {
        modelPath: "/models/botanicals/oud-wood.glb",
        restPos: [-0.08, -0.35, -0.28],
        hoverPos: [-0.6, -0.56, -0.18],
        rotation: [0.25, 0.4, 1.15],
        scale: 0.95,
        depth: "back",
        floatSpeed: 0.75,
        floatAmp: 0.018,
      },
      {
        modelPath: "/models/botanicals/oud-wood.glb",
        restPos: [0.08, -0.35, -0.28],
        hoverPos: [0.62, -0.54, -0.16],
        rotation: [-0.2, -0.5, -1.05],
        scale: 0.88,
        depth: "back",
        floatSpeed: 0.8,
        floatAmp: 0.018,
      },
      {
        modelPath: "/models/botanicals/amber-resin.glb",
        restPos: [0.0, 0.15, -0.24],
        hoverPos: [0.58, 0.42, -0.12],
        rotation: [0.2, 0.4, 0.1],
        scale: 0.78,
        depth: "front",
        floatSpeed: 1.1,
        floatAmp: 0.03,
      },
    ],
  },
  "neroli-verde": {
    id: "neroli-verde",
    stageBg: "#E5EBD9",
    stageHoverBg: "#DCE5CB",
    isDark: false,
    backgroundWord: "VERDE",
    wordColor: "rgba(82, 104, 63, 0.18)",
    accentColor: "#52683F",
    ambientGlow:
      "radial-gradient(circle at 48% 45%, rgba(169, 198, 118, 0.38) 0%, rgba(229, 235, 217, 0) 70%)",
    effect: "botanical-shadow",
    botanicals: [
      {
        modelPath: "/models/botanicals/citrus-leaf.glb",
        restPos: [-0.06, 0.05, -0.32],
        hoverPos: [-0.66, 0.25, -0.26],
        rotation: [0.2, 0.3, 0.65],
        scale: 1.15,
        depth: "back",
        floatSpeed: 1.0,
        floatAmp: 0.028,
      },
      {
        modelPath: "/models/botanicals/orange-blossom.glb",
        restPos: [0.06, 0.1, -0.26],
        hoverPos: [0.64, 0.44, -0.18],
        rotation: [0.35, -0.45, -0.2],
        scale: 0.92,
        depth: "back",
        floatSpeed: 1.25,
        floatAmp: 0.035,
      },
      {
        modelPath: "/models/botanicals/orange-blossom.glb",
        restPos: [-0.06, -0.15, -0.26],
        hoverPos: [-0.58, -0.44, -0.18],
        rotation: [0.25, 0.5, 0.35],
        scale: 0.85,
        depth: "back",
        floatSpeed: 1.15,
        floatAmp: 0.032,
      },
      {
        modelPath: "/models/botanicals/water-droplet.glb",
        restPos: [0.0, 0.0, -0.2],
        hoverPos: [0.52, -0.38, 0.2],
        rotation: [0, 0, 0],
        scale: 0.65,
        depth: "front",
        floatSpeed: 1.7,
        floatAmp: 0.045,
      },
    ],
  },
  "iris-lunaire": {
    id: "iris-lunaire",
    stageBg: "#EBE4F2",
    stageHoverBg: "#E2D7EE",
    isDark: false,
    backgroundWord: "LUNAIRE",
    wordColor: "rgba(120, 98, 157, 0.18)",
    accentColor: "#78629D",
    ambientGlow:
      "radial-gradient(circle at 50% 42%, rgba(196, 174, 224, 0.44) 0%, rgba(235, 228, 242, 0) 70%)",
    effect: "opal-shimmer",
    botanicals: [
      {
        modelPath: "/models/botanicals/iris-flower.glb",
        restPos: [0.08, -0.15, -0.3],
        hoverPos: [0.64, -0.36, -0.22],
        rotation: [0.3, -0.5, 0.25],
        scale: 0.96,
        depth: "back",
        floatSpeed: 1.0,
        floatAmp: 0.03,
      },
      {
        modelPath: "/models/botanicals/lavender-petal.glb",
        restPos: [-0.05, 0.1, -0.24],
        hoverPos: [-0.64, 0.46, -0.16],
        rotation: [0.5, 0.4, -0.6],
        scale: 1.15,
        depth: "back",
        floatSpeed: 1.45,
        floatAmp: 0.045,
      },
      {
        modelPath: "/models/botanicals/lavender-petal.glb",
        restPos: [0.05, 0.2, -0.22],
        hoverPos: [0.56, 0.5, 0.16],
        rotation: [-0.4, -0.3, 0.5],
        scale: 0.95,
        depth: "front",
        floatSpeed: 1.6,
        floatAmp: 0.048,
      },
    ],
  },
  "sel-azur": {
    id: "sel-azur",
    stageBg: "#DEEFF1",
    stageHoverBg: "#CEE7EA",
    isDark: false,
    backgroundWord: "AZUR",
    wordColor: "rgba(40, 122, 139, 0.19)",
    accentColor: "#287A8B",
    ambientGlow:
      "radial-gradient(circle at 50% 54%, rgba(114, 198, 210, 0.42) 0%, rgba(222, 239, 241, 0) 70%)",
    effect: "aqua-caustics",
    botanicals: [
      {
        modelPath: "/models/botanicals/water-ribbon.glb",
        restPos: [0.0, -0.05, -0.4],
        hoverPos: [0.0, 0.06, -0.42],
        rotation: [0.12, -0.2, -0.18],
        scale: 1.28,
        depth: "back",
        floatSpeed: 1.15,
        floatAmp: 0.038,
      },
      {
        modelPath: "/models/botanicals/water-droplet.glb",
        restPos: [-0.06, 0.12, -0.22],
        hoverPos: [-0.62, 0.42, 0.14],
        rotation: [0.1, 0.2, -0.15],
        scale: 0.8,
        depth: "front",
        floatSpeed: 1.75,
        floatAmp: 0.05,
      },
      {
        modelPath: "/models/botanicals/water-droplet.glb",
        restPos: [0.06, -0.12, -0.22],
        hoverPos: [0.6, -0.34, 0.18],
        rotation: [-0.1, -0.2, 0.2],
        scale: 0.68,
        depth: "front",
        floatSpeed: 1.55,
        floatAmp: 0.045,
      },
    ],
  },
  "vanille-ambree": {
    id: "vanille-ambree",
    stageBg: "#F5EBD7",
    stageHoverBg: "#F1E1C4",
    isDark: false,
    backgroundWord: "AMBRÉE",
    wordColor: "rgba(164, 119, 55, 0.2)",
    accentColor: "#A47737",
    ambientGlow:
      "radial-gradient(circle at 50% 48%, rgba(232, 182, 102, 0.42) 0%, rgba(245, 235, 215, 0) 70%)",
    effect: "warm-particles",
    botanicals: [
      {
        modelPath: "/models/botanicals/vanilla-orchid.glb",
        restPos: [-0.08, 0.08, -0.3],
        hoverPos: [-0.66, 0.38, -0.22],
        rotation: [0.35, 0.45, -0.2],
        scale: 0.96,
        depth: "back",
        floatSpeed: 1.1,
        floatAmp: 0.032,
      },
      {
        modelPath: "/models/botanicals/vanilla-pod.glb",
        restPos: [0.06, -0.32, -0.26],
        hoverPos: [0.6, -0.54, -0.18],
        rotation: [0.2, -0.3, -1.1],
        scale: 1.0,
        depth: "back",
        floatSpeed: 0.85,
        floatAmp: 0.02,
      },
      {
        modelPath: "/models/botanicals/amber-resin.glb",
        restPos: [0.04, 0.16, -0.2],
        hoverPos: [0.58, 0.44, 0.16],
        rotation: [0.15, -0.25, 0.1],
        scale: 0.68,
        depth: "front",
        floatSpeed: 1.5,
        floatAmp: 0.04,
      },
    ],
  },
};
