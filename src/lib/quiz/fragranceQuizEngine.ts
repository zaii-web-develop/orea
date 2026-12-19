import {
  COLLECTION_GALLERY_ORDER,
  ParfumDefinition,
  ParfumId,
  getParfumById,
} from "@/data/products/parfumCollection";
import { ABOUT_ASSETS, FRAGRANCE_ASSETS } from "@/lib/assets/assetManifest";

export type QuizQuestionId = "escape" | "personality" | "scent" | "moment";

export interface QuizOption {
  id: string;
  label: string;
  subtitle: string;
  image: string;
  atmosphereBg: string;
  isDark?: boolean;
  /** Normalized 0..1 affinity weights per fragrance ID */
  weights: Partial<Record<ParfumId, number>>;
  /** Short phrase used to compose the authentic personalized explanation */
  reasonPhrase: string;
}

export interface QuizQuestion {
  id: QuizQuestionId;
  indexLabel: string;
  eyebrow: string;
  title: string;
  /** Scoring weight (sums to 1.00 across 4 questions) */
  weight: number;
  options: QuizOption[];
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "escape",
    indexLabel: "01 / 04",
    eyebrow: "YOUR PERFECT ESCAPE",
    title: "Where would you rather be?",
    weight: 0.2,
    options: [
      {
        id: "mediterranean",
        label: "A Mediterranean coastline",
        subtitle: "Turquoise sea · White architecture · Fresh ocean air",
        image: FRAGRANCE_ASSETS["sel-azur"].campaignFashion,
        atmosphereBg: "#EBF2F4",
        weights: { "sel-azur": 1.0, "neroli-verde": 0.72 },
        reasonPhrase: "sunlit coastal horizons",
      },
      {
        id: "garden",
        label: "A garden in full bloom",
        subtitle: "Rose petals · Fresh jasmine · Soft sunlight",
        image: FRAGRANCE_ASSETS["rose-de-soie"].campaignFashion,
        atmosphereBg: "#F7ECEE",
        weights: { "rose-de-soie": 1.0, "iris-lunaire": 0.76 },
        reasonPhrase: "blooming floral gardens",
      },
      {
        id: "midnight-city",
        label: "A city after midnight",
        subtitle: "Dark architecture · Warm amber light · Quiet intrigue",
        image: FRAGRANCE_ASSETS["oud-nocturne"].campaignFashion,
        atmosphereBg: "#211618",
        isDark: true,
        weights: { "oud-nocturne": 1.0, signature: 0.65 },
        reasonPhrase: "after-midnight urban atmospheres",
      },
      {
        id: "sunlit-villa",
        label: "A sunlit countryside villa",
        subtitle: "Natural linen · Warm stone · Golden afternoon light",
        image: FRAGRANCE_ASSETS.signature.campaignFashion,
        atmosphereBg: "#F4EDE2",
        weights: { signature: 1.0, "vanille-ambree": 0.85 },
        reasonPhrase: "warm golden-hour sanctuaries",
      },
    ],
  },
  {
    id: "personality",
    indexLabel: "02 / 04",
    eyebrow: "YOUR PRESENCE",
    title: "How do you want to feel?",
    weight: 0.25,
    options: [
      {
        id: "confident",
        label: "Confident",
        subtitle: "Radiant · Architectural · Effortlessly assured",
        image: ABOUT_ASSETS.signatureSanctuary,
        atmosphereBg: "#F3EAE0",
        weights: { signature: 1.0, "oud-nocturne": 0.7 },
        reasonPhrase: "an assured, luminous presence",
      },
      {
        id: "romantic",
        label: "Romantic",
        subtitle: "Velvety · Intimate · Softly memorable",
        image: FRAGRANCE_ASSETS["rose-de-soie"].campaignProduct,
        atmosphereBg: "#F6E7EA",
        weights: { "rose-de-soie": 1.0, "vanille-ambree": 0.65, "iris-lunaire": 0.62 },
        reasonPhrase: "soft, enveloping romance",
      },
      {
        id: "mysterious",
        label: "Mysterious",
        subtitle: "Nocturnal · Enigmatic · Deeply resonant",
        image: FRAGRANCE_ASSETS["iris-lunaire"].campaignFashion,
        atmosphereBg: "#241D2B",
        isDark: true,
        weights: { "iris-lunaire": 1.0, "oud-nocturne": 0.88 },
        reasonPhrase: "quiet nocturnal allure",
      },
      {
        id: "refreshing",
        label: "Refreshing",
        subtitle: "Crisp · Sun-washed · Weightless clarity",
        image: FRAGRANCE_ASSETS["neroli-verde"].campaignFashion,
        atmosphereBg: "#EDF2EC",
        weights: { "neroli-verde": 1.0, "sel-azur": 0.9 },
        reasonPhrase: "crisp botanical clarity",
      },
    ],
  },
  {
    id: "scent",
    indexLabel: "03 / 04",
    eyebrow: "YOUR SCENT PREFERENCE",
    title: "Which notes draw you closer?",
    weight: 0.35,
    options: [
      {
        id: "white-flowers",
        label: "White flowers and soft petals",
        subtitle: "Centifolia rose · Orris butter · Luminous jasmine",
        image: ABOUT_ASSETS.jasmine,
        atmosphereBg: "#F6F0EC",
        weights: { "rose-de-soie": 0.96, "iris-lunaire": 0.94, signature: 0.35 },
        reasonPhrase: "delicate petals and luminous florals",
      },
      {
        id: "citrus-green",
        label: "Fresh citrus and green leaves",
        subtitle: "Bitter orange blossom · Bergamot mist · Sea salt",
        image: FRAGRANCE_ASSETS["neroli-verde"].campaignProduct,
        atmosphereBg: "#ECF2EB",
        weights: { "neroli-verde": 1.0, "sel-azur": 0.92 },
        reasonPhrase: "bright citrus and verdant leaves",
      },
      {
        id: "dark-woods",
        label: "Dark woods and warm amber",
        subtitle: "Smoked oud · Saffron · Golden sandalwood",
        image: FRAGRANCE_ASSETS["oud-nocturne"].campaignProduct,
        atmosphereBg: "#231714",
        isDark: true,
        weights: { "oud-nocturne": 1.0, signature: 0.72 },
        reasonPhrase: "smoked woods and warm amber resin",
      },
      {
        id: "creamy-vanilla",
        label: "Creamy vanilla and soft musk",
        subtitle: "Madagascar vanilla · Labdanum · Cashmere warmth",
        image: FRAGRANCE_ASSETS["vanille-ambree"].campaignProduct,
        atmosphereBg: "#F4ECE0",
        weights: { "vanille-ambree": 1.0, signature: 0.62 },
        reasonPhrase: "creamy Madagascar vanilla and warm musk",
      },
    ],
  },
  {
    id: "moment",
    indexLabel: "04 / 04",
    eyebrow: "YOUR MOMENT",
    title: "When will you wear it?",
    weight: 0.2,
    options: [
      {
        id: "everyday",
        label: "Everyday moments",
        subtitle: "Effortless elegance from morning light to dusk",
        image: ABOUT_ASSETS.processStillLife,
        atmosphereBg: "#F5F1E9",
        weights: { "neroli-verde": 0.95, signature: 0.92, "iris-lunaire": 0.55 },
        reasonPhrase: "effortless everyday rituals",
      },
      {
        id: "special-evening",
        label: "A special evening",
        subtitle: "Candlelit rooms, silk, and lingering depth",
        image: FRAGRANCE_ASSETS["vanille-ambree"].campaignFashion,
        atmosphereBg: "#241715",
        isDark: true,
        weights: { "oud-nocturne": 0.96, "vanille-ambree": 0.92, signature: 0.5 },
        reasonPhrase: "unforgettable evening occasions",
      },
      {
        id: "romantic-occasion",
        label: "A romantic occasion",
        subtitle: "Close, velvety, and quietly unforgettable",
        image: FRAGRANCE_ASSETS["iris-lunaire"].campaignProduct,
        atmosphereBg: "#F5EAEF",
        weights: { "rose-de-soie": 0.98, "iris-lunaire": 0.95 },
        reasonPhrase: "intimate romantic moments",
      },
      {
        id: "summer-escape",
        label: "A summer escape",
        subtitle: "Open air, salt-kissed skin, and coastal sun",
        image: FRAGRANCE_ASSETS["sel-azur"].campaignProduct,
        atmosphereBg: "#EAF2F4",
        weights: { "sel-azur": 1.0, "neroli-verde": 0.85 },
        reasonPhrase: "sun-drenched summer escapes",
      },
    ],
  },
];

