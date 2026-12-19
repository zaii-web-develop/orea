import { ParfumId } from "./parfumCollection";

export type NoteTier = "top" | "heart" | "base";

export interface FragranceWorldConfig {
  id: ParfumId;
  name: string;
  background: string;
  secondary: string;
  accent: string;
  isDark: boolean;
  headlineTop: string;
  headlineBottom: string;
  mistColor: string;
  rimLightColor: string;
  notes: {
    top: { label: string; ingredients: string; meshKind: "blossom" | "pod-zest" | "leaf" | "amber-crystal" | "wood" };
    heart: { label: string; ingredients: string; meshKind: "blossom" | "pod-zest" | "leaf" | "amber-crystal" | "wood" };
    base: { label: string; ingredients: string; meshKind: "blossom" | "pod-zest" | "leaf" | "amber-crystal" | "wood" };
  };
  botanicalColors: {
    blossomPetal: string;
    blossomCore: string;
    petalAccent: string;
    leaf: string;
    wood: string;
    resin: string;
    zest: string;
  };
}

export const FRAGRANCE_WORLDS: Record<ParfumId, FragranceWorldConfig> = {
  signature: {
    id: "signature",
    name: "ORÉA Signature",
    background: "#F3E8D5",
    secondary: "#D9B578",
    accent: "#B18A45",
    isDark: false,
    headlineTop: "Golden.",
    headlineBottom: "Timeless.",
    mistColor: "#F5D79A",
    rimLightColor: "#F4BD6C",
    notes: {
      top: { label: "TOP NOTES", ingredients: "Bergamot", meshKind: "pod-zest" },
      heart: { label: "HEART NOTES", ingredients: "Jasmine", meshKind: "blossom" },
      base: { label: "BASE NOTES", ingredients: "Amber & Sandalwood", meshKind: "amber-crystal" },
    },
    botanicalColors: {
      blossomPetal: "#FDFBF5",
      blossomCore: "#E4B248",
      petalAccent: "#FBF7EC",
      leaf: "#5D7242",
      wood: "#7B4E2B",
      resin: "#D98E2B",
      zest: "#D9A436",
    },
  },
  "rose-de-soie": {
    id: "rose-de-soie",
    name: "Rose de Soie",
    background: "#F7DFE2",
    secondary: "#D991A0",
    accent: "#A74E67",
    isDark: false,
    headlineTop: "Soft.",
    headlineBottom: "Unforgettable.",
    mistColor: "#F4C2CB",
    rimLightColor: "#E898A8",
    notes: {
      top: { label: "TOP NOTES", ingredients: "Lychee", meshKind: "amber-crystal" },
      heart: { label: "HEART NOTES", ingredients: "Rose & Peony", meshKind: "blossom" },
      base: { label: "BASE NOTES", ingredients: "Soft Musk", meshKind: "leaf" },
    },
    botanicalColors: {
      blossomPetal: "#E596A6",
      blossomCore: "#F4D1C8",
      petalAccent: "#D87C90",
      leaf: "#6E7D60",
      wood: "#8A5E56",
      resin: "#F2CCD1",
      zest: "#D88999",
    },
  },
  "oud-nocturne": {
    id: "oud-nocturne",
    name: "Oud Nocturne",
    background: "#17110F",
    secondary: "#3A2116",
    accent: "#CB9954",
    isDark: true,
    headlineTop: "Deep.",
    headlineBottom: "Magnetic.",
    mistColor: "#D9A45A",
    rimLightColor: "#D89A48",
    notes: {
      top: { label: "TOP NOTES", ingredients: "Saffron", meshKind: "pod-zest" },
      heart: { label: "HEART NOTES", ingredients: "Oud & Leather", meshKind: "wood" },
      base: { label: "BASE NOTES", ingredients: "Dark Amber", meshKind: "amber-crystal" },
    },
    botanicalColors: {
      blossomPetal: "#C98D46",
      blossomCore: "#8A2B18",
      petalAccent: "#B33B22",
      leaf: "#4A3A28",
      wood: "#3D2316",
      resin: "#9E4612",
      zest: "#C23B1E",
    },
  },
  "neroli-verde": {
    id: "neroli-verde",
    name: "Néroli Verde",
    background: "#E6EBD9",
    secondary: "#A9B58A",
    accent: "#52683F",
    isDark: false,
    headlineTop: "Fresh.",
    headlineBottom: "Alive.",
    mistColor: "#CFE0AC",
    rimLightColor: "#B7CF8A",
    notes: {
      top: { label: "TOP NOTES", ingredients: "Bergamot", meshKind: "pod-zest" },
      heart: { label: "HEART NOTES", ingredients: "Neroli", meshKind: "blossom" },
      base: { label: "BASE NOTES", ingredients: "Green Tea & Cedar", meshKind: "leaf" },
    },
    botanicalColors: {
      blossomPetal: "#FAFDF5",
      blossomCore: "#D9B84E",
      petalAccent: "#F2F7E9",
      leaf: "#4D6A35",
      wood: "#7B6144",
      resin: "#A4BF6D",
      zest: "#89A645",
    },
  },
  "iris-lunaire": {
    id: "iris-lunaire",
    name: "Iris Lunaire",
    background: "#EAE4F3",
    secondary: "#B5A4D7",
    accent: "#78629D",
    isDark: false,
    headlineTop: "Quiet.",
    headlineBottom: "Ethereal.",
    mistColor: "#D4C6EC",
    rimLightColor: "#BFA9E4",
    notes: {
      top: { label: "TOP NOTES", ingredients: "Lavender", meshKind: "leaf" },
      heart: { label: "HEART NOTES", ingredients: "Iris", meshKind: "blossom" },
      base: { label: "BASE NOTES", ingredients: "White Musk", meshKind: "amber-crystal" },
    },
    botanicalColors: {
      blossomPetal: "#A68ECF",
      blossomCore: "#EDE6F8",
      petalAccent: "#C5B4E3",
      leaf: "#7E789B",
      wood: "#685A7A",
      resin: "#DDD5EC",
      zest: "#967EC2",
    },
  },
  "sel-azur": {
    id: "sel-azur",
    name: "Sel Azur",
    background: "#DCEFF0",
    secondary: "#8BCDD8",
    accent: "#287A8B",
    isDark: false,
    headlineTop: "Wild.",
    headlineBottom: "Weightless.",
    mistColor: "#B4E4EC",
    rimLightColor: "#80C8D6",
    notes: {
      top: { label: "TOP NOTES", ingredients: "Sea Salt", meshKind: "amber-crystal" },
      heart: { label: "HEART NOTES", ingredients: "Bergamot", meshKind: "pod-zest" },
      base: { label: "BASE NOTES", ingredients: "Marine Woods", meshKind: "wood" },
    },
    botanicalColors: {
      blossomPetal: "#EFF9FA",
      blossomCore: "#82C6D2",
      petalAccent: "#D4F0F4",
      leaf: "#4A848E",
      wood: "#8A8276",
      resin: "#B8E8EE",
      zest: "#C9BA58",
    },
  },
  "vanille-ambree": {
    id: "vanille-ambree",
    name: "Vanille Ambrée",
    background: "#F5E9D2",
    secondary: "#DDB776",
    accent: "#A47737",
    isDark: false,
    headlineTop: "Warm.",
    headlineBottom: "Addictive.",
    mistColor: "#F4D9A6",
    rimLightColor: "#E8BC72",
    notes: {
      top: { label: "TOP NOTES", ingredients: "Vanilla Blossom", meshKind: "blossom" },
      heart: { label: "HEART NOTES", ingredients: "Vanilla", meshKind: "pod-zest" },
      base: { label: "BASE NOTES", ingredients: "Tonka & Amber", meshKind: "amber-crystal" },
    },
    botanicalColors: {
      blossomPetal: "#FAF3E4",
      blossomCore: "#D49B45",
      petalAccent: "#F2E6CE",
      leaf: "#6E744B",
      wood: "#4B2E1B",
      resin: "#C97D28",
      zest: "#4A2B18",
    },
  },
};
