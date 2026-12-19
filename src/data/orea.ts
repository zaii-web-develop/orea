export interface OreaElixir {
  id: string;
  number: string;
  name: string;
  price: number;
  volume: string;
  profile: string;
  notes: string;
  swatchHex: string;
  bottleTint: string;
  defaultTilt: number;
}

export const OREA_ELIXIRS: OreaElixir[] = [
  {
    id: "citrus-nectar",
    number: "01",
    name: "Citrus Nectar",
    price: 24,
    volume: "250ml",
    profile: "Bright · Sun-Pressed",
    notes: "Sicilian Blood Orange, Yuzu Zest & Bitter Gentian",
    swatchHex: "#E87A34",
    bottleTint: "#E87A34",
    defaultTilt: -8,
  },
  {
    id: "amber-ginger",
    number: "02",
    name: "Amber Ginger",
    price: 26,
    volume: "250ml",
    profile: "Spiced · Warm",
    notes: "Charred Heirloom Ginger, Wild Honey & Green Cardamom",
    swatchHex: "#C97A2B",
    bottleTint: "#C97A2B",
    defaultTilt: -4,
  },
  {
    id: "verdant-fig",
    number: "03",
    name: "Verdant Fig",
    price: 26,
    volume: "250ml",
    profile: "Herbaceous · Dry",
    notes: "Sun-Warmed Fig Leaf, Calabrian Bergamot & White Tea",
    swatchHex: "#7A824C",
    bottleTint: "#8C8244",
    defaultTilt: 0,
  },
  {
    id: "saffron-rose",
    number: "04",
    name: "Saffron Rose",
    price: 28,
    volume: "250ml",
    profile: "Floral · Velvet",
    notes: "Kashmiri Saffron Thread, Damask Rosewater & Pink Pepper",
    swatchHex: "#B84A44",
    bottleTint: "#B84A44",
    defaultTilt: 4,
  },
  {
    id: "noir-cacao",
    number: "05",
    name: "Noir Cacao",
    price: 28,
    volume: "250ml",
    profile: "Deep · Digestif",
    notes: "Roasted Cacao Husk, Smoked Vanilla Bean & Chinotto",
    swatchHex: "#5A1F2A",
    bottleTint: "#6E2A2E",
    defaultTilt: 8,
  },
];

export const POUR_NOTES = [
  {
    num: "01",
    title: "Cold-Pressed",
    desc: "Whole citrus rinds and roots pressed at 12°C to lock volatile aromatics without heat bitterness.",
  },
  {
    num: "02",
    title: "Zero-Proof",
    desc: "Complex aperitif structure with zero alcohol and zero refined cane sugar—crafted for modern rituals.",
  },
  {
    num: "03",
    title: "Small-Batch",
    desc: "Macerated in stoneware vessels in numbered runs of 600 bottles and sealed in architectural crystal.",
  },
];

export const EXPLODED_INGREDIENTS = [
  {
    num: "01",
    name: "Blood Orange",
    origin: "Mount Etna, Sicily",
    detail: "Cold-pressed Tarocco zest for luminous citrus oil top notes.",
    side: "left" as const,
    topPct: "22%",
  },
  {
    num: "02",
    name: "Kashmiri Saffron",
    origin: "Pampore Highlands",
    detail: "Hand-harvested crimson stigmas steeped for 48 hours.",
    side: "right" as const,
    topPct: "28%",
  },
  {
    num: "03",
    name: "Green Fig",
    origin: "Aegean Coast",
    detail: "Verdant fig leaf & sap for crisp botanical tannin structure.",
    side: "left" as const,
    topPct: "64%",
  },
  {
    num: "04",
    name: "Wild Honey",
    origin: "Highland Apiaries",
    detail: "Unfiltered raw blossom nectar balancing natural bitterness.",
    side: "right" as const,
    topPct: "68%",
  },
];
