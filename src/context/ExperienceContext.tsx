"use client";

import React, {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  useMemo,
} from "react";
import {
  FlavorId,
  FlavorConcept,
  FLAVOR_BY_ID,
} from "@/data/products/oreaCollection";

export type ChapterId =
  | "hero"
  | "flow"
  | "universe"
  | "anatomy"
  | "orbit"
  | "velocity"
  | "pour"
  | "macro"
  | "builder"
  | "lifestyle"
  | "shop"
  | "finale";

export interface LiveExperienceState {
  activeChapter: ChapterId;
  heroProgress: number;
  flowProgress: number;
  anatomyProgress: number;
  anatomyExplode: number;
  orbitProgress: number;
  velocityProgress: number;
  /** Atomic visibility flag: true only in chapters driven by the persistent 3D bottle */
  showPersistentBottle: boolean;
  /** Target bottle transform in persistent 3D stage */
  targetPos: [number, number, number];
  targetRot: [number, number, number];
  targetScale: number;
  capLift: number;
}

interface ExperienceContextValue {
  activeFlavorId: FlavorId;
  activeFlavor: FlavorConcept;
  setActiveFlavorId: (id: FlavorId) => void;
  activeChapter: ChapterId;
  setActiveChapter: (ch: ChapterId) => void;
  reducedMotion: boolean;
  navDark: boolean;
  stateRef: React.MutableRefObject<LiveExperienceState>;
}

const ExperienceContext = createContext<ExperienceContextValue | null>(null);

const DARK_CHAPTERS = new Set<ChapterId>(["anatomy", "velocity", "finale"]);

export function ExperienceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [activeFlavorId, setActiveFlavorId] = useState<FlavorId>("citrus-sol");
  const [activeChapter, setActiveChapter] = useState<ChapterId>("hero");
  const [reducedMotion, setReducedMotion] = useState(false);

  const stateRef = useRef<LiveExperienceState>({
    activeChapter: "hero",
    heroProgress: 0,
    flowProgress: 0,
    anatomyProgress: 0,
    anatomyExplode: 0,
    orbitProgress: 0,
    velocityProgress: 0,
    showPersistentBottle: true,
    targetPos: [0, -1.48, 0],
    targetRot: [0.02, -0.18, 0],
    targetScale: 0.92,
    capLift: 0.18,
  });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const activeFlavor = FLAVOR_BY_ID[activeFlavorId];

  const navDark =
    DARK_CHAPTERS.has(activeChapter) ||
    (activeChapter === "universe" && activeFlavor.isDarkTheme);

  const value = useMemo(
    () => ({
      activeFlavorId,
      activeFlavor,
      setActiveFlavorId,
      activeChapter,
      setActiveChapter,
      reducedMotion,
      navDark,
      stateRef,
    }),
    [activeFlavorId, activeFlavor, activeChapter, reducedMotion, navDark]
  );

  return (
    <ExperienceContext.Provider value={value}>
      {children}
    </ExperienceContext.Provider>
  );
}

export function useExperience() {
  const ctx = useContext(ExperienceContext);
  if (!ctx) {
    throw new Error("useExperience must be used within an ExperienceProvider");
  }
  return ctx;
}
