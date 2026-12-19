export type FlavorId =
  | "citrus-sol"
  | "rose-bloom"
  | "verde-mist"
  | "noir-berry"
  | "luna-white";

export interface BotanicalNote {
  id: string;
  name: string;
  origin: string;
  role: string;
  description: string;
  color: string;
  orbitRadius: number;
  orbitAngle: number;
  orbitY: number;
}

export interface FlavorConcept {
  id: FlavorId;
  index: string;
  name: string;
  subtitle: string;
  tagline: string;
  conceptNote: string;
  volume: string;
  price: number;
  accent: string;
  accentDeep: string;
  surfaceBg: string;
  surfaceTint: string;
  inkColor: string;
  isDarkTheme: boolean;
  liquid: {
    color: string;
    attenuationColor: string;
    attenuationDistance: number;
    emissive: string;
    roughness: number;
    ior: number;
  };
  cap: {
    label: string;
    color: string;
    metalness: number;
    roughness: number;
  };
  labelStyle: {
    ink: string;
    foil: string;
    bandColor: string;
  };
  environment: string;
  ingredients: BotanicalNote[];
  tastingProfile: {
    aroma: string;
    palate: string;
    finish: string;
  };
  studioStill: string;
}

export const OREA_COLLECTION: FlavorConcept[] = [
  {
    id: "citrus-sol",
    index: "01",
    name: "Citrus Sol",
    subtitle: "Blood Orange · Citrus Peel · Bergamot",
    tagline: "Warm Mediterranean light captured in golden amber.",
    conceptNote: "Proposed botanical concept · Small-batch studio edition",
    volume: "500 ml",
    price: 42,
    accent: "#E89A32",
    accentDeep: "#A55B14",
    surfaceBg: "#F8F5EF",
    surfaceTint: "#EFE5D4",
    inkColor: "#211814",
    isDarkTheme: false,
    liquid: {
      color: "#E89A32",
      attenuationColor: "#C85A0E",
      attenuationDistance: 0.72,
      emissive: "#5E2A04",
      roughness: 0.04,
      ior: 1.34,
    },
    cap: {
      label: "Brushed Champagne Gold",
      color: "#D4B176",
      metalness: 0.94,
      roughness: 0.24,
    },
    labelStyle: {
      ink: "#211814",
      foil: "#C99A5B",
      bandColor: "#FBF7F0",
    },
    environment: "Warm Mediterranean sunlight, ivory stone, golden reflections.",
    ingredients: [
      {
        id: "blood-orange",
        name: "Blood Orange",
        origin: "Sicilian Groves",
        role: "Heart Note",
        description: "Sun-ripened crimson segments bringing luminous bittersweet depth.",
        color: "#D44924",
        orbitRadius: 2.05,
        orbitAngle: 0.3,
        orbitY: 0.65,
      },
      {
        id: "citrus-peel",
        name: "Candied Citrus Peel",
        origin: "Amalfi Coast",
        role: "Aromatic Zest",
        description: "Cold-pressed essential oils yielding bright, crisp top aromatics.",
        color: "#E89A32",
        orbitRadius: 2.2,
        orbitAngle: 2.4,
        orbitY: -0.15,
      },
      {
        id: "bergamot",
        name: "Calabrian Bergamot",
        origin: "Southern Italy",
        role: "Finishing Lift",
        description: "Delicate floral-citrus tension that lingers cleanly on the finish.",
        color: "#A4B24A",
        orbitRadius: 1.95,
        orbitAngle: 4.5,
        orbitY: -0.7,
      },
    ],
    tastingProfile: {
      aroma: "Freshly expressed blood orange zest and warm bergamot blossom.",
      palate: "Layered amber citrus with balanced bittersweet clarity.",
      finish: "Crisp, sun-warmed peel with mineral precision.",
    },
    studioStill: "/products/citrus-sol.webp",
  },
  {
    id: "rose-bloom",
    index: "02",
    name: "Rosé Bloom",
    subtitle: "Rose · Lychee · Hibiscus",
    tagline: "Delicate blush botanicals suspended in satin light.",
    conceptNote: "Proposed botanical concept · Small-batch studio edition",
    volume: "500 ml",
    price: 44,
    accent: "#D88498",
    accentDeep: "#9C465C",
    surfaceBg: "#F7EFF0",
    surfaceTint: "#EFE0E3",
    inkColor: "#26171B",
    isDarkTheme: false,
    liquid: {
      color: "#E08CA0",
      attenuationColor: "#B34B67",
      attenuationDistance: 0.85,
      emissive: "#4D1727",
      roughness: 0.04,
      ior: 1.34,
    },
    cap: {
      label: "Satin Rose Copper",
      color: "#C78671",
      metalness: 0.93,
      roughness: 0.25,
    },
    labelStyle: {
      ink: "#2B181D",
      foil: "#C78671",
      bandColor: "#FCF6F7",
    },
    environment: "Soft rose petals, satin textures and pink limestone.",
    ingredients: [
      {
        id: "damask-rose",
        name: "Damask Rose",
        origin: "Highland Petals",
        role: "Floral Core",
        description: "Velvet petal infusion harvested at first morning light.",
        color: "#D88498",
        orbitRadius: 2.05,
        orbitAngle: 0.5,
        orbitY: 0.7,
      },
      {
        id: "lychee",
        name: "White Lychee",
        origin: "Orchard Harvest",
        role: "Silky Body",
        description: "Translucent orchard sweetness with delicate aromatic lift.",
        color: "#F0C8C8",
        orbitRadius: 2.25,
        orbitAngle: 2.6,
        orbitY: -0.05,
      },
      {
        id: "hibiscus",
        name: "Crimson Hibiscus",
        origin: "Botanical Calyx",
        role: "Dry Structure",
        description: "Tart ruby calyx notes providing graceful dry balance.",
        color: "#9C2C46",
        orbitRadius: 1.9,
        orbitAngle: 4.7,
        orbitY: -0.68,
      },
    ],
    tastingProfile: {
      aroma: "Freshly cut rose petals and translucent lychee mist.",
      palate: "Silky, weightless floral fruit with soft limestone minerality.",
      finish: "Dry hibiscus tension with an airy, lingering perfume.",
    },
    studioStill: "/products/rose-bloom.webp",
  },
  {
    id: "verde-mist",
    index: "03",
    name: "Verde Mist",
    subtitle: "Green Citrus · Mint · Botanical Leaves",
    tagline: "Morning dew and crushed garden leaves in cool glass.",
    conceptNote: "Proposed botanical concept · Small-batch studio edition",
    volume: "500 ml",
    price: 42,
    accent: "#829B5B",
    accentDeep: "#4A612C",
    surfaceBg: "#F2F4EE",
    surfaceTint: "#E3E8DC",
    inkColor: "#1B2216",
    isDarkTheme: false,
    liquid: {
      color: "#8EA964",
      attenuationColor: "#4E6E2B",
      attenuationDistance: 0.78,
      emissive: "#1E300D",
      roughness: 0.04,
      ior: 1.34,
    },
    cap: {
      label: "Muted Botanical Metal",
      color: "#8E967E",
      metalness: 0.9,
      roughness: 0.28,
    },
    labelStyle: {
      ink: "#1B2216",
      foil: "#8E967E",
      bandColor: "#F6F8F3",
    },
    environment: "Morning dew, green glass and natural foliage.",
    ingredients: [
      {
        id: "green-citrus",
        name: "Green Mandarin",
        origin: "Early Harvest",
        role: "Crisp Opening",
        description: "Unripe coastal citrus pressed for vivid, electric freshness.",
        color: "#829B5B",
        orbitRadius: 2.0,
        orbitAngle: 0.4,
        orbitY: 0.62,
      },
      {
        id: "garden-mint",
        name: "Crushed Garden Mint",
        origin: "Alpine Terrace",
        role: "Cool Heart",
        description: "Brisk herbal clarity with clean cooling aromatics.",
        color: "#4B7E52",
        orbitRadius: 2.2,
        orbitAngle: 2.5,
        orbitY: -0.1,
      },
      {
        id: "botanical-leaves",
        name: "Fig & Verbena Leaf",
        origin: "Mediterranean Garden",
        role: "Green Depth",
        description: "Verdant leaf infusion anchoring the blend with dry elegance.",
        color: "#5C6D43",
        orbitRadius: 1.95,
        orbitAngle: 4.6,
        orbitY: -0.65,
      },
    ],
    tastingProfile: {
      aroma: "Dew-covered verbena leaf, green mandarin skin, and fresh mint.",
      palate: "Crisp, herbaceous clarity with zero heaviness.",
      finish: "Clean botanical snap with lingering green citrus.",
    },
    studioStill: "/products/verde-mist.webp",
  },
  {
    id: "noir-berry",
    index: "04",
    name: "Noir Berry",
    subtitle: "Blackberry · Blackcurrant · Dark Cherry",
    tagline: "Velvet ruby depths framed by dramatic shadow.",
    conceptNote: "Proposed botanical concept · Small-batch studio edition",
    volume: "500 ml",
    price: 46,
    accent: "#9E3B5B",
    accentDeep: "#72243E",
    surfaceBg: "#161214",
    surfaceTint: "#231A1E",
    inkColor: "#F8F5EF",
    isDarkTheme: true,
    liquid: {
      color: "#7E1F3F",
      attenuationColor: "#3D0A1B",
      attenuationDistance: 0.55,
      emissive: "#2B0713",
      roughness: 0.035,
      ior: 1.35,
    },
    cap: {
      label: "Dark Brushed Titanium",
      color: "#4A4548",
      metalness: 0.95,
      roughness: 0.22,
    },
    labelStyle: {
      ink: "#F8F5EF",
      foil: "#C9A5A8",
      bandColor: "#1D1619",
    },
    environment: "Dark reflective stone, dramatic berry highlights and deep shadows.",
    ingredients: [
      {
        id: "blackberry",
        name: "Wild Blackberry",
        origin: "Woodland Hedgerows",
        role: "Velvet Core",
        description: "Deep bramble fruit macerated slowly for rich ruby saturation.",
        color: "#43182B",
        orbitRadius: 2.05,
        orbitAngle: 0.2,
        orbitY: 0.65,
      },
      {
        id: "blackcurrant",
        name: "Noir Blackcurrant",
        origin: "Burgundy Slopes",
        role: "Tannic Structure",
        description: "Focused dark berry acidity with aristocratic spine.",
        color: "#72243E",
        orbitRadius: 2.25,
        orbitAngle: 2.35,
        orbitY: -0.12,
      },
      {
        id: "dark-cherry",
        name: "Morello Dark Cherry",
        origin: "Orchard Reserve",
        role: "Lingering Depth",
        description: "Stone-fruit warmth adding luminous garnet highlights.",
        color: "#8F2234",
        orbitRadius: 1.95,
        orbitAngle: 4.5,
        orbitY: -0.65,
      },
    ],
    tastingProfile: {
      aroma: "Crushed blackcurrant bud, wild bramble, and dark cherry skin.",
      palate: "Structured, glossy ruby nectar with layered dark fruit.",
      finish: "Long, dry, wine-like poise.",
    },
    studioStill: "/products/noir-berry.webp",
  },
  {
    id: "luna-white",
    index: "05",
    name: "Luna White",
    subtitle: "White Peach · Elderflower · Pear",
    tagline: "Pale champagne clarity illuminated by diffused pearl light.",
    conceptNote: "Proposed botanical concept · Small-batch studio edition",
    volume: "500 ml",
    price: 44,
    accent: "#C9B488",
    accentDeep: "#8E7A52",
    surfaceBg: "#FAF8F4",
    surfaceTint: "#EFECE4",
    inkColor: "#24221F",
    isDarkTheme: false,
    liquid: {
      color: "#E4D8B8",
      attenuationColor: "#BCA77B",
      attenuationDistance: 0.95,
      emissive: "#473F2B",
      roughness: 0.035,
      ior: 1.335,
    },
    cap: {
      label: "Pearl Brushed Silver",
      color: "#D8D6D0",
      metalness: 0.95,
      roughness: 0.2,
    },
    labelStyle: {
      ink: "#24221F",
      foil: "#B8A98A",
      bandColor: "#FDFBF8",
    },
    environment: "Pearl stone, translucent white flowers and bright diffused light.",
    ingredients: [
      {
        id: "white-peach",
        name: "White Peach",
        origin: "Summer Orchards",
        role: "Luminous Heart",
        description: "Delicate stone-fruit nectar with airy, translucent texture.",
        color: "#ECCAB4",
        orbitRadius: 2.05,
        orbitAngle: 0.35,
        orbitY: 0.68,
      },
      {
        id: "elderflower",
        name: "Wild Elderflower",
        origin: "Meadow Blossoms",
        role: "Aromatic Veil",
        description: "Feathery white blossoms lending crystalline floral lift.",
        color: "#F3EBD6",
        orbitRadius: 2.22,
        orbitAngle: 2.5,
        orbitY: -0.08,
      },
      {
        id: "orchard-pear",
        name: "Crisp Williams Pear",
        origin: "Valley Groves",
        role: "Clean Finish",
        description: "Refined orchard crispness that resolves in pure clarity.",
        color: "#D7C9A7",
        orbitRadius: 1.95,
        orbitAngle: 4.6,
        orbitY: -0.68,
      },
    ],
    tastingProfile: {
      aroma: "White peach blossom, fresh pear skin, and wild elderflower.",
      palate: "Crystalline, champagne-pale delicacy with silk-fine balance.",
      finish: "Weightless, luminous, and remarkably clean.",
    },
    studioStill: "/products/luna-white.webp",
  },
];

