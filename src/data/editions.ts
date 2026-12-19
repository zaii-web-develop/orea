export interface Edition {
  id: string;
  number: string;
  name: string;
  shortName: string;
  watermark: string;
  price: number;
  volume: string;
  batch: string;
  origin: string;
  notes: string[];
  description: string;
  glassColor: string;
  lightColor: string;
  capColor: string;
  accentHex: string;
}

export const EDITIONS: Edition[] = [
  {
    id: "blood-orange-thyme",
    number: "01",
    name: "Blood Orange & Thyme",
    shortName: "Blood Orange",
    watermark: "BLOOD ORANGE",
    price: 18,
    volume: "330ml",
    batch: "042",
    origin: "Sicily & Provence",
    notes: ["Tarocco Citrus", "Wild Lemon Thyme", "Bitter Gentian"],
    description:
      "Cold-pressed Sicilian blood orange peel macerated for 72 hours with highland lemon thyme and a crisp botanical mineral finish.",
    glassColor: "#C85519",
    lightColor: "#FF784E",
    capColor: "#C8A878",
    accentHex: "#B83227",
  },
  {
    id: "smoked-ginger-honey",
    number: "02",
    name: "Smoked Ginger & Honey",
    shortName: "Smoked Ginger",
    watermark: "SMOKED GINGER",
    price: 19,
    volume: "330ml",
    batch: "043",
    origin: "Oaxaca & Kyoto",
    notes: ["Charred Root Ginger", "Buckwheat Honey", "Black Cardamom"],
    description:
      "Oak-smoked heirloom ginger steeped slowly with raw mountain wildflower honey, toasted coriander seed, and crushed cardamom pods.",
    glassColor: "#B86A1A",
    lightColor: "#F5B856",
    capColor: "#C29C64",
    accentHex: "#9C5A1E",
  },
  {
    id: "wild-bergamot-fig",
    number: "03",
    name: "Wild Bergamot & Fig",
    shortName: "Bergamot & Fig",
    watermark: "BERGAMOT FIG",
    price: 21,
    volume: "330ml",
    batch: "044",
    origin: "Calabria & Aegean",
    notes: ["Green Bergamot Rind", "Sun-Warmed Fig Leaf", "White Pepper"],
    description:
      "Aromatic Calabrian bergamot zest balanced by verdant Mediterranean fig leaf and a dry, lingering herbaceous structure.",
    glassColor: "#8E5220",
    lightColor: "#DEC694",
    capColor: "#C2AA8A",
    accentHex: "#6B5738",
  },
];

export const EXTRA_PRODUCTS = {
  tastingBox: {
    id: "discovery-tasting-box",
    name: "Discovery Tasting Box (3 × 330ml)",
    price: 52,
    subtitle: "All three seasonal editions in archival linen casing",
  },
  seasonalReserve: {
    id: "seasonal-reserve-042",
    name: "Seasonal Reserve — Autumn No. 04",
    price: 34,
    subtitle: "750ml numbered cellar bottle, 400 produced",
  },
};

export interface CraftStep {
  index: string;
  eyebrow: string;
  title: string;
  body: string;
  metricLabel: string;
  metricValue: string;
}

export const CRAFT_STEPS: CraftStep[] = [
  {
    index: "01",
    eyebrow: "FIRST EXTRACTION",
    title: "Botanical Extraction",
    body: "Whole citrus rinds, wild herbs, and toasted roots are hand-sorted at dawn and pressed at ambient cellar temperatures to preserve volatile aromatics without thermal bitterness.",
    metricLabel: "Extraction Temp",
    metricValue: "14°C Ambient",
  },
  {
    index: "02",
    eyebrow: "72-HOUR INFUSION",
    title: "Cold Maceration",
    body: "Each botanical distillate rests for three days in dark stoneware vessels with filtered spring water, allowing layered bitter-sweet complexity to develop naturally without refined sugars.",
    metricLabel: "Resting Window",
    metricValue: "72 Hours",
  },
  {
    index: "03",
    eyebrow: "ARCHIVAL FINISH",
    title: "Small-Batch Bottling",
    body: "Filled into custom UV-protective amber apothecary glass, sealed with a brushed champagne-bronze crown cap, and wrapped in tactile cotton-rag paper stamped with its batch number.",
    metricLabel: "Batch Yield",
    metricValue: "450 Bottles",
  },
];
