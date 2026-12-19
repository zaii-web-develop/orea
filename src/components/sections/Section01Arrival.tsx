"use client";

import React, { useEffect, useState } from "react";
import { OreaMonogram, OreaWordmark } from "@/components/brand/OreaBrand";
import { useExperience } from "@/context/ExperienceContext";

const SESSION_KEY = "orea_arrival_seen_v2";

export function Section01Arrival() {
  const { reducedMotion } = useExperience();
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (reducedMotion) return;
    try {
      if (sessionStorage.getItem(SESSION_KEY)) return;
      setVisible(true);
      const t1 = setTimeout(() => setFading(true), 1450);
      const t2 = setTimeout(() => {
        setVisible(false);
        sessionStorage.setItem(SESSION_KEY, "1");
      }, 2050);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    } catch {
      return;
    }
  }, [reducedMotion]);

  if (!visible) return null;

  const dismiss = () => {
    setFading(true);
    setTimeout(() => {
      setVisible(false);
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // ignore
      }
    }, 350);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#14100E] text-[#F8F5EF] transition-opacity duration-500 ${
        fading ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      aria-label="ORÉA Arrival"
    >
      <div className="flex flex-col items-center gap-6">
        <div className="relative flex h-24 w-24 items-center justify-center">
          <div className="absolute inset-0 rounded-full border border-[#E89A32]/30 animate-ping" />
          <OreaMonogram className="h-16 w-16 text-[#E89A32]" />
        </div>
        <OreaWordmark className="h-7 w-auto text-[#F8F5EF]" />
        <p className="text-[10px] uppercase tracking-[0.34em] text-[#F8F5EF]/55">
          A world within a drop.
        </p>
      </div>

      <button
        type="button"
        onClick={dismiss}
        className="absolute bottom-8 right-8 text-[10px] uppercase tracking-[0.26em] text-[#F8F5EF]/55 transition-colors hover:text-[#F8F5EF]"
      >
        Skip →
      </button>
    </div>
  );
}