export const FLAVOR_BY_ID: Record<FlavorId, FlavorConcept> =
  OREA_COLLECTION.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<FlavorId, FlavorConcept>
  );

export interface AnatomyCallout {
  id: string;
  meshName: string;
  code: string;
  title: string;
  material: string;
  detail: string;
  anchorLocal: [number, number, number];
  side: "left" | "right";
  cardYPercent: number;
}

export const BOTTLE_ANATOMY_CALLOUTS: AnatomyCallout[] = [
  {
    id: "cap",
    meshName: "Bottle_Cap",
    code: "01",
    title: "Machined Metal Cap",
    material: "Precision-fluted alloy · Internal liner",
    detail: "Weighted brushed metal closure with micro-beveled crown and acoustic-dampened liner.",
    anchorLocal: [0.0, 2.35, 0.0],
    side: "right",
    cardYPercent: 18,
  },
  {
    id: "neck-seal",
    meshName: "Bottle_Seal",
    code: "02",
    title: "Neck & Tamper Collar",
    material: "Glass threads · Matte collar",
    detail: "Continuous helical glass threads paired with a flush matte botanical collar.",
    anchorLocal: [0.0, 1.48, 0.0],
    side: "left",
    cardYPercent: 32,
  },
  {
    id: "vessel",
    meshName: "Bottle_Body",
    code: "03",
    title: "Architectural Crystal Vessel",
    material: "Sculpted faceted shoulders · 1.52 IOR",
    detail: "Custom-blown high-clarity glass with subtle faceted shoulders engineered to catch vertical studio light.",
    anchorLocal: [0.68, 0.42, 0.1],
    side: "right",
    cardYPercent: 48,
  },
  {
    id: "nectar",
    meshName: "Bottle_Liquid",
    code: "04",
    title: "Refractive Botanical Nectar",
    material: "Curved meniscus · Optical absorption",
    detail: "Suspended inside the true internal glass cavity with depth-driven amber transmission.",
    anchorLocal: [-0.55, -0.35, 0.1],
    side: "left",
    cardYPercent: 64,
  },
  {
    id: "base",
    meshName: "Bottle_BaseDetail",
    code: "05",
    title: "Thick Optical Base",
    material: "Weighted crystal punt · Engraved ring",
    detail: "Deep refractive crystal floor designed to project warm caustic reflections onto stone.",
    anchorLocal: [0.0, -1.72, 0.0],
    side: "right",
    cardYPercent: 80,
  },
];

