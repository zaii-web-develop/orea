"use client";

import React, { useCallback, useState } from "react";
import { ChevronDown, X } from "lucide-react";

type ExploreTarget = "hero" | "collection" | "notes" | "gifting" | "about";

interface InfoTopic {
  title: string;
  eyebrow: string;
  body: string;
}

const INFO_TOPICS: Record<string, InfoTopic> = {
  Contact: {
    eyebrow: "CLIENT CARE",
    title: "Private Concierge",
    body: "For personal fragrance consultations, bespoke gifting inquiries, or boutique appointments, please connect with your ORÉA client advisor once live concierge routing is enabled.",
  },
  "Shipping & Delivery": {
    eyebrow: "CLIENT CARE",
    title: "Shipping & Delivery",
    body: "Every ORÉA Eau de Parfum and bespoke trio gift box is hand-packed in rigid warm ivory cotton board with protective velvet cushioning and dispatched via temperature-controlled courier.",
  },
  Returns: {
    eyebrow: "CLIENT CARE",
    title: "Returns & Exchanges",
    body: "Unopened fragrances in original sealed studio packaging may be returned or exchanged within 30 days of receipt. Personalized gift cards are prepared to order.",
  },
  "Frequently Asked Questions": {
    eyebrow: "CLIENT CARE",
    title: "Frequently Asked Questions",
    body: "All seven ORÉA creations are formulated as Eau de Parfum and offered in 30 ml, 50 ml, and 100 ml crystal flacons, as well as the custom 3 × 30 ml Gifting Studio coffret.",
  },
  "Privacy Policy": {
    eyebrow: "LEGAL",
    title: "Privacy Policy",
    body: "ORÉA respects your privacy. Gift personalizations remain in local browser session memory by default and are never embedded in public URLs or shared with third-party trackers.",
  },
  "Terms & Conditions": {
    eyebrow: "LEGAL",
    title: "Terms & Conditions",
    body: "This digital flagship presents ORÉA concept boutique pricing and local bag previews. Connect a live commerce provider to enable verified order processing and fulfillment.",
  },
  "Cookie Preferences": {
    eyebrow: "LEGAL",
    title: "Cookie Preferences",
    body: "Only essential local browser storage is used to preserve your shopping bag items and session gift configuration. No advertising or cross-site tracking cookies are active.",
  },
};

const SOCIAL_CHANNELS = [
  {
    label: "Instagram",
    url: process.env.NEXT_PUBLIC_INSTAGRAM_URL?.trim() || "",
  },
  {
    label: "TikTok",
    url: process.env.NEXT_PUBLIC_TIKTOK_URL?.trim() || "",
  },
  {
    label: "Pinterest",
    url: process.env.NEXT_PUBLIC_PINTEREST_URL?.trim() || "",
  },
] as const;

interface RollingLabelProps {
  label: string;
  external?: boolean;
}

function RollingLabel({ label, external = false }: RollingLabelProps) {
  return (
    <span className="inline-flex items-center gap-1.5">
      {/* Screen readers receive each label only once */}
      <span className="sr-only">{label}</span>
      <span
        aria-hidden="true"
        className="relative inline-block overflow-hidden leading-snug"
      >
        <span className="block transition-transform duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full group-focus-visible:-translate-y-full">
          {label}
        </span>
        <span className="absolute inset-0 block translate-y-full text-[#C9A66B] transition-transform duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-focus-visible:translate-y-0">
          {label}
        </span>
      </span>
      {external && (
        <span
          aria-hidden="true"
          className="inline-block text-[12px] leading-none text-[#C8B8AE] transition-all duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#C9A66B]"
        >
          ↗
        </span>
      )}
    </span>
  );
}

interface FooterNavigationProps {
  onOpenLegalTopic?: (topicKey: string) => void;
}

