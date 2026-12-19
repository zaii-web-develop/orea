import { ParfumId } from "@/data/products/parfumCollection";

export interface CustomerReview {
  id: string;
  customerName: string;
  fragranceId: ParfumId;
  review: string;
  rating: number;
  date?: string;
  location?: string;
  avatar?: string;
  verifiedPurchase?: boolean;
  approved: boolean;
}

export interface ReviewAtmosphere {
  bgGlow: string;
  accent: string;
}

export const REVIEW_ATMOSPHERES: Record<ParfumId, ReviewAtmosphere> = {
  signature: {
    bgGlow:
      "radial-gradient(ellipse 70% 60% at 50% 42%, rgba(199, 152, 78, 0.22) 0%, rgba(49, 14, 23, 0) 70%)",
    accent: "#CDAF76",
  },
  "rose-de-soie": {
    bgGlow:
      "radial-gradient(ellipse 70% 60% at 50% 42%, rgba(186, 102, 124, 0.24) 0%, rgba(49, 14, 23, 0) 70%)",
    accent: "#DCA0B0",
  },
  "oud-nocturne": {
    bgGlow:
      "radial-gradient(ellipse 70% 60% at 50% 42%, rgba(180, 132, 68, 0.20) 0%, rgba(28, 12, 10, 0) 70%)",
    accent: "#C8A46A",
  },
  "neroli-verde": {
    bgGlow:
      "radial-gradient(ellipse 70% 60% at 50% 42%, rgba(92, 134, 84, 0.20) 0%, rgba(49, 14, 23, 0) 70%)",
    accent: "#A8C08B",
  },
  "iris-lunaire": {
    bgGlow:
      "radial-gradient(ellipse 70% 60% at 50% 42%, rgba(138, 114, 178, 0.22) 0%, rgba(49, 14, 23, 0) 70%)",
    accent: "#C2B2DC",
  },
  "sel-azur": {
    bgGlow:
      "radial-gradient(ellipse 70% 60% at 50% 42%, rgba(64, 146, 166, 0.22) 0%, rgba(49, 14, 23, 0) 70%)",
    accent: "#90CDD6",
  },
  "vanille-ambree": {
    bgGlow:
      "radial-gradient(ellipse 70% 60% at 50% 42%, rgba(212, 164, 96, 0.22) 0%, rgba(49, 14, 23, 0) 70%)",
    accent: "#DFBE86",
  },
};

export const REVIEWS_ENDPOINT =
  process.env.NEXT_PUBLIC_REVIEWS_ENDPOINT?.trim() || "";