export interface MacroChapter {
  id: string;
  index: string;
  title: string;
  headline: string;
  caption: string;
  image: string;
  metric: string;
}

export const MACRO_CHAPTERS: MacroChapter[] = [
  {
    id: "glass",
    index: "01",
    title: "The glass",
    headline: "Architectural crystal, sculpted for light.",
    caption:
      "Every shoulder facet is calibrated to bend vertical studio illumination into clean, uninterrupted optical lines.",
    image: "/macro/macro-01-glass.webp",
    metric: "1.52 IOR · Extra-Flint Crystal",
  },
  {
    id: "signature",
    index: "02",
    title: "The signature",
    headline: "Direct-on-glass ceramic & foil precision.",
    caption:
      "Minimalist typographic printing sits flush against the glass wall, balancing tactile matte ink with subtle metallic reflection.",
    image: "/macro/macro-02-signature.webp",
    metric: "Ceramic Ink · Micro-Emboss",
  },
  {
    id: "finish",
    index: "03",
    title: "The finish",
    headline: "Weighted metal, brushed by hand.",
    caption:
      "Machined flutes and a precision-chamfered crown turn the simple gesture of unsealing into a tactile ritual.",
    image: "/macro/macro-03-finish.webp",
    metric: "36-Flute Brushed Closure",
  },
  {
    id: "nectar",
    index: "04",
    title: "The nectar",
    headline: "Color born from depth, never opacity.",
    caption:
      "Golden amber, blush rose, verdant leaf, dark ruby, and pale champagne — each liquid shifts with the angle of light.",
    image: "/macro/macro-04-nectar.webp",
    metric: "True Internal Cavity · 500 ml",
  },
  {
    id: "drop",
    index: "05",
    title: "The drop",
    headline: "A world within a single bead of dew.",
    caption:
      "Microscopic chilled condensation gathers along the curved glass shoulder, refracting the surrounding studio.",
    image: "/macro/macro-05-drop.webp",
    metric: "Chilled Serve · 6°C – 8°C",
  },
];