export function FooterNavigation({ onOpenLegalTopic }: FooterNavigationProps) {
  const [openMobileGroup, setOpenMobileGroup] = useState<string | null>("explore");
  const [activeInfo, setActiveInfo] = useState<InfoTopic | null>(null);

  const navigateToSection = useCallback((target: ExploreTarget) => {
    const lenis = (
      window as unknown as {
        __solisLenis?: {
          scrollTo: (
            t: HTMLElement | number,
            opts?: { duration?: number }
          ) => void;
        };
      }
    ).__solisLenis;

    const scrollToDest = (dest: HTMLElement | number, duration = 1.6) => {
      if (lenis) {
        lenis.scrollTo(dest, { duration });
      } else if (typeof dest === "number") {
        window.scrollTo({ top: dest, behavior: "smooth" });
      } else {
        dest.scrollIntoView({ behavior: "smooth" });
      }
    };

    if (target === "hero") {
      scrollToDest(0, 2.0);
      return;
    }

    if (target === "notes") {
      // Section 04 lives inside the master pinned ScrollTrigger (masterProgress ~ 0.62)
      const st = (
        window as unknown as {
          __oreaAnatomyST?: { start: number; end: number };
        }
      ).__oreaAnatomyST;
      if (st) {
        const y = st.start + (st.end - st.start) * 0.62;
        scrollToDest(y, 1.8);
      } else {
        scrollToDest(0, 1.6);
      }
      return;
    }

    const idMap: Record<Exclude<ExploreTarget, "hero" | "notes">, string> = {
      collection: "collection-shop",
      gifting: "gifting-studio",
      about: "about-orea",
    };
    const el = document.getElementById(idMap[target]);
    if (el) {
      scrollToDest(el, 1.5);
    }
  }, []);

  const handleInfoClick = useCallback(
    (key: string) => {
      if (onOpenLegalTopic && (key === "Privacy Policy" || key === "Terms & Conditions" || key === "Cookie Preferences")) {
        onOpenLegalTopic(key);
        return;
      }
      setActiveInfo(INFO_TOPICS[key] ?? null);
    },
    [onOpenLegalTopic]
  );

  const exploreItems: { label: string; target: ExploreTarget }[] = [
    { label: "Home", target: "hero" },
    { label: "The Collection", target: "collection" },
    { label: "Fragrance Notes", target: "notes" },
    { label: "Gift Studio", target: "gifting" },
    { label: "Our Story", target: "about" },
  ];

  const clientCareItems = [
    "Contact",
    "Shipping & Delivery",
    "Returns",
    "Frequently Asked Questions",
  ];

  const legalItems = [
    "Privacy Policy",
    "Terms & Conditions",
    "Cookie Preferences",
  ];

  const toggleGroup = (id: string) => {
    setOpenMobileGroup((prev) => (prev === id ? null : id));
  };

  return (
    <>
      <nav
        aria-label="Footer navigation"
        className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8"
      >
        {/* EXPLORE */}
        <div className="border-b border-[#F5EEE3]/14 pb-4 sm:border-b-0 sm:pb-0">
          <button
            type="button"
            onClick={() => toggleGroup("explore")}
            aria-expanded={openMobileGroup === "explore"}
            className="flex w-full items-center justify-between text-[11px] font-medium uppercase tracking-[0.26em] text-[#C9A66B] sm:pointer-events-none"
          >
            <span>Explore</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform sm:hidden ${
                openMobileGroup === "explore" ? "rotate-180" : ""
              }`}
            />
          </button>
          <ul
            className={`mt-4 space-y-2.5 ${
              openMobileGroup === "explore" ? "block" : "hidden sm:block"
            }`}
          >
            {exploreItems.map((item) => (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={() => navigateToSection(item.target)}
                  className="group inline-flex min-h-[34px] items-center text-[14px] text-[#F5EEE3]/90 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A66B]"
                >
                  <RollingLabel label={item.label} />
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* CLIENT CARE */}
        <div className="border-b border-[#F5EEE3]/14 pb-4 sm:border-b-0 sm:pb-0">
          <button
            type="button"
            onClick={() => toggleGroup("care")}
            aria-expanded={openMobileGroup === "care"}
            className="flex w-full items-center justify-between text-[11px] font-medium uppercase tracking-[0.26em] text-[#C9A66B] sm:pointer-events-none"
          >
            <span>Client Care</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform sm:hidden ${
                openMobileGroup === "care" ? "rotate-180" : ""
              }`}
            />
          </button>
          <ul
            className={`mt-4 space-y-2.5 ${
              openMobileGroup === "care" ? "block" : "hidden sm:block"
            }`}
          >
            {clientCareItems.map((label) => (
              <li key={label}>
                <button
                  type="button"
                  onClick={() => handleInfoClick(label)}
                  className="group inline-flex min-h-[34px] items-center text-left text-[14px] text-[#F5EEE3]/90 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A66B]"
                >
                  <RollingLabel label={label} />
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* FOLLOW */}
        <div className="border-b border-[#F5EEE3]/14 pb-4 sm:border-b-0 sm:pb-0">
          <button
            type="button"
            onClick={() => toggleGroup("follow")}
            aria-expanded={openMobileGroup === "follow"}
            className="flex w-full items-center justify-between text-[11px] font-medium uppercase tracking-[0.26em] text-[#C9A66B] sm:pointer-events-none"
          >
            <span>Follow</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform sm:hidden ${
                openMobileGroup === "follow" ? "rotate-180" : ""
              }`}
            />
          </button>
          <ul
            className={`mt-4 space-y-2.5 ${
              openMobileGroup === "follow" ? "block" : "hidden sm:block"
            }`}
          >
            {SOCIAL_CHANNELS.map((ch) => (
              <li key={ch.label}>
                {ch.url ? (
                  <a
                    href={ch.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex min-h-[34px] items-center text-[14px] text-[#F5EEE3]/90 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A66B]"
                  >
                    <RollingLabel label={ch.label} external />
                  </a>
                ) : (
                  <span className="group inline-flex min-h-[34px] cursor-default items-center text-[14px] text-[#F5EEE3]/85">
                    <RollingLabel label={ch.label} external />
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* LEGAL */}
        <div className="border-b border-[#F5EEE3]/14 pb-4 sm:border-b-0 sm:pb-0">
          <button
            type="button"
            onClick={() => toggleGroup("legal")}
            aria-expanded={openMobileGroup === "legal"}
            className="flex w-full items-center justify-between text-[11px] font-medium uppercase tracking-[0.26em] text-[#C9A66B] sm:pointer-events-none"
          >
            <span>Legal</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform sm:hidden ${
                openMobileGroup === "legal" ? "rotate-180" : ""
              }`}
            />
          </button>
          <ul
            className={`mt-4 space-y-2.5 ${
              openMobileGroup === "legal" ? "block" : "hidden sm:block"
            }`}
          >
            {legalItems.map((label) => (
              <li key={label}>
                <button
                  type="button"
                  onClick={() => handleInfoClick(label)}
                  className="group inline-flex min-h-[34px] items-center text-left text-[14px] text-[#F5EEE3]/90 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A66B]"
                >
                  <RollingLabel label={label} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* Subtle Boutique Information Modal for Client Care & Legal items */}
      {activeInfo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="footer-info-title"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#140508]/75 p-5 backdrop-blur-sm"
          onClick={() => setActiveInfo(null)}
        >
          <div
            className="relative w-full max-w-[460px] border border-[#C9A66B]/30 bg-[#280D13] p-7 text-[#F5EEE3] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveInfo(null)}
              aria-label="Close information dialog"
              className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-[#F5EEE3]/20 text-[#C8B8AE] transition-colors hover:border-[#C9A66B] hover:text-[#F5EEE3]"
            >
              <X className="h-4 w-4" />
            </button>
            <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#C9A66B]">
              {activeInfo.eyebrow}
            </p>
            <h3
              id="footer-info-title"
              className="font-editorial mt-2 text-3xl font-normal text-[#F5EEE3]"
            >
              {activeInfo.title}
            </h3>
            <p className="mt-4 text-[14px] leading-relaxed text-[#C8B8AE]">
              {activeInfo.body}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
