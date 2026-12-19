"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { EXPLODED_INGREDIENTS } from "@/data/orea";
import {
  ingredientsTimelineState,
  triggerIngredientsSloshImpulse,
} from "@/lib/ingredientsTimelineState";

gsap.registerPlugin(ScrollTrigger);

export function OreaIngredientsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const leftNodes = EXPLODED_INGREDIENTS.filter((n) => n.side === "left");
  const rightNodes = EXPLODED_INGREDIENTS.filter((n) => n.side === "right");

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      ingredientsTimelineState.isActive = false;
      ingredientsTimelineState.progress = 1;
      ingredientsTimelineState.capLiftWorld = 0.55;
      ingredientsTimelineState.capTiltZ = 0.22;
      ingredientsTimelineState.capTiltX = 0.06;
      ingredientsTimelineState.rotY = 0;
      return;
    }

    const ctx = gsap.context(() => {
      const caption = section.querySelector("[data-anatomy-caption]");
      const dot01 = section.querySelector('[data-callout-dot="01"]');
      const dot02 = section.querySelector('[data-callout-dot="02"]');
      const dot03 = section.querySelector('[data-callout-dot="03"]');
      const dot04 = section.querySelector('[data-callout-dot="04"]');

      const line01 = section.querySelector('[data-callout-line="01"]');
      const line02 = section.querySelector('[data-callout-line="02"]');
      const line03 = section.querySelector('[data-callout-line="03"]');
      const line04 = section.querySelector('[data-callout-line="04"]');

      const content01 = section.querySelector('[data-callout-content="01"]');
      const content02 = section.querySelector('[data-callout-content="02"]');
      const content03 = section.querySelector('[data-callout-content="03"]');
      const content04 = section.querySelector('[data-callout-content="04"]');

      // Initial hidden states before scrolling into Section 05
      if (caption) {
        gsap.set(caption, { opacity: 0, y: 12 });
      }
      gsap.set([dot01, dot02, dot03, dot04], {
        scale: 0,
        opacity: 0,
        transformOrigin: "center center",
      });
      gsap.set([line01, line03], {
        scaleX: 0,
        transformOrigin: "right center",
      });
      gsap.set([line02, line04], {
        scaleX: 0,
        transformOrigin: "left center",
      });
      gsap.set([content01, content02, content03, content04], {
        opacity: 0,
        y: 18,
      });

      const rig = {
        capLiftWorld: 0,
        capTiltZ: 0,
        capTiltX: 0,
        rotY: 0,
      };
      let prevCapLift = 0;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=260%",
          pin: true,
          anticipatePin: 1,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onEnter: () => {
            ingredientsTimelineState.isActive = true;
          },
          onLeave: () => {
            ingredientsTimelineState.isActive = false;
            ingredientsTimelineState.progress = 1;
            ingredientsTimelineState.capLiftWorld = 0.55;
            ingredientsTimelineState.capTiltZ = 0.22;
            ingredientsTimelineState.capTiltX = 0.06;
            ingredientsTimelineState.rotY = 0;
          },
          onEnterBack: () => {
            ingredientsTimelineState.isActive = true;
          },
          onLeaveBack: () => {
            ingredientsTimelineState.isActive = false;
            ingredientsTimelineState.progress = 0;
            ingredientsTimelineState.capLiftWorld = 0;
            ingredientsTimelineState.capTiltZ = 0;
            ingredientsTimelineState.capTiltX = 0;
            ingredientsTimelineState.rotY = 0;
          },
          onUpdate: (self) => {
            ingredientsTimelineState.isActive = self.isActive;
            ingredientsTimelineState.progress = self.progress;
          },
        },
        onUpdate: () => {
          ingredientsTimelineState.capLiftWorld = rig.capLiftWorld;
          ingredientsTimelineState.capTiltZ = rig.capTiltZ;
          ingredientsTimelineState.capTiltX = rig.capTiltX;
          ingredientsTimelineState.rotY = rig.rotY;

          // Gentle liquid slosh impulse while cap lifts or reseals
          const deltaCap = rig.capLiftWorld - prevCapLift;
          prevCapLift = rig.capLiftWorld;
          if (Math.abs(deltaCap) > 0.0008) {
            triggerIngredientsSloshImpulse(deltaCap * 2.2, deltaCap * 1.25);
          }
        },
      });

      // Step 0 (0% -> 18%): UNSEAL THE CAP + fade in top-right caption
      tl.to(
        rig,
        {
          capLiftWorld: 0.55,
          capTiltZ: 0.22,
          capTiltX: 0.06,
          duration: 0.18,
          ease: "power2.inOut",
        },
        0.0
      );
      if (caption) {
        tl.to(
          caption,
          {
            opacity: 1,
            y: 0,
            duration: 0.14,
            ease: "power2.out",
          },
          0.04
        );
      }

      // Step 1 (18% -> 38%): REVEAL 01 (Blood Orange, top-left) + gentle turn toward 01
      tl.to(
        dot01,
        { scale: 1, opacity: 1, duration: 0.04, ease: "back.out(2.2)" },
        0.18
      )
        .to(line01, { scaleX: 1, duration: 0.075, ease: "power2.inOut" }, 0.21)
        .to(
          content01,
          { opacity: 1, y: 0, duration: 0.1, ease: "power2.out" },
          0.27
        )
        .to(rig, { rotY: -0.22, duration: 0.18, ease: "sine.inOut" }, 0.18);

      // Step 2 (38% -> 58%): REVEAL 02 (Kashmiri Saffron, top-right) + gentle turn toward 02
      tl.to(
        dot02,
        { scale: 1, opacity: 1, duration: 0.04, ease: "back.out(2.2)" },
        0.38
      )
        .to(line02, { scaleX: 1, duration: 0.075, ease: "power2.inOut" }, 0.41)
        .to(
          content02,
          { opacity: 1, y: 0, duration: 0.1, ease: "power2.out" },
          0.47
        )
        .to(rig, { rotY: 0.22, duration: 0.18, ease: "sine.inOut" }, 0.38);

      // Step 3 (58% -> 76%): REVEAL 03 (Green Fig, bottom-left) + gentle turn toward 03
      tl.to(
        dot03,
        { scale: 1, opacity: 1, duration: 0.035, ease: "back.out(2.2)" },
        0.58
      )
        .to(line03, { scaleX: 1, duration: 0.07, ease: "power2.inOut" }, 0.61)
        .to(
          content03,
          { opacity: 1, y: 0, duration: 0.09, ease: "power2.out" },
          0.67
        )
        .to(rig, { rotY: -0.16, duration: 0.16, ease: "sine.inOut" }, 0.58);

      // Step 4 (76% -> 92%): REVEAL 04 (Wild Honey, bottom-right) + center bottle back
      tl.to(
        dot04,
        { scale: 1, opacity: 1, duration: 0.035, ease: "back.out(2.2)" },
        0.76
      )
        .to(line04, { scaleX: 1, duration: 0.065, ease: "power2.inOut" }, 0.79)
        .to(
          content04,
          { opacity: 1, y: 0, duration: 0.08, ease: "power2.out" },
          0.84
        )
        .to(rig, { rotY: 0, duration: 0.14, ease: "sine.inOut" }, 0.76);

      // Hold (92% -> 100%) showing all 4 callouts and lifted cap before unpinning into Section 06
      tl.to({}, { duration: 0.08 }, 0.92);
    }, sectionRef);

    // Ensure ScrollTrigger spacing is calculated cleanly after fonts & Lenis settle
    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        ScrollTrigger.refresh();
      });
    }

    return () => {
      cancelAnimationFrame(rafId);
      ctx.revert();
      ingredientsTimelineState.isActive = false;
      ingredientsTimelineState.progress = 0;
      ingredientsTimelineState.capLiftWorld = 0;
      ingredientsTimelineState.capTiltZ = 0;
      ingredientsTimelineState.capTiltX = 0;
      ingredientsTimelineState.rotY = 0;
    };
  }, []);

  return (
    <section
      id="sec-ingredients"
      ref={sectionRef}
      className="relative flex h-screen w-full flex-col justify-between overflow-hidden border-t border-[#E2D6CA] bg-[#F5ECE2] px-6 pt-24 pb-8 md:px-10 md:pt-24 md:pb-10"
    >
      {/* Top Heading */}
      <div className="relative z-30 mx-auto flex w-full max-w-[1440px] flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-[#842C35] tabular-nums">
            06 / 10 · What&apos;s Inside Matters
          </p>
          <h2 className="mt-2 font-serif text-4xl font-light text-[#251A16] md:text-6xl">
            Unsealed. Pure Botanicals.
          </h2>
        </div>
        <p
          data-anatomy-caption
          className="max-w-xs text-xs leading-relaxed text-[#6E5D55] will-change-[opacity,transform]"
        >
          Scroll reveals the lifted rose-copper cap and the four whole-botanical
          infusions suspended inside every pour.
        </p>
      </div>

      {/* Interactive Callout Stage with 1px Hairline Leader Lines */}
      <div className="relative z-30 mx-auto my-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-10">
        {/* Left Callout Nodes (01 Blood Orange, 03 Green Fig) */}
        <div className="flex flex-col gap-6 lg:col-span-4 lg:gap-14">
          {leftNodes.map((item) => (
            <div
              key={item.num}
              className="group relative flex items-center gap-5"
            >
              <div
                data-callout-content={item.num}
                className="flex items-center gap-5 will-change-[opacity,transform]"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#1F1512] bg-[#FAF4EE] text-xs font-medium tracking-[0.14em] text-[#1F1512] transition-colors group-hover:border-[#5A1F2A] group-hover:bg-[#5A1F2A] group-hover:text-[#FAF4EE]">
                  {item.num}
                </div>
                <div className="max-w-[230px]">
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#5A1F2A]">
                    {item.origin}
                  </p>
                  <h3 className="mt-0.5 font-serif text-2xl font-normal text-[#1F1512]">
                    {item.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#6E5D55]">
                    {item.detail}
                  </p>
                </div>
              </div>
              {/* 1px Hairline Leader Line extending outward from the bottle dot (right -> left) */}
              <div className="hidden flex-1 items-center lg:flex">
                <div
                  data-callout-line={item.num}
                  className="h-[1px] w-full origin-right bg-[#1F1512]/35 will-change-transform"
                />
                <span
                  data-callout-dot={item.num}
                  className="h-2 w-2 shrink-0 rounded-full bg-[#5A1F2A] will-change-[opacity,transform]"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Center Open Space for Locked Persistent 3D Open-Cap Bottle */}
        <div className="hidden h-[420px] lg:col-span-4 lg:block" />

        {/* Right Callout Nodes (02 Kashmiri Saffron, 04 Wild Honey) */}
        <div className="flex flex-col gap-6 lg:col-span-4 lg:gap-14">
          {rightNodes.map((item) => (
            <div
              key={item.num}
              className="group relative flex items-center gap-5"
            >
              {/* 1px Hairline Leader Line extending outward from the bottle dot (left -> right) */}
              <div className="hidden flex-1 items-center lg:flex">
                <span
                  data-callout-dot={item.num}
                  className="h-2 w-2 shrink-0 rounded-full bg-[#5A1F2A] will-change-[opacity,transform]"
                />
                <div
                  data-callout-line={item.num}
                  className="h-[1px] w-full origin-left bg-[#1F1512]/35 will-change-transform"
                />
              </div>
              <div
                data-callout-content={item.num}
                className="flex items-center gap-5 will-change-[opacity,transform]"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#1F1512] bg-[#FAF4EE] text-xs font-medium tracking-[0.14em] text-[#1F1512] transition-colors group-hover:border-[#5A1F2A] group-hover:bg-[#5A1F2A] group-hover:text-[#FAF4EE]">
                  {item.num}
                </div>
                <div className="max-w-[230px]">
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#5A1F2A]">
                    {item.origin}
                  </p>
                  <h3 className="mt-0.5 font-serif text-2xl font-normal text-[#1F1512]">
                    {item.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#6E5D55]">
                    {item.detail}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Spec Strip */}
      <div className="relative z-30 mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4 border-t border-[#E2D6CA] pt-5 text-[11px] uppercase tracking-[0.18em] text-[#6E5D55]">
        <span>0.0% ABV · Zero Artificial Extracts</span>
        <span>Rose-Copper Machined Seal · Reusable Crystal Vessel</span>
        <span className="font-mono text-[#251A16] tabular-nums">06 / 10</span>
      </div>
    </section>
  );
}
