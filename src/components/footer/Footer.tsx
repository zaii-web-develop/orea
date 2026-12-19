"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { X } from "lucide-react";
import { FooterNewsletter } from "./FooterNewsletter";
import { FooterNavigation } from "./FooterNavigation";
import { FooterWordmark } from "./FooterWordmark";
import { BackToTop } from "./BackToTop";
import { FooterLegal } from "./FooterLegal";

gsap.registerPlugin(ScrollTrigger);

const LEGAL_COPY: Record<
  "Privacy Policy" | "Terms & Conditions" | "Cookie Preferences",
  { title: string; body: string }
> = {
  "Privacy Policy": {
    title: "Privacy Policy",
    body: "ORÉA respects your privacy. Gift personalizations remain in local browser session memory by default and are never embedded in public URLs or shared with third-party trackers.",
  },
  "Terms & Conditions": {
    title: "Terms & Conditions",
    body: "This digital flagship presents ORÉA concept boutique pricing and local bag previews. Connect a live commerce provider to enable verified order processing and fulfillment.",
  },
  "Cookie Preferences": {
    title: "Cookie Preferences",
    body: "Only essential local browser storage is used to preserve your shopping bag items and session gift configuration. No advertising or cross-site tracking cookies are active.",
  },
};

export function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [legalDialog, setLegalDialog] = useState<
    "Privacy Policy" | "Terms & Conditions" | "Cookie Preferences" | null
  >(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Subtle curtain-reveal entrance as Section 08 moves upward out of the viewport
  useEffect(() => {
    const el = footerRef.current;
    const inner = contentRef.current;
    if (!el || !inner || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        inner,
        { y: -48, opacity: 0.72 },
        {
          y: 0,
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            id: "orea-footer",
            refreshPriority: 10,
            trigger: el,
            start: "top bottom",
            end: "top 30%",
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <footer
      id="site-footer"
      ref={footerRef}
      aria-label="ORÉA Footer"
      className="relative isolate z-20 w-full overflow-hidden bg-[#280D13] text-[#F5EEE3]"
      style={{
        background:
          "linear-gradient(180deg, #280D13 0%, #351219 52%, #240B10 100%)",
        paddingBottom: "max(32px, env(safe-area-inset-bottom))",
      }}
    >
      {/* Subtle top hairline separating Section 08 Warm Porcelain from Deep Burgundy Footer */}
      <div
        aria-hidden="true"
        className="h-px w-full bg-[#C9A66B]/25"
      />

      <div
        ref={contentRef}
        className="mx-auto w-full px-6 pb-8 pt-20 sm:px-7 md:px-[5.5vw] md:pb-12 md:pt-28"
      >
        {/* =============================================================== */}
        {/* ZONE A — NEWSLETTER (LEFT) & EDITORIAL NAVIGATION (RIGHT)       */}
        {/* =============================================================== */}
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-start lg:gap-10">
          <div className="lg:col-span-5">
            <FooterNewsletter />
          </div>

          <div className="lg:col-span-7 lg:pt-2">
            <FooterNavigation
              onOpenLegalTopic={(key) => {
                if (
                  key === "Privacy Policy" ||
                  key === "Terms & Conditions" ||
                  key === "Cookie Preferences"
                ) {
                  setLegalDialog(key);
                }
              }}
            />
          </div>
        </div>

        {/* =============================================================== */}
        {/* ZONE B — MONUMENTAL GIANT ORÉA WORDMARK (~90vw)                 */}
        {/* =============================================================== */}
        <div className="mt-16 md:mt-24">
          <div className="mb-4 flex justify-center md:justify-end">
            <BackToTop reducedMotion={reducedMotion} />
          </div>
          <FooterWordmark reducedMotion={reducedMotion} />
        </div>

        {/* =============================================================== */}
        {/* ZONE C — COPYRIGHT, LEGAL & PERMANENT ZAII WEB AGENCY CREDIT    */}
        {/* =============================================================== */}
        <div className="mt-8 md:mt-10">
          <FooterLegal onSelectLegal={setLegalDialog} />
        </div>
      </div>

      {/* Legal Modal */}
      {legalDialog && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="footer-legal-title"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#140508]/75 p-5 backdrop-blur-sm"
          onClick={() => setLegalDialog(null)}
        >
          <div
            className="relative w-full max-w-[460px] border border-[#C9A66B]/30 bg-[#280D13] p-7 text-[#F5EEE3] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLegalDialog(null)}
              aria-label="Close legal dialog"
              className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-[#F5EEE3]/20 text-[#C8B8AE] transition-colors hover:border-[#C9A66B] hover:text-[#F5EEE3]"
            >
              <X className="h-4 w-4" />
            </button>
            <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#C9A66B]">
              LEGAL
            </p>
            <h3
              id="footer-legal-title"
              className="font-editorial mt-2 text-3xl font-normal text-[#F5EEE3]"
            >
              {LEGAL_COPY[legalDialog].title}
            </h3>
            <p className="mt-4 text-[14px] leading-relaxed text-[#C8B8AE]">
              {LEGAL_COPY[legalDialog].body}
            </p>
          </div>
        </div>
      )}
    </footer>
  );
}
