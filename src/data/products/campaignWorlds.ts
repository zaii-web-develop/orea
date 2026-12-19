import { ParfumId } from "./parfumCollection";

export interface CampaignWorld {
  id: ParfumId;
  name: string;
  location: string;
  headlineTop: string;
  headlineBottom: string;
  feelingCaption: string;
  placeCaption: string;
  surfaceBg: string;
  accent: string;
  isDark: boolean;
  images: {
    fashion: string;
    environment: string;
    detail: string;
    product: string;
  };
}

export const CAMPAIGN_WORLDS: Record<ParfumId, CampaignWorld> = {
  signature: {
    id: "signature",
    name: "ORÉA Signature",
    location: "Villa Mediterranea · Late Afternoon",
    headlineTop: "Golden hours.",
    headlineBottom: "Lasting memories.",
    placeCaption: "Warm limestone architecture bathed in late-afternoon Mediterranean light.",
    feelingCaption: "Sunlight passing across ivory linen and freshly opened jasmine.",
    surfaceBg: "#F3E8D5",
    accent: "#B18A45",
    isDark: false,
    images: {
      fashion: "/campaigns/signature/fashion.webp",
      environment: "/campaigns/signature/environment.webp",
      detail: "/campaigns/signature/detail.webp",
      product: "/about/signature-sanctuary.webp",
    },
  },
  "rose-de-soie": {
    id: "rose-de-soie",
    name: "Rose de Soie",
    location: "Paris · Early Morning",
    headlineTop: "Softness",
    headlineBottom: "in motion.",
    placeCaption: "A quiet Parisian apartment waking to diffused morning light.",
    feelingCaption: "Blush silk drifting softly over rose marble and fresh petals.",
    surfaceBg: "#F7DFE2",
    accent: "#A74E67",
    isDark: false,
    images: {
      fashion: "/campaigns/rose-de-soie/fashion.webp",
      environment: "/campaigns/rose-de-soie/environment.webp",
      detail: "/campaigns/rose-de-soie/detail.webp",
      product: "/campaigns/rose-de-soie/product.webp",
    },
  },
  "oud-nocturne": {
    id: "oud-nocturne",
    name: "Oud Nocturne",
    location: "Midnight Suite · After Hours",
    headlineTop: "After",
    headlineBottom: "midnight.",
    placeCaption: "Dark walnut, polished obsidian, and warm architectural shadow.",
    feelingCaption: "Amber reflections gliding slowly across smoked wood and leather.",
    surfaceBg: "#17110F",
    accent: "#CB9954",
    isDark: true,
    images: {
      fashion: "/campaigns/oud-nocturne/fashion.webp",
      environment: "/campaigns/oud-nocturne/environment.webp",
      detail: "/campaigns/oud-nocturne/detail.webp",
      product: "/campaigns/oud-nocturne/product.webp",
    },
  },
  "neroli-verde": {
    id: "neroli-verde",
    name: "Néroli Verde",
    location: "Citrus Terrace · First Light",
    headlineTop: "A breath",
    headlineBottom: "of nature.",
    placeCaption: "Pale limestone walls framing a sunlit Mediterranean citrus grove.",
    feelingCaption: "Morning dew resting on white neroli blossoms and crushed leaves.",
    surfaceBg: "#E6EBD9",
    accent: "#52683F",
    isDark: false,
    images: {
      fashion: "/campaigns/neroli-verde/fashion.webp",
      environment: "/campaigns/neroli-verde/environment.webp",
      detail: "/campaigns/neroli-verde/detail.webp",
      product: "/campaigns/neroli-verde/product.webp",
    },
  },
  "iris-lunaire": {
    id: "iris-lunaire",
    name: "Iris Lunaire",
    location: "Lavender Garden · Twilight",
    headlineTop: "Meet me",
    headlineBottom: "in moonlight.",
    placeCaption: "Contemporary stone geometry dissolving into pale lilac evening air.",
    feelingCaption: "Silvery iris petals suspended in quiet, pearlescent twilight.",
    surfaceBg: "#EAE4F3",
    accent: "#78629D",
    isDark: false,
    images: {
      fashion: "/campaigns/iris-lunaire/fashion.webp",
      environment: "/campaigns/iris-lunaire/environment.webp",
      detail: "/campaigns/iris-lunaire/detail.webp",
      product: "/campaigns/iris-lunaire/product.webp",
    },
  },
  "sel-azur": {
    id: "sel-azur",
    name: "Sel Azur",
    location: "Open Sea · High Sun",
    headlineTop: "Beyond",
    headlineBottom: "the horizon.",
    placeCaption: "White architectural deck lines overlooking luminous turquoise water.",
    feelingCaption: "Refracted ocean caustics dancing across salt-warmed linen and glass.",
    surfaceBg: "#DCEFF0",
    accent: "#287A8B",
    isDark: false,
    images: {
      fashion: "/campaigns/sel-azur/fashion.webp",
      environment: "/campaigns/sel-azur/environment.webp",
      detail: "/campaigns/sel-azur/detail.webp",
      product: "/campaigns/sel-azur/product.webp",
    },
  },
  "vanille-ambree": {
    id: "vanille-ambree",
    name: "Vanille Ambrée",
    location: "Ivory Villa · Sunset",
    headlineTop: "Stay",
    headlineBottom: "a little longer.",
    placeCaption: "Minimalist ivory stone bathed in the final warmth of sunset.",
    feelingCaption: "Creamy textiles, vanilla blossoms, and golden-hour amber shadows.",
    surfaceBg: "#F5E9D2",
    accent: "#A47737",
    isDark: false,
    images: {
      fashion: "/campaigns/vanille-ambree/fashion.webp",
      environment: "/campaigns/vanille-ambree/environment.webp",
      detail: "/campaigns/vanille-ambree/detail.webp",
      product: "/campaigns/vanille-ambree/product.webp",
    },
  },
};
