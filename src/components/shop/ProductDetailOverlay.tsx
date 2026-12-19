"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import gsap from "gsap";
import { X, ArrowLeft, ArrowRight, Plus, Minus, Check } from "lucide-react";
import {
  COLLECTION_GALLERY_ORDER,
  ParfumDefinition,
  ParfumId,
  getParfumById,
} from "@/data/products/parfumCollection";
import { FRAGRANCE_WORLDS } from "@/data/products/fragranceWorlds";
import { useCart } from "@/context/CartContext";
import { CameraPreset, ShopBottleViewer } from "./ShopBottleViewer";
import { EngravingPanel } from "./EngravingPanel";
import { EngravingSpec } from "@/lib/engraving/engravingConfig";

interface ProductDetailOverlayProps {
  activeId: ParfumId | null;
  originRect: DOMRect | null;
  reducedMotion: boolean;
  onClose: () => void;
  onSelectId: (id: ParfumId) => void;
}

export function ProductDetailOverlay({
  activeId,
  originRect,
  reducedMotion,
  onClose,
  onSelectId,
}: ProductDetailOverlayProps) {
  const { addItem, openCart, totalCount, triggerBagPulse } = useCart();

  const overlayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const flyProxyRef = useRef<HTMLImageElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const [selectedVariantIdx, setSelectedVariantIdx] = useState(2); // Default 100 ml
  const [quantity, setQuantity] = useState(1);
  const [notesExpanded, setNotesExpanded] = useState(true);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("front");
  const [presetTick, setPresetTick] = useState(0);
  const [engraving, setEngraving] = useState<EngravingSpec>({
    text: "",
    finish: "champagne-gold",
    font: "classic-serif",
    confirmed: false,
  });
  const [engravingRevealTick, setEngravingRevealTick] = useState(0);
  const [switchDir, setSwitchDir] = useState<-1 | 0 | 1>(0);
  const [addedState, setAddedState] = useState(false);
  const [viewerMounted, setViewerMounted] = useState(false);

  const def: ParfumDefinition | null = activeId ? getParfumById(activeId) : null;
  const world = def ? FRAGRANCE_WORLDS[def.id] : null;

  // Reset local selections when active fragrance changes
  useEffect(() => {
    if (!activeId) return;
    setSelectedVariantIdx(2);
    setQuantity(1);
    setCameraPreset("front");
    setPresetTick((t) => t + 1);
    setAddedState(false);
  }, [activeId]);

  // Lock Lenis + body scroll and run shared-element FLIP entrance when opening
  useEffect(() => {
    if (!activeId || !def) {
      setViewerMounted(false);
      return;
    }

    const lenis = (
      window as unknown as {
        __solisLenis?: { stop: () => void; start: () => void };
      }
    ).__solisLenis;
    lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const ctx = gsap.context(() => {
      if (overlayRef.current) {
        gsap.fromTo(
          overlayRef.current,
          { opacity: 0 },
          {
            opacity: 1,
            duration: reducedMotion ? 0.15 : 0.48,
            ease: "power2.out",
          }
        );
      }

      // Shared-element FLIP flight from gallery bottle rect into detail stage
      if (originRect && stageRef.current && flyProxyRef.current && !reducedMotion) {
        const dest = stageRef.current.getBoundingClientRect();
        const proxy = flyProxyRef.current;
        const dx = originRect.left + originRect.width / 2 - (dest.left + dest.width / 2);
        const dy = originRect.top + originRect.height / 2 - (dest.top + dest.height / 2);
        const startScale = Math.max(0.35, Math.min(1, originRect.height / Math.max(1, dest.height * 0.72)));

        gsap.set(proxy, {
          opacity: 1,
          x: dx,
          y: dy,
          scale: startScale,
          display: "block",
        });

        gsap.to(proxy, {
          x: 0,
          y: 0,
          scale: 1,
          duration: 0.78,
          ease: "power3.inOut",
          onComplete: () => {
            setViewerMounted(true);
            gsap.to(proxy, {
              opacity: 0,
              duration: 0.32,
              ease: "power2.out",
              onComplete: () => {
                if (proxy) proxy.style.display = "none";
              },
            });
          },
        });
      } else {
        setViewerMounted(true);
      }

      if (panelRef.current) {
        gsap.fromTo(
          panelRef.current,
          { opacity: 0, x: reducedMotion ? 0 : 28 },
          {
            opacity: 1,
            x: 0,
            duration: reducedMotion ? 0.15 : 0.65,
            delay: reducedMotion ? 0 : 0.22,
            ease: "power3.out",
          }
        );
      }
    }, overlayRef);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowRight") {
        const curIdx = COLLECTION_GALLERY_ORDER.indexOf(activeId);
        const nextId =
          COLLECTION_GALLERY_ORDER[(curIdx + 1) % COLLECTION_GALLERY_ORDER.length];
        setSwitchDir(1);
        onSelectId(nextId);
      } else if (e.key === "ArrowLeft") {
        const curIdx = COLLECTION_GALLERY_ORDER.indexOf(activeId);
        const prevId =
          COLLECTION_GALLERY_ORDER[
            (curIdx - 1 + COLLECTION_GALLERY_ORDER.length) %
              COLLECTION_GALLERY_ORDER.length
          ];
        setSwitchDir(-1);
        onSelectId(prevId);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      ctx.revert();
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      lenis?.start();
    };
  }, [activeId, def, originRect, reducedMotion, onClose, onSelectId]);

  const handleStep = useCallback(
    (dir: -1 | 1) => {
      if (!activeId) return;
      const curIdx = COLLECTION_GALLERY_ORDER.indexOf(activeId);
      const nextIdx =
        (curIdx + dir + COLLECTION_GALLERY_ORDER.length) %
        COLLECTION_GALLERY_ORDER.length;
      setSwitchDir(dir);
      onSelectId(COLLECTION_GALLERY_ORDER[nextIdx]);
    },
    [activeId, onSelectId]
  );

  const handleAddToBag = useCallback(() => {
    if (!def) return;
    const variant = def.variants[selectedVariantIdx] ?? def.variants[2];
    const cleanEngraving = engraving.text.trim();
    const engravingSuffix = cleanEngraving
      ? `-eng-${cleanEngraving.toLowerCase().replace(/\s+/g, "_")}-${engraving.finish}-${engraving.font}`
      : "";
    const cartPayload = {
      id: `${def.id}-${variant.volume.replace(/\s+/g, "")}${engravingSuffix}`,
      name: def.name,
      subtitle: cleanEngraving
        ? `Eau de Parfum · ${variant.volume} · Preview: “${cleanEngraving}”`
        : `Eau de Parfum · ${variant.volume}`,
      volume: variant.volume,
      sku: variant.sku,
      price: variant.price,
      image: def.galleryImage,
    };

    // Curved Bézier flying miniature perfume animation toward visible Bag icon
    const stageEl = stageRef.current;
    const bagTargets = Array.from(
      document.querySelectorAll<HTMLElement>("[data-bag-icon='true']")
    );
    const visibleBag =
      bagTargets.find((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && r.top >= -10 && r.top < window.innerHeight;
      }) ?? bagTargets[0];

    // Immediately persist cart item so Bag count updates reliably, then animate visual flight to Bag icon
    addItem(cartPayload, { quantity, openDrawer: false });

    if (stageEl && visibleBag && !reducedMotion) {
      const startRect = stageEl.getBoundingClientRect();
      const endRect = visibleBag.getBoundingClientRect();

      const startX = startRect.left + startRect.width * 0.5;
      const startY = startRect.top + startRect.height * 0.48;
      const endX = endRect.left + endRect.width * 0.5;
      const endY = endRect.top + endRect.height * 0.5;
      const ctrlX = (startX + endX) * 0.5 + 80;
      const ctrlY = Math.min(startY, endY) - 110;

      const flyer = document.createElement("img");
      flyer.src = def.galleryImage;
      flyer.alt = "";
      flyer.setAttribute("aria-hidden", "true");
      Object.assign(flyer.style, {
        position: "fixed",
        left: "0px",
        top: "0px",
        width: "140px",
        height: "175px",
        objectFit: "contain",
        pointerEvents: "none",
        zIndex: "95",
        transformOrigin: "center center",
        willChange: "transform, opacity",
        WebkitMaskImage:
          "linear-gradient(to bottom, black 0%, black 79%, transparent 87%)",
        maskImage:
          "linear-gradient(to bottom, black 0%, black 79%, transparent 87%)",
      });
      document.body.appendChild(flyer);

      const proxy = { t: 0 };
      gsap.to(proxy, {
        t: 1,
        duration: 0.72,
        ease: "power2.inOut",
        onUpdate: () => {
          const t = proxy.t;
          const omt = 1 - t;
          const x = omt * omt * startX + 2 * omt * t * ctrlX + t * t * endX;
          const y = omt * omt * startY + 2 * omt * t * ctrlY + t * t * endY;
          const sc = 1 - t * 0.82;
          const rot = Math.sin(t * Math.PI) * 14;
          const op = t < 0.82 ? 1 : 1 - (t - 0.82) / 0.18;
          flyer.style.transform = `translate3d(${(x - 70).toFixed(1)}px, ${(
            y - 87.5
          ).toFixed(1)}px, 0) scale(${sc.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;
          flyer.style.opacity = op.toFixed(3);
        },
        onComplete: () => {
          flyer.remove();
          triggerBagPulse();
        },
      });
    }

    setAddedState(true);
    setTimeout(() => setAddedState(false), 1800);
  }, [def, selectedVariantIdx, quantity, reducedMotion, addItem, triggerBagPulse, engraving]);

  if (!activeId || !def || !world) return null;

  const variant = def.variants[selectedVariantIdx] ?? def.variants[2];
  const dark = def.isDarkDetail;
  const ink = dark ? "#F8F6F0" : "#191814";
  const mutedInk = dark ? "rgba(248,246,240,0.68)" : "#716C65";
  const borderCol = dark ? "rgba(248,246,240,0.16)" : "rgba(25,24,20,0.14)";
  const accent = world.accent;
  const displayIndex = COLLECTION_GALLERY_ORDER.indexOf(def.id) + 1;

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${def.name} Product Details`}
      className="fixed inset-0 z-[70] flex flex-col overflow-y-auto lg:flex-row lg:overflow-hidden"
      style={{
        backgroundColor: def.detailBg,
        color: ink,
        transition: "background-color 650ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
    >
      {/* Top Overlay Controls (Bag + Close) */}
      <div className="pointer-events-none fixed left-0 right-0 top-0 z-30 flex items-center justify-between px-[5vw] py-5 lg:px-[3.5vw]">
        <div className="pointer-events-auto flex items-center gap-3">
          <span className="font-editorial text-lg tracking-[0.22em]">ORÉA</span>
          <span
            className="text-[11px] uppercase tracking-[0.22em]"
            style={{ color: mutedInk }}
          >
            0{displayIndex} / 07
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-3">
          <button
            type="button"
            data-bag-icon="true"
            onClick={openCart}
            aria-label={`Open shopping bag (${totalCount} items)`}
            className="inline-flex min-h-[42px] items-center gap-2 px-3 text-[11px] uppercase tracking-[0.2em] transition-opacity hover:opacity-70"
            style={{ color: ink }}
          >
            <span>Bag ({totalCount})</span>
          </button>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close product view"
            className="flex h-10 w-10 items-center justify-center rounded-full border transition-colors"
            style={{ borderColor: borderCol, color: ink }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* LEFT SIDE (56% desktop): Interactive 3D Perfume Viewer Stage */}
      <div
        ref={stageRef}
        className="relative flex h-[54svh] w-full shrink-0 items-center justify-center pt-14 lg:h-full lg:w-[56%] lg:pt-0"
      >
        {/* Subtle studio radial glow behind bottle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: dark
              ? "radial-gradient(circle at 50% 50%, rgba(203,153,84,0.14) 0%, rgba(33,24,22,0) 64%)"
              : "radial-gradient(circle at 50% 48%, rgba(255,253,248,0.72) 0%, rgba(255,253,248,0) 66%)",
          }}
        />

        {/* Shared-Element FLIP Transition Proxy Image */}
        <img
          ref={flyProxyRef}
          src={def.galleryImage}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute z-20 hidden h-[66%] w-auto object-contain"
        />

        {/* Realtime 3D Inspector */}
        {viewerMounted && (
          <ShopBottleViewer
            def={def}
            mode="detail"
            cameraPreset={cameraPreset}
            presetTick={presetTick}
            switchDir={switchDir}
            reducedMotion={reducedMotion}
            engraving={engraving}
            engravingRevealTick={engravingRevealTick}
          />
        )}

        {/* Bottom 3D Stage Controls: Drag Cue + Camera Presets */}
        <div className="absolute bottom-5 left-0 right-0 z-20 flex flex-wrap items-center justify-between gap-3 px-[5vw] lg:bottom-8 lg:px-[3.5vw]">
          <span
            className="text-[11px] uppercase tracking-[0.22em]"
            style={{ color: mutedInk }}
          >
            Drag to explore ↔
          </span>

          <div className="flex items-center gap-4 text-[11px] uppercase tracking-[0.18em]">
            {(
              [
                { id: "front", label: "Front" },
                { id: "detail", label: "Cap Detail" },
                { id: "reset", label: "Reset" },
              ] as const
            ).map((btn) => {
              const active =
                btn.id !== "reset" && cameraPreset === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => {
                    setCameraPreset(btn.id);
                    setPresetTick((t) => t + 1);
                  }}
                  className="relative pb-1 transition-opacity hover:opacity-100"
                  style={{
                    color: active ? ink : mutedInk,
                    opacity: active ? 1 : 0.78,
                  }}
                >
                  {btn.label}
                  {active && (
                    <span
                      className="absolute bottom-0 left-0 h-px w-full"
                      style={{ backgroundColor: accent }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* RIGHT SIDE (44% desktop): Luxury Editorial Purchase & Notes Panel */}
      <div
        ref={panelRef}
        className="flex flex-1 flex-col justify-between px-[6vw] pb-10 pt-6 lg:h-full lg:overflow-y-auto lg:border-l lg:px-[4.5vw] lg:pb-10 lg:pt-24"
        style={{ borderColor: borderCol }}
      >
        <div>
          {/* Prev / Next Fragrance Switcher */}
          <div className="flex items-center justify-between">
            <span
              className="text-[11px] font-medium uppercase tracking-[0.26em]"
              style={{ color: accent }}
            >
              ORÉA · {def.category}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                aria-label="Previous fragrance"
                className="flex h-9 w-9 items-center justify-center rounded-full border transition-opacity hover:opacity-70"
                style={{ borderColor: borderCol }}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleStep(1)}
                aria-label="Next fragrance"
                className="flex h-9 w-9 items-center justify-center rounded-full border transition-opacity hover:opacity-70"
                style={{ borderColor: borderCol }}
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Product Heading */}
          <h2 className="font-editorial mt-4 text-[clamp(36px,4.2vw,58px)] font-normal leading-[0.98] tracking-[-0.02em]">
            {def.name}
          </h2>
          <p
            className="mt-2 text-[11px] uppercase tracking-[0.24em]"
            style={{ color: mutedInk }}
          >
            Eau de Parfum · {variant.sku}
          </p>

          <p
            className="mt-5 max-w-md text-sm leading-relaxed"
            style={{ color: mutedInk }}
          >
            {def.description}
          </p>

          {/* Size / Volume Selector */}
          <div className="mt-8">
            <div className="flex items-baseline justify-between">
              <span
                className="text-[11px] uppercase tracking-[0.22em]"
                style={{ color: mutedInk }}
              >
                Select Volume
              </span>
              <span className="font-editorial text-2xl">
                €{variant.price}
              </span>
            </div>

            <div
              className="mt-3 flex items-center gap-7 border-b pb-3"
              style={{ borderColor: borderCol }}
            >
              {def.variants.map((v, idx) => {
                const isSelected = idx === selectedVariantIdx;
                return (
                  <button
                    key={v.volume}
                    type="button"
                    onClick={() => setSelectedVariantIdx(idx)}
                    className="relative pb-2 text-xs font-medium uppercase tracking-[0.18em] transition-opacity hover:opacity-100"
                    style={{
                      color: isSelected ? ink : mutedInk,
                      opacity: isSelected ? 1 : 0.72,
                    }}
                  >
                    {v.volume}
                    <span
                      className="absolute -bottom-[13px] left-0 h-[1.5px] w-full origin-left transition-transform duration-300"
                      style={{
                        backgroundColor: accent,
                        transform: isSelected ? "scaleX(1)" : "scaleX(0)",
                      }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Feature 03: Optional Real-Time Personalized Bottle Engraving */}
          <EngravingPanel
            fragranceId={def.id}
            value={engraving}
            onChange={setEngraving}
            onConfirmReveal={() => {
              setCameraPreset("engraving");
              setPresetTick((t) => t + 1);
              setEngravingRevealTick((t) => t + 1);
            }}
            isDark={dark}
          />

          {/* Quantity + Add to Bag Action */}
          <div className="mt-7 flex items-stretch gap-3">
            <div
              className="inline-flex items-center border px-2"
              style={{ borderColor: borderCol }}
            >
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-11 w-9 items-center justify-center opacity-70 transition-opacity hover:opacity-100"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[24px] text-center text-xs font-medium">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(9, q + 1))}
                aria-label="Increase quantity"
                className="flex h-11 w-9 items-center justify-center opacity-70 transition-opacity hover:opacity-100"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToBag}
              className="flex flex-1 items-center justify-center gap-2 px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.24em] transition-opacity hover:opacity-90"
              style={{
                backgroundColor: dark ? "#F8F6F0" : "#191814",
                color: dark ? "#191814" : "#F8F6F0",
              }}
            >
              {addedState ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Added to Bag</span>
                </>
              ) : (
                <span>
                  Add to Bag — €{variant.price * quantity}
                </span>
              )}
            </button>
          </div>

          {/* Expandable Olfactory Architecture (Top / Heart / Base) */}
          <div
            className="mt-8 border-t pt-5"
            style={{ borderColor: borderCol }}
          >
            <button
              type="button"
              onClick={() => setNotesExpanded((v) => !v)}
              aria-expanded={notesExpanded}
              className="flex w-full items-center justify-between text-left"
            >
              <span className="text-[11px] font-medium uppercase tracking-[0.24em]">
                Fragrance Architecture
              </span>
              <span className="text-xs" style={{ color: mutedInk }}>
                {notesExpanded ? "−" : "+"}
              </span>
            </button>

            {notesExpanded && (
              <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                {(["top", "heart", "base"] as const).map((tier) => (
                  <div key={tier}>
                    <p
                      className="text-[10px] uppercase tracking-[0.22em]"
                      style={{ color: accent }}
                    >
                      {world.notes[tier].label}
                    </p>
                    <p className="font-editorial mt-1 text-base">
                      {world.notes[tier].ingredients}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Subtle Boutique Footnote */}
        <p
          className="mt-8 text-[11px] tracking-[0.06em]"
          style={{ color: mutedInk }}
        >
          Concept boutique preview · Editable catalog pricing &amp; local bag
          persistence.
        </p>
      </div>
    </div>
  );
}