export interface LifestyleScene {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  caption: string;
  image: string;
  maskShape: "arch" | "pill" | "editorial" | "wide";
}

export const LIFESTYLE_SCENES: LifestyleScene[] = [
  {
    id: "scene-a",
    code: "SCENE A · MORNING LIGHT",
    title: "Warm stone, first sun.",
    subtitle: "Architectural travertine and long Mediterranean shadows.",
    caption:
      "Set on honed limestone as low morning light travels through the crystal base, projecting golden caustics across the table.",
    image: "/lifestyle/scene-a-morning.webp",
    maskShape: "arch",
  },
  {
    id: "scene-b",
    code: "SCENE B · THE POUR",
    title: "Clarity in motion.",
    subtitle: "Chilled nectar meeting cut crystal.",
    caption:
      "A clean, unbroken ribbon of botanical nectar poured over a single hand-carved sphere of clear ice.",
    image: "/lifestyle/scene-b-pour.webp",
    maskShape: "editorial",
  },
  {
    id: "scene-c",
    code: "SCENE C · GOLDEN HOUR",
    title: "Table ritual at dusk.",
    subtitle: "Quiet luxury shared as the light softens.",
    caption:
      "Five distinct botanical silhouettes arranged in sculptural harmony — an unhurried aperitivo moment.",
    image: "/lifestyle/scene-c-golden-hour.webp",
    maskShape: "pill",
  },
  {
    id: "scene-d",
    code: "SCENE D · NOCTURNE",
    title: "After dark, distilled.",
    subtitle: "Velvet shadow and razor-sharp rim reflections.",
    caption:
      "Noir Berry and Citrus Sol framed against dark obsidian stone, where every edge catches a single thread of light.",
    image: "/lifestyle/scene-d-nocturne.webp",
    maskShape: "wide",
  },
];
