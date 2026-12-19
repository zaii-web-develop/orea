export type ParfumId =
  | "signature"
  | "iris-lunaire"
  | "sel-azur"
  | "vanille-ambree"
  | "oud-nocturne"
  | "neroli-verde"
  | "rose-de-soie";

export type FragranceCategory = "Amber" | "Floral" | "Woody" | "Fresh";

export const FRAGRANCE_CATEGORIES: readonly ("All" | FragranceCategory)[] = [
  "All",
  "Floral",
  "Woody",
  "Fresh",
  "Amber",
] as const;

export interface ParfumVariant {
  volume: "30 ml" | "50 ml" | "100 ml";
  /** Editable concept boutique pricing */
  price: number;
  sku: string;
}

export interface ParfumMaterialPalette {
  glassTint: string;
  liquidColor: string;
  liquidAttenuation: string;
  liquidEmissive: string;
  capColor: string;
  capMetalness: number;
  capRoughness: number;
  mirrorColor: string;
  inkColor: string;
}

export interface ParfumDefinition {
  id: ParfumId;
  /** Index along the 7-slot circular arc (0 = center Signature) */
  arcIndex: number;
  /** Display number 01..07 */
  displayNumber: string;
  name: string;
  notes: string;
  category: FragranceCategory;
  price: number;
  volume: string;
  /** null for Signature in Section 03 — reuses mounted AnatomyBottle */
  modelPath: string | null;
  /** Dedicated realtime GLB for Section 06 interactive hover & detail inspection */
  shopModelPath: string;
  /** Camera-matched Cycles 4:5 transparent gallery still */
  galleryImage: string;
  /** Product Detail Experience background tone */
  detailBg: string;
  isDarkDetail: boolean;
  /** Concise editorial fragrance description */
  description: string;
  variants: ParfumVariant[];
  /** Stagger delay order when entering during Phase 04 (0 = center, 1 = inner, 2 = middle, 3 = outer) */
  staggerRing: 0 | 1 | 2 | 3;
  palette: ParfumMaterialPalette;
}

/**
 * Curated gallery order for Section 06 (4 on first row, 3 centered on second row):
 * Row 1: ORÉA Signature, Rose de Soie, Oud Nocturne, Néroli Verde
 * Row 2: Iris Lunaire, Sel Azur, Vanille Ambrée
 */
export const COLLECTION_GALLERY_ORDER: readonly ParfumId[] = [
  "signature",
  "rose-de-soie",
  "oud-nocturne",
  "neroli-verde",
  "iris-lunaire",
  "sel-azur",
  "vanille-ambree",
] as const;

/**
 * Exact 7-bottle orbital order matching specification:
 * Left Outer: Oud Nocturne (-3) | Left Middle: Néroli Verde (-2) | Left Inner: Rose de Soie (-1)
 * Center: ORÉA Signature (0)
 * Right Inner: Iris Lunaire (+1) | Right Middle: Sel Azur (+2) | Right Outer: Vanille Ambrée (+3)
 */
