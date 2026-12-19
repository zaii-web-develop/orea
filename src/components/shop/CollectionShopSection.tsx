"use client";

import React, {
  useState,
  useRef,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Plus, Check, Sparkles, X } from "lucide-react";
import {
  COLLECTION_GALLERY_ORDER,
  FRAGRANCE_CATEGORIES,
  FragranceCategory,
  ParfumDefinition,
  ParfumId,
  ParfumVariant,
  getParfumById,
} from "@/data/products/parfumCollection";
import { FRAGRANCE_STAGES } from "@/data/products/fragranceStages";
import { OptimizedMedia } from "@/components/media/OptimizedMedia";
import { getFragranceAssets } from "@/lib/assets/assetManifest";
import { useCart } from "@/context/CartContext";
import { ShopBottleViewer } from "./ShopBottleViewer";
import { ProductDetailOverlay } from "./ProductDetailOverlay";

gsap.registerPlugin(ScrollTrigger);

type SortOption = "curated" | "price-asc" | "price-desc" | "name-asc";

interface CollectionShopSectionProps {
  /** Currently selected perfume carried over from Sections 03–05 */
  selectedFromCampaign?: ParfumId;
  /** External request (e.g. from Section 05 CTA) to open a fragrance detail */
  externalOpenRequest?: { id: ParfumId; tick: number } | null;
}

interface GalleryItemProps {
  def: ParfumDefinition;
  isActive: boolean;
  isQuickAddOpen: boolean;
  isCampaignPick: boolean;
  isDesktopHoverCapable: boolean;
  reducedMotion: boolean;
  onHoverStart: (id: ParfumId) => void;
  onHoverEnd: (id: ParfumId) => void;
  onToggleMobilePreview: (id: ParfumId) => void;
  onToggleQuickAdd: (id: ParfumId) => void;
  onQuickAddVariant: (def: ParfumDefinition, variant: ParfumVariant) => void;
  onOpenDetail: (id: ParfumId, stageEl: HTMLElement | null) => void;
}