export type QuizAnswers = Partial<Record<QuizQuestionId, string>>;

export interface QuizRecommendationResult {
  bestMatch: ParfumDefinition;
  alternatives: [ParfumDefinition, ParfumDefinition];
  explanation: string;
}

/**
 * Deterministic weighted fragrance recommendation engine.
 * Tie-breaking: primary Q3 scent affinity -> canonical gallery order.
 */
export function computeQuizRecommendation(
  answers: QuizAnswers
): QuizRecommendationResult {
  const scores: Record<ParfumId, number> = {
    signature: 0,
    "rose-de-soie": 0,
    "oud-nocturne": 0,
    "neroli-verde": 0,
    "iris-lunaire": 0,
    "sel-azur": 0,
    "vanille-ambree": 0,
  };

  const scentTieBreak: Record<ParfumId, number> = {
    signature: 0,
    "rose-de-soie": 0,
    "oud-nocturne": 0,
    "neroli-verde": 0,
    "iris-lunaire": 0,
    "sel-azur": 0,
    "vanille-ambree": 0,
  };

  const chosenOptions: Partial<Record<QuizQuestionId, QuizOption>> = {};

  for (const q of QUIZ_QUESTIONS) {
    const optId = answers[q.id];
    const opt = q.options.find((o) => o.id === optId);
    if (!opt) continue;
    chosenOptions[q.id] = opt;

    for (const [fragId, affinity] of Object.entries(opt.weights)) {
      const id = fragId as ParfumId;
      scores[id] += (affinity ?? 0) * q.weight;
      if (q.id === "scent") {
        scentTieBreak[id] = affinity ?? 0;
      }
    }
  }

  const ranked = [...COLLECTION_GALLERY_ORDER].sort((a, b) => {
    const diff = scores[b] - scores[a];
    if (Math.abs(diff) > 1e-6) return diff;
    const scentDiff = scentTieBreak[b] - scentTieBreak[a];
    if (Math.abs(scentDiff) > 1e-6) return scentDiff;
    return COLLECTION_GALLERY_ORDER.indexOf(a) - COLLECTION_GALLERY_ORDER.indexOf(b);
  });

  const bestMatch = getParfumById(ranked[0]);
  const alt1 = getParfumById(ranked[1]);
  const alt2 = getParfumById(ranked[2]);

  const scentPhrase =
    chosenOptions.scent?.reasonPhrase ?? "refined botanical accords";
  const momentPhrase =
    chosenOptions.moment?.reasonPhrase ?? "memorable moments";
  const feelingPhrase =
    chosenOptions.personality?.reasonPhrase ?? "quiet elegance";

  const explanation = `Your affinity for ${scentPhrase}, paired with ${feelingPhrase} for ${momentPhrase}, makes ${bestMatch.name} a natural match.`;

  return {
    bestMatch,
    alternatives: [alt1, alt2],
    explanation,
  };
}
