"use client";

import React, { createContext, useContext, useState, useMemo } from "react";
import { OREA_FLAVOURS, DEFAULT_FLAVOUR, type OreaFlavour } from "@/data/flavours";

interface FlavourContextValue {
  activeFlavour: OreaFlavour;
  activeIndex: number;
  setActiveFlavourById: (id: string) => void;
  setActiveFlavourByIndex: (index: number) => void;
}

const FlavourContext = createContext<FlavourContextValue | null>(null);

export function FlavourProvider({ children }: { children: React.ReactNode }) {
  const [activeIndex, setActiveIndex] = useState(0);

  const value = useMemo<FlavourContextValue>(
    () => ({
      activeFlavour: OREA_FLAVOURS[activeIndex] ?? DEFAULT_FLAVOUR,
      activeIndex,
      setActiveFlavourById: (id: string) => {
        const idx = OREA_FLAVOURS.findIndex((f) => f.id === id);
        if (idx !== -1) setActiveIndex(idx);
      },
      setActiveFlavourByIndex: (index: number) => {
        const clamped = ((index % OREA_FLAVOURS.length) + OREA_FLAVOURS.length) % OREA_FLAVOURS.length;
        setActiveIndex(clamped);
      },
    }),
    [activeIndex]
  );

  return (
    <FlavourContext.Provider value={value}>{children}</FlavourContext.Provider>
  );
}

export function useFlavour() {
  const ctx = useContext(FlavourContext);
  if (!ctx) {
    throw new Error("useFlavour must be used within a FlavourProvider");
  }
  return ctx;
}
