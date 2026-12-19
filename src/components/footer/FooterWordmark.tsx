"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface FooterWordmarkProps {
  reducedMotion?: boolean;
}

const LETTERS = ["O", "R", "É", "A"] as const;

/**
 * Monumental centered ORÉA wordmark spanning ~90vw.
 * Preserves the exact Cormorant Garamond serif brand typography and crisp É accent.
 * Staggered bottom-masked letter reveal (O → R → É → A, 1.35s, stagger 0.08s, power4.out).
 */
export function FooterWordmark({ reducedMotion = false }: FooterWordmarkProps) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || reducedMotion) return;

    const ctx = gsap.context(() => {
      const chars = el.querySelectorAll("[data-wordmark-char]");
      if (chars.length === 0) return;

      gsap.fromTo(
        chars,
        { yPercent: 112, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.4,
          stagger: 0.08,
          ease: "power4.out",
          scrollTrigger: {
            id: "orea-footer-wordmark",
            refreshPriority: 10,
            trigger: el,
            start: "top 92%",
            once: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div
      ref={wrapRef}
      aria-label="ORÉA"
      className="relative mx-auto flex w-full max-w-[92vw] items-center justify-center overflow-hidden py-4 md:py-6"
    >
      <div
        aria-hidden="true"
        className="font-editorial flex w-full select-none items-baseline justify-between font-normal leading-[0.86] tracking-[0.06em] text-[#F5EEE3]"
        style={{
          fontSize: "clamp(78px, 23.5vw, 390px)",
        }}
      >
        {LETTERS.map((letter) => (
          <span
            key={letter}
            className="inline-block overflow-hidden pt-[0.18em] pb-[0.04em]"
          >
            <span data-wordmark-char className="inline-block will-change-transform">
              {letter}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
