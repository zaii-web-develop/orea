export interface OreaFlavour {
  id: string;
  number: string;
  name: string;
  price: number;
  liquidHex: string;
  labelHex: string;
  capHex: string;
  accentHex: string;
  tintLabel: string;
  tastingNotes: string[];
  tastingNotesLine: string;
  botanicalIngredients: {
    name: string;
    origin: string;
    role: string;
  }[];
  botanicalMark: string;
  batchNumber: string;
  volume: "330 ML";
  profile: string;
  defaultTilt: number;
  arcTilt: number;
  labelPath: string;
  bottleImagePath: string;
  modelPath: string;
  imagePath: string;
}

export const OREA_FLAVOURS: OreaFlavour[] = [
  {
    id: "citrus-nectar",
    number: "01",
    name: "Citrus Nectar",
    price: 24,
    liquidHex: "#E86A33",
    labelHex: "#8F2426",
    capHex: "#C98A6B",
    accentHex: "#8F2426",
    tintLabel: "Amber-Peach",
    tastingNotes: ["Blood Orange", "Neroli", "Wild Honey"],
    tastingNotesLine: "Blood Orange · Neroli · Wild Honey",
    botanicalIngredients: [
      { name: "Blood Orange", origin: "Mount Etna, Sicily", role: "Cold-pressed Tarocco zest" },
      { name: "Neroli Blossom", origin: "Grasse, Provence", role: "Delicate bitter orange flower" },
      { name: "Wild Honey", origin: "Highland Apiaries", role: "Raw unfiltered floral nectar" },
    ],
    botanicalMark: "Blood orange slice & olive leaf",
    batchNumber: "BATCH 042",
    volume: "330 ML",
    profile: "Bright · Sun-Pressed",
    defaultTilt: -8,
    arcTilt: -12,
    labelPath: "/images/orea/labels/citrus-nectar.png",
    bottleImagePath: "/images/orea/bottles/citrus-nectar.png",
    modelPath: "/models/orea-citrus-nectar.glb?v=4",
    imagePath: "/images/orea/bottles/citrus-nectar.png",
  },
  {
    id: "amber-ginger",
    number: "02",
    name: "Amber Ginger",
    price: 26,
    liquidHex: "#E09628",
    labelHex: "#B56E22",
    capHex: "#D4AF6A",
    accentHex: "#B56E22",
    tintLabel: "Golden Honey",
    tastingNotes: ["Smoked Ginger", "Turmeric", "Wild Honey"],
    tastingNotesLine: "Smoked Ginger · Turmeric · Wild Honey",
    botanicalIngredients: [
      { name: "Smoked Ginger", origin: "Oaxaca, Mexico", role: "Oak-charred heirloom root" },
      { name: "Golden Turmeric", origin: "Alleppey, Kerala", role: "Earthy sun-dried rhizome" },
      { name: "Wild Honey", origin: "Mountain Apiaries", role: "Warm raw buckwheat honey" },
    ],
    botanicalMark: "Sliced ginger root & blossom",
    batchNumber: "BATCH 043",
    volume: "330 ML",
    profile: "Spiced · Warm",
    defaultTilt: -5,
    arcTilt: -7,
    labelPath: "/images/orea/labels/amber-ginger.png",
    bottleImagePath: "/images/orea/bottles/amber-ginger.png",
    modelPath: "/models/orea-amber-ginger.glb?v=4",
    imagePath: "/images/orea/bottles/amber-ginger.png",
  },
  {
    id: "verdant-fig",
    number: "03",
    name: "Verdant Fig",
    price: 26,
    liquidHex: "#6DA343",
    labelHex: "#284730",
    capHex: "#B8BEC4",
    accentHex: "#284730",
    tintLabel: "Olive Fig",
    tastingNotes: ["Green Fig", "Bergamot", "Rosemary"],
    tastingNotesLine: "Green Fig · Bergamot · Rosemary",
    botanicalIngredients: [
      { name: "Green Fig", origin: "Aegean Coast", role: "Crisp fig leaf & young fruit" },
      { name: "Bergamot", origin: "Calabria, Italy", role: "Aromatic green citrus rind" },
      { name: "Rosemary", origin: "Dalmatian Hills", role: "Resinous highland needles" },
    ],
    botanicalMark: "Halved fig & rosemary sprig",
    batchNumber: "BATCH 044",
    volume: "330 ML",
    profile: "Herbaceous · Dry",
    defaultTilt: -2,
    arcTilt: -3,
    labelPath: "/images/orea/labels/verdant-fig.png",
    bottleImagePath: "/images/orea/bottles/verdant-fig.png",
    modelPath: "/models/orea-verdant-fig.glb?v=4",
    imagePath: "/images/orea/bottles/verdant-fig.png",
  },
  {
    id: "saffron-rose",
    number: "04",
    name: "Saffron Rose",
    price: 28,
    liquidHex: "#DF546E",
    labelHex: "#7D2B44",
    capHex: "#D99B8C",
    accentHex: "#7D2B44",
    tintLabel: "Rose Coral",
    tastingNotes: ["Kashmiri Saffron", "Damask Rose", "Hibiscus"],
    tastingNotesLine: "Kashmiri Saffron · Damask Rose · Hibiscus",
    botanicalIngredients: [
      { name: "Kashmiri Saffron", origin: "Pampore Highlands", role: "Hand-harvested crimson threads" },
      { name: "Damask Rose", origin: "Isparta Valley", role: "Steam-distilled morning petals" },
      { name: "Hibiscus", origin: "Nile Basin", role: "Tart ruby botanical calyx" },
    ],
    botanicalMark: "Rose petal & saffron strands",
    batchNumber: "BATCH 045",
    volume: "330 ML",
    profile: "Floral · Velvet",
    defaultTilt: 2,
    arcTilt: 3,
    labelPath: "/images/orea/labels/saffron-rose.png",
    bottleImagePath: "/images/orea/bottles/saffron-rose.png",
    modelPath: "/models/orea-saffron-rose.glb?v=4",
    imagePath: "/images/orea/bottles/saffron-rose.png",
  },
  {
    id: "velvet-iris",
    number: "05",
    name: "Velvet Iris",
    price: 28,
    liquidHex: "#855CC2",
    labelHex: "#2B234A",
    capHex: "#C8CDD6",
    accentHex: "#2B234A",
    tintLabel: "Amethyst Iris",
    tastingNotes: ["Orris Root", "Wild Lavender", "White Tea"],
    tastingNotesLine: "Orris Root · Wild Lavender · White Tea",
    botanicalIngredients: [
      { name: "Orris Root", origin: "Florence, Tuscany", role: "Aged powdery iris rhizome" },
      { name: "Wild Lavender", origin: "High Provence", role: "Aromatic alpine blossom" },
      { name: "Silver Needle Tea", origin: "Fujian Highlands", role: "Delicate silky botanical finish" },
    ],
    botanicalMark: "Iris blossom & lavender sprig",
    batchNumber: "BATCH 046",
    volume: "330 ML",
    profile: "Aromatic · Ethereal",
    defaultTilt: 5,
    arcTilt: 7,
    labelPath: "/images/orea/labels/velvet-iris.png",
    bottleImagePath: "/images/orea/bottles/velvet-iris.png",
    modelPath: "/models/orea-velvet-iris.glb?v=4",
    imagePath: "/images/orea/bottles/velvet-iris.png",
  },
  {
    id: "noir-cacao",
    number: "06",
    name: "Noir Cacao",
    price: 30,
    liquidHex: "#6E371B",
    labelHex: "#1F1512",
    capHex: "#4A423D",
    accentHex: "#1F1512",
    tintLabel: "Espresso Cacao",
    tastingNotes: ["Roasted Cacao", "Green Cardamom", "Vanilla Bean"],
    tastingNotesLine: "Roasted Cacao · Green Cardamom · Vanilla Bean",
    botanicalIngredients: [
      { name: "Roasted Cacao", origin: "Piura, Peru", role: "Slow-toasted criollo cacao husk" },
      { name: "Green Cardamom", origin: "Western Ghats", role: "Crushed aromatic emerald pods" },
      { name: "Vanilla Bean", origin: "Sava, Madagascar", role: "Cured whole bourbon pod" },
    ],
    botanicalMark: "Cacao pod & cardamom",
    batchNumber: "BATCH 047",
    volume: "330 ML",
    profile: "Deep · Digestif",
    defaultTilt: 8,
    arcTilt: 12,
    labelPath: "/images/orea/labels/noir-cacao.png",
    bottleImagePath: "/images/orea/bottles/noir-cacao.png",
    modelPath: "/models/orea-noir-cacao.glb?v=4",
    imagePath: "/images/orea/bottles/noir-cacao.png",
  },
];

export const DEFAULT_FLAVOUR = OREA_FLAVOURS[0];