export const PARFUM_COLLECTION: ParfumDefinition[] = [
  {
    id: "signature",
    arcIndex: 0,
    displayNumber: "01",
    name: "ORÉA Signature",
    notes: "Amber · Jasmine · Sandalwood",
    category: "Amber",
    price: 240,
    volume: "100 ml",
    modelPath: null,
    shopModelPath: "/models/orea-signature.glb",
    galleryImage: "/collection/signature.webp",
    detailBg: "#F5EBDD",
    isDarkDetail: false,
    description:
      "Sun-drenched Mediterranean bergamot melts into luminous white jasmine and golden amber resin, grounded by creamy Mysore sandalwood.",
    variants: [
      { volume: "30 ml", price: 115, sku: "OREA-SIG-030" },
      { volume: "50 ml", price: 165, sku: "OREA-SIG-050" },
      { volume: "100 ml", price: 240, sku: "OREA-SIG-100" },
    ],
    staggerRing: 0,
    palette: {
      glassTint: "#fffefb",
      liquidColor: "#e4a13c",
      liquidAttenuation: "#c66c14",
      liquidEmissive: "#6e3608",
      capColor: "#dfba78",
      capMetalness: 0.92,
      capRoughness: 0.27,
      mirrorColor: "#e5c282",
      inkColor: "#171412",
    },
  },
  {
    id: "iris-lunaire",
    arcIndex: 1,
    displayNumber: "02",
    name: "Iris Lunaire",
    notes: "Orris Butter · White Violet · Silver Musk",
    category: "Floral",
    price: 255,
    volume: "100 ml",
    modelPath: "/models/perfumes/iris-lunaire.glb",
    shopModelPath: "/models/perfumes/iris-lunaire.glb",
    galleryImage: "/collection/iris-lunaire.webp",
    detailBg: "#EFEAF6",
    isDarkDetail: false,
    description:
      "Cool highland lavender opens onto velvety Florentine orris butter and translucent white musk, suspended like twilight mist over stone.",
    variants: [
      { volume: "30 ml", price: 120, sku: "OREA-IRL-030" },
      { volume: "50 ml", price: 175, sku: "OREA-IRL-050" },
      { volume: "100 ml", price: 255, sku: "OREA-IRL-100" },
    ],
    staggerRing: 1,
    palette: {
      glassTint: "#faf7ff",
      liquidColor: "#bfa7d8",
      liquidAttenuation: "#8264a8",
      liquidEmissive: "#3b2554",
      capColor: "#ebe6ee",
      capMetalness: 0.18,
      capRoughness: 0.14,
      mirrorColor: "#dcdbe2",
      inkColor: "#1d1824",
    },
  },
  {
    id: "sel-azur",
    arcIndex: 2,
    displayNumber: "03",
    name: "Sel Azur",
    notes: "Sea Salt · Bergamot Mist · Driftwood",
    category: "Fresh",
    price: 235,
    volume: "100 ml",
    modelPath: "/models/perfumes/sel-azur.glb",
    shopModelPath: "/models/perfumes/sel-azur.glb",
    galleryImage: "/collection/sel-azur.webp",
    detailBg: "#E4F2F3",
    isDarkDetail: false,
    description:
      "Crisp mineral sea spray and cold-pressed Calabrian bergamot drift across sun-bleached coastal cedar for an effortless marine clarity.",
    variants: [
      { volume: "30 ml", price: 110, sku: "OREA-SLA-030" },
      { volume: "50 ml", price: 160, sku: "OREA-SLA-050" },
      { volume: "100 ml", price: 235, sku: "OREA-SLA-100" },
    ],
    staggerRing: 2,
    palette: {
      glassTint: "#f2fbfc",
      liquidColor: "#7dc7cf",
      liquidAttenuation: "#368a96",
      liquidEmissive: "#12424a",
      capColor: "#d9dfe3",
      capMetalness: 0.96,
      capRoughness: 0.16,
      mirrorColor: "#e4eaee",
      inkColor: "#142226",
    },
  },
  {
    id: "vanille-ambree",
    arcIndex: 3,
    displayNumber: "04",
    name: "Vanille Ambrée",
    notes: "Madagascar Vanilla · Labdanum · Benzoin",
    category: "Amber",
    price: 260,
    volume: "100 ml",
    modelPath: "/models/perfumes/vanille-ambree.glb",
    shopModelPath: "/models/perfumes/vanille-ambree.glb",
    galleryImage: "/collection/vanille-ambree.webp",
    detailBg: "#F5ECDB",
    isDarkDetail: false,
    description:
      "Cured Bourbon vanilla pods steeped in roasted tonka bean and golden labdanum resin, leaving an intimate, luminous skin-warm trail.",
    variants: [
      { volume: "30 ml", price: 125, sku: "OREA-VNA-030" },
      { volume: "50 ml", price: 180, sku: "OREA-VNA-050" },
      { volume: "100 ml", price: 260, sku: "OREA-VNA-100" },
    ],
    staggerRing: 3,
    palette: {
      glassTint: "#fffcf6",
      liquidColor: "#d9923b",
      liquidAttenuation: "#9c4e12",
      liquidEmissive: "#522506",
      capColor: "#efe7d8",
      capMetalness: 0.08,
      capRoughness: 0.44,
      mirrorColor: "#e0bb79",
      inkColor: "#241911",
    },
  },
  {
    id: "oud-nocturne",
    arcIndex: 4,
    displayNumber: "05",
    name: "Oud Nocturne",
    notes: "Smoked Oud · Saffron · Dark Resin",
    category: "Woody",
    price: 290,
    volume: "100 ml",
    modelPath: "/models/perfumes/oud-nocturne.glb",
    shopModelPath: "/models/perfumes/oud-nocturne.glb",
    galleryImage: "/collection/oud-nocturne.webp",
    detailBg: "#211816",
    isDarkDetail: true,
    description:
      "Incandescent crimson saffron ignites aged smoked agarwood and supple dark leather, settling into a magnetic nocturnal amber.",
    variants: [
      { volume: "30 ml", price: 140, sku: "OREA-OUD-030" },
      { volume: "50 ml", price: 205, sku: "OREA-OUD-050" },
      { volume: "100 ml", price: 290, sku: "OREA-OUD-100" },
    ],
    staggerRing: 3,
    palette: {
      glassTint: "#f4ede6",
      liquidColor: "#63280f",
      liquidAttenuation: "#2b0d04",
      liquidEmissive: "#240a03",
      capColor: "#1d1a19",
      capMetalness: 0.65,
      capRoughness: 0.22,
      mirrorColor: "#d8ae62",
      inkColor: "#e6c580",
    },
  },
  {
    id: "neroli-verde",
    arcIndex: 5,
    displayNumber: "06",
    name: "Néroli Verde",
    notes: "Bitter Orange Blossom · Petitgrain · Vetiver",
    category: "Fresh",
    price: 235,
    volume: "100 ml",
    modelPath: "/models/perfumes/neroli-verde.glb",
    shopModelPath: "/models/perfumes/neroli-verde.glb",
    galleryImage: "/collection/neroli-verde.webp",
    detailBg: "#EAF0E2",
    isDarkDetail: false,
    description:
      "Dew-covered bitter orange blossoms and crushed petitgrain leaves brighten a crisp green tea and white cedar botanical heart.",
    variants: [
      { volume: "30 ml", price: 110, sku: "OREA-NRV-030" },
      { volume: "50 ml", price: 160, sku: "OREA-NRV-050" },
      { volume: "100 ml", price: 235, sku: "OREA-NRV-100" },
    ],
    staggerRing: 2,
    palette: {
      glassTint: "#f7faf2",
      liquidColor: "#a9be6b",
      liquidAttenuation: "#657d2c",
      liquidEmissive: "#2b3810",
      capColor: "#d7b670",
      capMetalness: 0.92,
      capRoughness: 0.24,
      mirrorColor: "#e2c27f",
      inkColor: "#1d2214",
    },
  },
  {
    id: "rose-de-soie",
    arcIndex: 6,
    displayNumber: "07",
    name: "Rose de Soie",
    notes: "Centifolia Rose · Lychee Veil · Cashmere Musk",
    category: "Floral",
    price: 250,
    volume: "100 ml",
    modelPath: "/models/perfumes/rose-de-soie.glb",
    shopModelPath: "/models/perfumes/rose-de-soie.glb",
    galleryImage: "/collection/rose-de-soie.webp",
    detailBg: "#F7E5E8",
    isDarkDetail: false,
    description:
      "Grasse Centifolia rose petals and translucent lychee veil unfurl over soft peony and weightless cashmere musk.",
    variants: [
      { volume: "30 ml", price: 120, sku: "OREA-RDS-030" },
      { volume: "50 ml", price: 170, sku: "OREA-RDS-050" },
      { volume: "100 ml", price: 250, sku: "OREA-RDS-100" },
    ],
    staggerRing: 1,
    palette: {
      glassTint: "#fff7f8",
      liquidColor: "#e29aa4",
      liquidAttenuation: "#b55868",
      liquidEmissive: "#5c212c",
      capColor: "#d99d88",
      capMetalness: 0.94,
      capRoughness: 0.22,
      mirrorColor: "#e3ab96",
      inkColor: "#26161a",
    },
  },
];

export function getParfumById(id: ParfumId): ParfumDefinition {
  return PARFUM_COLLECTION.find((p) => p.id === id) ?? PARFUM_COLLECTION[0];
}

/**
 * Signed wrapped angular delta in [-3.5, +3.5] for 7 items on a circular track.
 */
export function wrapArcDelta(arcIndex: number, progress: number, count = 7): number {
  let d = (arcIndex - progress) % count;
  if (d > count / 2) d -= count;
  if (d < -count / 2) d += count;
  return d;
}