function CollectionGalleryItem({
  def,
  isActive,
  isQuickAddOpen,
  isCampaignPick,
  isDesktopHoverCapable,
  reducedMotion,
  onHoverStart,
  onHoverEnd,
  onToggleMobilePreview,
  onToggleQuickAdd,
  onQuickAddVariant,
  onOpenDetail,
}: GalleryItemProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const [justAddedSku, setJustAddedSku] = useState<string | null>(null);
  const stageCfg = FRAGRANCE_STAGES[def.id];

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    if (!isDesktopHoverCapable && !isActive) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
    pointerRef.current.x = Math.max(-1, Math.min(1, nx));
    pointerRef.current.y = Math.max(-1, Math.min(1, ny));
    pointerRef.current.active = true;
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDesktopHoverCapable || e.pointerType === "touch") return;
    pointerRef.current.active = true;
    onHoverStart(def.id);
  };

  const handlePointerLeave = () => {
    if (!isDesktopHoverCapable) return;
    pointerRef.current.active = false;
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
    onHoverEnd(def.id);
  };

  const show3DWorld = isActive && !reducedMotion;

  const handleVariantPick = (
    e: React.MouseEvent,
    variant: ParfumVariant
  ) => {
    e.stopPropagation();
    onQuickAddVariant(def, variant);
    setJustAddedSku(variant.sku);
    window.setTimeout(() => {
      setJustAddedSku((cur) => (cur === variant.sku ? null : cur));
    }, 1400);
  };

  return (
    <article data-gallery-card={def.id} className="group flex flex-col">
      {/* Art-Directed 4:5 Fragrance World Stage */}
      <div
        ref={stageRef}
        role="button"
        tabIndex={0}
        aria-label={`Inspect ${def.name} Eau de Parfum`}
        onClick={() => onOpenDetail(def.id, stageRef.current)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpenDetail(def.id, stageRef.current);
          }
        }}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          backgroundColor: isActive ? stageCfg.stageHoverBg : stageCfg.stageBg,
        }}
        className="relative aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-[2px] transition-colors duration-700 ease-out focus:outline-none focus-visible:ring-1 focus-visible:ring-[#B28A4D]"
      >
        {/* Layer 01: Fragrance-Specific Ambient Illumination */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-700 ease-out"
          style={{
            opacity: isActive ? 1 : 0,
            background: stageCfg.ambientGlow,
          }}
        />

        {/* Layer 01b: Restrained Moving Light / Smoke / Caustics Atmosphere */}
        {!reducedMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-700"
            style={{
              opacity: isActive ? 0.55 : 0,
              background:
                stageCfg.effect === "amber-smoke"
                  ? "linear-gradient(0deg, rgba(203,153,84,0.22) 0%, rgba(39,28,25,0) 65%)"
                  : stageCfg.effect === "aqua-caustics"
                  ? "radial-gradient(ellipse 80% 35% at 50% 82%, rgba(125,212,224,0.48) 0%, rgba(222,239,241,0) 75%)"
                  : "linear-gradient(120deg, rgba(255,253,248,0) 20%, rgba(255,250,240,0.42) 50%, rgba(255,253,248,0) 80%)",
              animation: isActive
                ? "oreaShadowDrift 6.5s ease-in-out infinite alternate"
                : "none",
            }}
          />
        )}

        {/* Layer 02: Oversized Masked Background Fragrance Typography */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden px-3"
        >
          <span
            className="font-editorial select-none text-center font-normal uppercase tracking-[0.06em] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              fontSize: "clamp(46px, 6.2vw, 94px)",
              color: stageCfg.wordColor,
              opacity: isActive ? 1 : 0,
              transform: isActive
                ? "translate3d(0, 0, 0) scale(1)"
                : "translate3d(0, 26%, 0) scale(0.94)",
            }}
          >
            {stageCfg.backgroundWord}
          </span>
        </div>

        {/* Layer 04a: Camera-Matched Cycles 4:5 Transparent Bottle Still (62-75% optical height) */}
        <OptimizedMedia
          src={getFragranceAssets(def.id).mainImage}
          fallbackSrc={getFragranceAssets(def.id).fallbackImage}
          alt={`${def.name} — ${def.notes}`}
          width={640}
          height={800}
          style={{
            WebkitMaskImage:
              "linear-gradient(to bottom, black 0%, black 79%, transparent 88%)",
            maskImage:
              "linear-gradient(to bottom, black 0%, black 79%, transparent 88%)",
          }}
          className={`pointer-events-none relative z-10 h-full w-full object-contain p-[6%] transition-all duration-700 ease-out ${
            show3DWorld
              ? "opacity-0 scale-[1.065]"
              : "opacity-100 group-hover:-translate-y-3 group-hover:scale-[1.05]"
          }`}
        />

        {/* Soft natural grounding shadow directly beneath bottle */}
        {!show3DWorld && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[12%] left-1/2 z-[5] h-4 w-[46%] -translate-x-1/2 rounded-full transition-all duration-500 group-hover:w-[38%] group-hover:opacity-50"
            style={{
              background: stageCfg.isDark
                ? "radial-gradient(ellipse at center, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 72%)"
                : "radial-gradient(ellipse at center, rgba(25,24,20,0.16) 0%, rgba(25,24,20,0) 72%)",
            }}
          />
        )}

        {/* Layer 03, 04b & 05: Single Lightweight Realtime 3D Hover Viewer + Emerging 3D Botanicals */}
        {show3DWorld && (
          <div className="pointer-events-none absolute inset-0 z-10">
            <ShopBottleViewer
              def={def}
              mode="hover"
              hoverPointerRef={pointerRef}
              reducedMotion={reducedMotion}
            />
          </div>
        )}

        {/* Discreet Campaign Continuity Note (carried over from Section 05) */}
        {isCampaignPick && (
          <span
            className="pointer-events-none absolute left-3.5 top-3.5 z-20 text-[9px] font-medium uppercase tracking-[0.24em]"
            style={{ color: stageCfg.accentColor }}
          >
            Selected in Film
          </span>
        )}

        {/* Mobile Explicit Botanical Preview Toggle (touch devices only, 1 active at a time) */}
        {!isDesktopHoverCapable && !reducedMotion && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              pointerRef.current.active = !isActive;
              onToggleMobilePreview(def.id);
            }}
            aria-pressed={isActive}
            aria-label={
              isActive
                ? `Close 3D preview for ${def.name}`
                : `Preview ${def.name} fragrance world in 3D`
            }
            className={`absolute left-3 top-3 z-30 inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] backdrop-blur-md transition-colors ${
              stageCfg.isDark
                ? "border-[#F8F6F1]/25 bg-[#191814]/70 text-[#F8F6F1]"
                : "border-[#191814]/15 bg-[#F8F6F1]/82 text-[#191814]"
            }`}
          >
            <Sparkles className="h-3 w-3 text-[#B28A4D]" />
            <span>{isActive ? "Live" : "3D"}</span>
          </button>
        )}

        {/* Layer 06a: Restrained Quick View Reveal */}
        <div
          className={`pointer-events-none absolute bottom-3.5 left-4 z-20 transition-all duration-300 ${
            isActive && !isQuickAddOpen
              ? "translate-y-0 opacity-100"
              : "translate-y-2 opacity-0 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
          }`}
        >
          <span
            className={`border-b pb-0.5 text-[10px] font-medium uppercase tracking-[0.22em] ${
              stageCfg.isDark
                ? "border-[#F8F6F1]/45 text-[#F8F6F1]"
                : "border-[#191814]/45 text-[#191814]"
            }`}
          >
            Quick View ↗
          </span>
        </div>

        {/* Layer 06b: Minimal Circular Quick Add (+) Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleQuickAdd(def.id);
          }}
          aria-expanded={isQuickAddOpen}
          aria-label={`Quick add ${def.name} — choose size`}
          className={`group/plus absolute bottom-3 right-3 z-30 flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-300 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#B28A4D] ${
            isQuickAddOpen
              ? "border-[#191814] bg-[#191814] text-[#F8F6F1]"
              : stageCfg.isDark
              ? "border-[#F8F6F1]/35 bg-[#191814]/45 text-[#F8F6F1] hover:border-[#F8F6F1] hover:bg-[#F8F6F1] hover:text-[#191814]"
              : "border-[#191814]/25 bg-[#F8F6F1]/70 text-[#191814] hover:border-[#191814] hover:bg-[#191814] hover:text-[#F8F6F1]"
          }`}
        >
          {isQuickAddOpen ? (
            <X className="h-3.5 w-3.5" />
          ) : (
            <Plus className="h-3.5 w-3.5 transition-transform duration-300 group-hover/plus:rotate-90" />
          )}
        </button>

        {/* Inline Variant Picker (verified SKUs & prices — never adds an arbitrary size) */}
        {isQuickAddOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-x-3 bottom-14 z-30 border border-[#191814]/15 bg-[#F8F6F1]/96 p-3 text-[#191814] shadow-xl backdrop-blur-md"
          >
            <p className="text-[9px] font-medium uppercase tracking-[0.24em] text-[#756D65]">
              Select Size · {def.name}
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {def.variants.map((variant) => {
                const isAdded = justAddedSku === variant.sku;
                return (
                  <button
                    key={variant.sku}
                    type="button"
                    onClick={(e) => handleVariantPick(e, variant)}
                    className={`flex min-h-[44px] flex-col items-center justify-center border px-1.5 py-1.5 text-center transition-colors ${
                      isAdded
                        ? "border-[#B28A4D] bg-[#191814] text-[#F8F6F1]"
                        : "border-[#191814]/15 bg-white/75 text-[#191814] hover:border-[#191814] hover:bg-[#191814] hover:text-[#F8F6F1]"
                    }`}
                  >
                    {isAdded ? (
                      <Check className="h-3.5 w-3.5 text-[#C9A66B]" />
                    ) : (
                      <>
                        <span className="text-[10px] font-medium tracking-[0.06em]">
                          {variant.volume}
                        </span>
                        <span className="text-[10px] opacity-75">
                          €{variant.price}
                        </span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Subtle Horizontal Hairline */}
      <div className="mt-3.5 h-px w-full bg-[#191814]/10 transition-colors duration-300 group-hover:bg-[#B28A4D]/60" />

      {/* Product Editorial Metadata */}
      <div className="mt-3.5 flex items-baseline justify-between gap-3">
        <button
          type="button"
          onClick={() => onOpenDetail(def.id, stageRef.current)}
          className="font-editorial text-left text-[22px] font-normal leading-tight tracking-[-0.01em] text-[#191814] transition-opacity hover:opacity-70 focus:outline-none focus-visible:underline"
        >
          {def.name}
        </button>
        <span className="shrink-0 text-[13px] font-medium tracking-[0.04em] text-[#191814]">
          €{def.price}
        </span>
      </div>

      <p className="mt-1 text-[12px] leading-relaxed text-[#756D65]">
        {def.notes}
      </p>

      <div className="mt-2 flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-[#756D65]/80">
        <span>Eau de Parfum · {def.volume}</span>
        <span>{def.category}</span>
      </div>
    </article>
  );
}

export function CollectionShopSection({
  selectedFromCampaign = "signature",
  externalOpenRequest = null,
}: CollectionShopSectionProps) {
  const { totalCount, openCart, bagPulseCount, addItem } = useCart();

  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLSpanElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const stickyBagBtnRef = useRef<HTMLButtonElement>(null);

  const [activeCategory, setActiveCategory] = useState<
    "All" | FragranceCategory
  >("All");
  const [sortBy, setSortBy] = useState<SortOption>("curated");
  const [hoveredId, setHoveredId] = useState<ParfumId | null>(null);
  const [mobilePreviewId, setMobilePreviewId] = useState<ParfumId | null>(null);
  const [quickAddId, setQuickAddId] = useState<ParfumId | null>(null);
  const [activeDetailId, setActiveDetailId] = useState<ParfumId | null>(null);
  const [originRect, setOriginRect] = useState<DOMRect | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isDesktopHoverCapable, setIsDesktopHoverCapable] = useState(false);

  const orderedProducts = useMemo(
    () => COLLECTION_GALLERY_ORDER.map((id) => getParfumById(id)),
    []
  );

  const displayedProducts = useMemo(() => {
    const base =
      activeCategory === "All"
        ? [...orderedProducts]
        : orderedProducts.filter((p) => p.category === activeCategory);

    if (sortBy === "price-asc") {
      return base.sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return base.sort((a, b) => b.price - a.price);
    }
    if (sortBy === "name-asc") {
      return base.sort((a, b) => a.name.localeCompare(b.name));
    }
    return base;
  }, [orderedProducts, activeCategory, sortBy]);

  useEffect(() => {
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqHover = window.matchMedia("(hover: hover) and (pointer: fine)");
    setReducedMotion(mqMotion.matches);
    setIsDesktopHoverCapable(mqHover.matches && window.innerWidth >= 1024);

    const onMotion = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    const onResize = () => {
      setIsDesktopHoverCapable(mqHover.matches && window.innerWidth >= 1024);
    };

    mqMotion.addEventListener("change", onMotion);
    window.addEventListener("resize", onResize);
    return () => {
      mqMotion.removeEventListener("change", onMotion);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    if (bagPulseCount === 0 || !stickyBagBtnRef.current) return;
    gsap.fromTo(
      stickyBagBtnRef.current,
      { scale: 1 },
      { scale: 1.16, duration: 0.16, yoyo: true, repeat: 1, ease: "power2.out" }
    );
  }, [bagPulseCount]);

  useEffect(() => {
    if (!externalOpenRequest) return;
    setActiveCategory("All");
    setOriginRect(null);
    setActiveDetailId(externalOpenRequest.id);
  }, [externalOpenRequest]);

  // Masked header entrance & staggered gallery reveal
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion) return;

    const ctx = gsap.context(() => {
      if (headingRef.current) {
        gsap.fromTo(
          headingRef.current,
          { yPercent: 108, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 1.0,
            ease: "power3.out",
            scrollTrigger: {
              id: "orea-shop-header",
              trigger: el,
              start: "top 82%",
              once: true,
            },
          }
        );
      }

      const cards = gridRef.current?.querySelectorAll("[data-gallery-card]");
      if (cards && cards.length > 0) {
        gsap.fromTo(
          cards,
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.08,
            ease: "power3.out",
            scrollTrigger: {
              id: "orea-shop-grid",
              trigger: gridRef.current,
              start: "top 84%",
              once: true,
            },
          }
        );
      }
    }, el);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleHoverStart = useCallback((id: ParfumId) => {
    setHoveredId(id);
  }, []);

  const handleHoverEnd = useCallback((id: ParfumId) => {
    setHoveredId((prev) => (prev === id ? null : prev));
  }, []);

  const handleToggleMobilePreview = useCallback((id: ParfumId) => {
    setMobilePreviewId((prev) => (prev === id ? null : id));
  }, []);

  const handleToggleQuickAdd = useCallback((id: ParfumId) => {
    setQuickAddId((prev) => (prev === id ? null : id));
  }, []);

  const handleQuickAddVariant = useCallback(
    (def: ParfumDefinition, variant: ParfumVariant) => {
      addItem(
        {
          id: `${def.id}-${variant.volume.replace(/\s+/g, "")}`,
          name: def.name,
          subtitle: `Eau de Parfum · ${variant.volume}`,
          volume: variant.volume,
          sku: variant.sku,
          price: variant.price,
          image: def.galleryImage,
        },
        { quantity: 1, openDrawer: false }
      );
    },
    [addItem]
  );

  const handleOpenDetail = useCallback(
    (id: ParfumId, stageEl: HTMLElement | null) => {
      setHoveredId(null);
      setQuickAddId(null);
      setOriginRect(stageEl ? stageEl.getBoundingClientRect() : null);
      setActiveDetailId(id);
    },
    []
  );

  const handleCloseDetail = useCallback(() => {
    setActiveDetailId(null);
  }, []);

  const handleScrollTop = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const lenis = (
      window as unknown as {
        __solisLenis?: { scrollTo: (y: number, opts?: object) => void };
      }
    ).__solisLenis;
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.4 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const useCuratedTwoRows = activeCategory === "All" && sortBy === "curated";
  const rowOne = useCuratedTwoRows
    ? displayedProducts.slice(0, 4)
    : displayedProducts;
  const rowTwo = useCuratedTwoRows ? displayedProducts.slice(4, 7) : [];

  return (
    <section
      id="collection-shop"
      ref={sectionRef}
      aria-labelledby="collection-heading"
      className="relative isolate z-20 w-full bg-[#F8F6F1] text-[#191814]"
    >
      {/* Minimal Sticky Boutique Bar */}
      <div className="sticky top-0 z-40 border-b border-[#191814]/8 bg-[#F8F6F1]/92 backdrop-blur-md">
        <div className="flex h-[60px] items-center justify-between px-[5vw] md:h-[68px] md:px-[5.5vw]">
          <a
            href="#hero"
            onClick={handleScrollTop}
            className="font-editorial text-[19px] font-medium tracking-[0.22em] text-[#191814] transition-opacity hover:opacity-70"
          >
            ORÉA
          </a>

          <span className="hidden text-[11px] uppercase tracking-[0.26em] text-[#756D65] md:inline">
            06 / The Fragrance Library
          </span>

          <button
            ref={stickyBagBtnRef}
            type="button"
            data-bag-icon="true"
            onClick={openCart}
            aria-label={`Shopping bag with ${totalCount} items`}
            className="inline-flex min-h-[44px] items-center gap-2 text-[12px] font-normal tracking-[0.14em] text-[#191814] transition-opacity hover:opacity-70"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3 5.2H13L12.2 14H3.8L3 5.2Z"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <path
                d="M5.6 5.2V4C5.6 2.67 6.67 1.6 8 1.6C9.33 1.6 10.4 2.67 10.4 4V5.2"
                stroke="currentColor"
                strokeWidth="1.2"
              />
            </svg>
            <span>Bag ({totalCount})</span>
          </button>
        </div>
      </div>

      {/* Main Boutique Container */}
      <div className="mx-auto w-full px-[5vw] pb-24 pt-16 md:px-[5.5vw] md:pb-36 md:pt-24">
        {/* Premium Collection Header */}
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#B28A4D]">
              06 / THE FRAGRANCE LIBRARY
            </p>
            <h2
              id="collection-heading"
              className="font-editorial mt-4 overflow-hidden pb-3 text-[clamp(54px,9.6vw,176px)] font-normal leading-[0.9] tracking-[-0.035em] text-[#191814]"
            >
              <span ref={headingRef} className="block">
                The <span className="italic">Collection.</span>
              </span>
            </h2>
          </div>

          <div className="flex flex-col items-start gap-3 lg:items-end lg:pb-4">
            <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#191814]">
              0{displayedProducts.length} FRAGRANCES
            </span>
            <p className="max-w-xs text-[14px] leading-relaxed text-[#756D65] lg:text-right">
              Seven expressions of individuality. Find the one that feels like
              you.
            </p>
          </div>
        </div>

        {/* Category Filter Tabs + Functional Sorting Control */}
        <div className="mt-12 flex flex-col justify-between gap-5 border-b border-[#191814]/12 pb-4 sm:flex-row sm:items-center md:mt-16">
          <div
            role="tablist"
            aria-label="Filter fragrances by olfactory family"
            className="flex flex-wrap items-center gap-x-7 gap-y-2.5"
          >
            {FRAGRANCE_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className="relative pb-2 text-[12px] font-medium uppercase tracking-[0.22em] transition-colors focus:outline-none"
                  style={{
                    color: isActive ? "#191814" : "#756D65",
                  }}
                >
                  {category}
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-[17px] left-0 h-[1.5px] w-full origin-left bg-[#B28A4D] transition-transform duration-300"
                    style={{
                      transform: isActive ? "scaleX(1)" : "scaleX(0)",
                    }}
                  />
                </button>
              );
            })}
          </div>

          {/* Minimal Editorial Sort Control */}
          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <label
              htmlFor="collection-sort"
              className="text-[10px] uppercase tracking-[0.22em] text-[#756D65]"
            >
              Sort
            </label>
            <select
              id="collection-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="cursor-pointer border-b border-[#191814]/20 bg-transparent pb-1 pr-2 text-[12px] font-medium tracking-[0.06em] text-[#191814] focus:border-[#B28A4D] focus:outline-none"
            >
              <option value="curated">Curated Order</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A–Z</option>
            </select>
          </div>
        </div>

        {/* Curated 7-Fragrance Boutique Gallery (4 + 3 Desktop, 3 Tablet, 2 Mobile) */}
        <div ref={gridRef} className="mt-14 md:mt-20">
          <div
            className={`grid grid-cols-2 gap-x-4 gap-y-14 sm:gap-x-6 md:grid-cols-3 md:gap-x-8 md:gap-y-24 ${
              useCuratedTwoRows ? "lg:grid-cols-4" : "lg:grid-cols-3"
            }`}
          >
            {rowOne.map((def) => (
              <CollectionGalleryItem
                key={def.id}
                def={def}
                isActive={
                  isDesktopHoverCapable
                    ? hoveredId === def.id
                    : mobilePreviewId === def.id
                }
                isQuickAddOpen={quickAddId === def.id}
                isCampaignPick={def.id === selectedFromCampaign}
                isDesktopHoverCapable={isDesktopHoverCapable}
                reducedMotion={reducedMotion}
                onHoverStart={handleHoverStart}
                onHoverEnd={handleHoverEnd}
                onToggleMobilePreview={handleToggleMobilePreview}
                onToggleQuickAdd={handleToggleQuickAdd}
                onQuickAddVariant={handleQuickAddVariant}
                onOpenDetail={handleOpenDetail}
              />
            ))}
          </div>

          {rowTwo.length > 0 && (
            <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-14 sm:gap-x-6 md:mt-24 md:grid-cols-3 md:gap-x-8 md:gap-y-24 lg:mx-auto lg:w-[75.5%] lg:grid-cols-3">
              {rowTwo.map((def) => (
                <CollectionGalleryItem
                  key={def.id}
                  def={def}
                  isActive={
                    isDesktopHoverCapable
                      ? hoveredId === def.id
                      : mobilePreviewId === def.id
                  }
                  isQuickAddOpen={quickAddId === def.id}
                  isCampaignPick={def.id === selectedFromCampaign}
                  isDesktopHoverCapable={isDesktopHoverCapable}
                  reducedMotion={reducedMotion}
                  onHoverStart={handleHoverStart}
                  onHoverEnd={handleHoverEnd}
                  onToggleMobilePreview={handleToggleMobilePreview}
                  onToggleQuickAdd={handleToggleQuickAdd}
                  onQuickAddVariant={handleQuickAddVariant}
                  onOpenDetail={handleOpenDetail}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Fullscreen Shared-Element 3D Product Detail Experience */}
      <ProductDetailOverlay
        activeId={activeDetailId}
        originRect={originRect}
        reducedMotion={reducedMotion}
        onClose={handleCloseDetail}
        onSelectId={setActiveDetailId}
      />
    </section>
  );
}
