import { ParfumId } from "@/data/products/parfumCollection";

export interface FragranceAssetEntry {
  id: ParfumId;
  mainImage: string;
  thumbnail: string;
  campaignFashion: string;
  campaignProduct: string;
  campaignEnvironment: string;
  campaignDetail: string;
  glbModel: string;
  fallbackImage: string;
}

export const BRAND_ASSETS = {
  logoDark: "/brand/orea-logo-dark.svg",
  logoLight: "/brand/orea-logo-light.svg",
  monogram: "/brand/orea-monogram.svg",
  wordmark: "/brand/orea-wordmark.svg",
  brandMark: "/brand/brand-mark.svg",
  favicon: "/brand/favicon.svg",
} as const;

export const GIFTING_ASSETS = {
  giftBoxGlb: "/models/gifting/orea-giftbox.glb",
  ribbonGlb: "/models/gifting/orea-ribbon.glb",
  giftCardGlb: "/models/gifting/orea-giftcard.glb",
} as const;

export const ABOUT_ASSETS = {
  liquidWordmarkGlb: "/models/about/orea-liquid-wordmark.glb",
  crystalMonogramGlb: "/models/about/orea-crystal-monogram.glb",
  goldenDropletGlb: "/models/about/golden-droplet.glb",
  signatureSanctuary: "/about/signature-sanctuary.webp",
  jasmine: "/about/jasmine.webp",
  oreaStillLife: "/about/orea-still-life.webp",
  processStillLife: "/about/process-still-life.webp",
  goldDetail: "/about/gold-detail.webp",
  fragranceDrop: "/about/fragrance-drop.webp",
  sevenExpressionsDesktop: "/about/seven-expressions-desktop.webp",
  sevenExpressionsMobile: "/about/seven-expressions-mobile.webp",
} as const;

export const FRAGRANCE_ASSETS: Record<ParfumId, FragranceAssetEntry> = {
  signature: {
    id: "signature",
    mainImage: "/collection/signature.webp",
    thumbnail: "/collection/signature.webp",
    campaignFashion: "/campaigns/signature/fashion.webp",
    campaignProduct: "/about/signature-sanctuary.webp",
    campaignEnvironment: "/campaigns/signature/environment.webp",
    campaignDetail: "/campaigns/signature/detail.webp",
    glbModel: "/models/orea-signature.glb",
    fallbackImage: "/collection/signature.webp",
  },
  "rose-de-soie": {
    id: "rose-de-soie",
    mainImage: "/collection/rose-de-soie.webp",
    thumbnail: "/collection/rose-de-soie.webp",
    campaignFashion: "/campaigns/rose-de-soie/fashion.webp",
    campaignProduct: "/campaigns/rose-de-soie/product.webp",
    campaignEnvironment: "/campaigns/rose-de-soie/environment.webp",
    campaignDetail: "/campaigns/rose-de-soie/detail.webp",
    glbModel: "/models/perfumes/rose-de-soie.glb",
    fallbackImage: "/collection/rose-de-soie.webp",
  },
  "oud-nocturne": {
    id: "oud-nocturne",
    mainImage: "/collection/oud-nocturne.webp",
    thumbnail: "/collection/oud-nocturne.webp",
    campaignFashion: "/campaigns/oud-nocturne/fashion.webp",
    campaignProduct: "/campaigns/oud-nocturne/product.webp",
    campaignEnvironment: "/campaigns/oud-nocturne/environment.webp",
    campaignDetail: "/campaigns/oud-nocturne/detail.webp",
    glbModel: "/models/perfumes/oud-nocturne.glb",
    fallbackImage: "/collection/oud-nocturne.webp",
  },
  "neroli-verde": {
    id: "neroli-verde",
    mainImage: "/collection/neroli-verde.webp",
    thumbnail: "/collection/neroli-verde.webp",
    campaignFashion: "/campaigns/neroli-verde/fashion.webp",
    campaignProduct: "/campaigns/neroli-verde/product.webp",
    campaignEnvironment: "/campaigns/neroli-verde/environment.webp",
    campaignDetail: "/campaigns/neroli-verde/detail.webp",
    glbModel: "/models/perfumes/neroli-verde.glb",
    fallbackImage: "/collection/neroli-verde.webp",
  },
  "iris-lunaire": {
    id: "iris-lunaire",
    mainImage: "/collection/iris-lunaire.webp",
    thumbnail: "/collection/iris-lunaire.webp",
    campaignFashion: "/campaigns/iris-lunaire/fashion.webp",
    campaignProduct: "/campaigns/iris-lunaire/product.webp",
    campaignEnvironment: "/campaigns/iris-lunaire/environment.webp",
    campaignDetail: "/campaigns/iris-lunaire/detail.webp",
    glbModel: "/models/perfumes/iris-lunaire.glb",
    fallbackImage: "/collection/iris-lunaire.webp",
  },
  "sel-azur": {
    id: "sel-azur",
    mainImage: "/collection/sel-azur.webp",
    thumbnail: "/collection/sel-azur.webp",
    campaignFashion: "/campaigns/sel-azur/fashion.webp",
    campaignProduct: "/campaigns/sel-azur/product.webp",
    campaignEnvironment: "/campaigns/sel-azur/environment.webp",
    campaignDetail: "/campaigns/sel-azur/detail.webp",
    glbModel: "/models/perfumes/sel-azur.glb",
    fallbackImage: "/collection/sel-azur.webp",
  },
  "vanille-ambree": {
    id: "vanille-ambree",
    mainImage: "/collection/vanille-ambree.webp",
    thumbnail: "/collection/vanille-ambree.webp",
    campaignFashion: "/campaigns/vanille-ambree/fashion.webp",
    campaignProduct: "/campaigns/vanille-ambree/product.webp",
    campaignEnvironment: "/campaigns/vanille-ambree/environment.webp",
    campaignDetail: "/campaigns/vanille-ambree/detail.webp",
    glbModel: "/models/perfumes/vanille-ambree.glb",
    fallbackImage: "/collection/vanille-ambree.webp",
  },
};

export function getFragranceAssets(id: ParfumId): FragranceAssetEntry {
  return FRAGRANCE_ASSETS[id] ?? FRAGRANCE_ASSETS.signature;
}
