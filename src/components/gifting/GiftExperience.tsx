"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCart } from "@/context/CartContext";
import { useGiftState } from "@/hooks/useGiftState";
import { useGiftCart } from "@/hooks/useGiftCart";
import { FragranceId } from "@/lib/gifting/giftTypes";
import {
  calculateGiftTotal,
  DEFAULT_GIFT_INVENTORY,
} from "@/lib/gifting/giftValidation";
import { GiftBoxScene } from "./GiftBoxScene";
import { GiftProductSelector } from "./GiftProductSelector";
import { GiftProgress } from "./GiftProgress";
import { GiftPersonalization } from "./GiftPersonalization";
import { GiftPurchase } from "./GiftPurchase";

gsap.registerPlugin(ScrollTrigger);

interface GiftExperienceProps {
  /** Optional inventory override for automated testing or live stock sync */
  inventoryMap?: Record<FragranceId, number>;
}

export function GiftExperience({
  inventoryMap = DEFAULT_GIFT_INVENTORY,
}: GiftExperienceProps) {
  const { totalCount, openCart, bagPulseCount } = useCart();

  const sectionRef = useRef<HTMLElement>(null);
  const stagePinRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const bagBtnRef = useRef<HTMLButtonElement>(null);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isSectionActive, setIsSectionActive] = useState(false);
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);
  const [skipWrapTick, setSkipWrapTick] = useState(0);
  const [introPhase, setIntroPhase] = useState<"intro" | "open">("intro");
  const hasInteractedRef = useRef(false);
  const stageRef = useRef<string>("selecting");

  const {
    state,
    dispatch,
    selectedCount,
    isComplete,
    animatingSlots,
    isAnySlotAnimating,
    launchOrigin,
    feedbackError,
    setFeedbackError,
    hasInteracted,
    addFragrance,
    requestRemoveSlot,
    finalizeRemoveSlot,
    finalizeEnterSlot,
    startPersonalise,
    setRecipient,
    setMessage,
    startWrap,
    markReady,
    editGift,
  } = useGiftState(inventoryMap);

  const {
    addGiftToBag,
    addedSuccess,
    dismissAddedSuccess,
    isSubmitting,
  } = useGiftCart({
    state,
    dispatch,
    inventoryMap,
    reducedMotion,
    onError: setFeedbackError,
  });

  // Detect reduced motion & responsive layout breakpoint
  useEffect(() => {
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMedia = () => {
      setReducedMotion(mqMotion.matches);
      setIsMobile(window.innerWidth < 1024);
    };
    updateMedia();

    mqMotion.addEventListener("change", updateMedia);
    window.addEventListener("resize", updateMedia);
    return () => {
      mqMotion.removeEventListener("change", updateMedia);
      window.removeEventListener("resize", updateMedia);
    };
  }, []);

  // Pulse Section 07 bag button when an item lands in cart
  useEffect(() => {
    if (bagPulseCount === 0 || !bagBtnRef.current) return;
    gsap.fromTo(
      bagBtnRef.current,
      { scale: 1 },
      { scale: 1.16, duration: 0.16, yoyo: true, repeat: 1, ease: "power2.out" }
    );
  }, [bagPulseCount]);

  hasInteractedRef.current = hasInteracted;
  stageRef.current = state.stage;

  // Strict viewport-range ownership gate: Section 07 WebGL & overlays are completely
  // inactive, hidden, and inert whenever the visitor is outside Section 07's range.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setIsSectionActive(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        setIsSectionActive(visible);
      },
      { rootMargin: "35% 0px 35% 0px", threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Remove inactive Section 07 controls from keyboard navigation & hit-testing via native inert
  useEffect(() => {
    const pinEl = stagePinRef.current as (HTMLDivElement & { inert?: boolean }) | null;
    if (pinEl) {
      pinEl.inert = !isSectionActive;
    }
  }, [isSectionActive]);

  // GSAP ScrollTrigger choreographed gift box opening (ordered after orea-master via refreshPriority: 50)
  useEffect(() => {
    const pinEl = stagePinRef.current;
    if (!pinEl) return;

    if (reducedMotion) {
      scrollProgressRef.current = 1;
      setIntroPhase("open");
      return;
    }

    // On mobile/portrait-tablet, keep natural vertical scrolling without pinning
    if (isMobile) {
      const ctx = gsap.context(() => {
        ScrollTrigger.create({
          id: "orea-gifting",
          refreshPriority: 50,
          trigger: pinEl,
          start: "top 85%",
          end: "top 20%",
          scrub: 0.5,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            scrollProgressRef.current = Math.max(
              scrollProgressRef.current,
              self.progress
            );
            if (self.progress >= 0.65) {
              setIntroPhase("open");
            }
          },
        });
      }, pinEl);
      return () => ctx.revert();
    }

    // Desktop: cinematic pinned entrance that opens the hinged lid and hands off to interactive mode.
    // Never tears down on state.stage or hasInteracted changes!
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        id: "orea-gifting",
        refreshPriority: 50,
        trigger: pinEl,
        start: "top top",
        end: "+=180%",
        pin: true,
        scrub: 0.65,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
          if (self.progress >= 0.72) {
            setIntroPhase("open");
          } else if (
            self.progress < 0.55 &&
            !hasInteractedRef.current &&
            stageRef.current === "selecting"
          ) {
            setIntroPhase("intro");
          }
        },
      });
    }, pinEl);

    return () => ctx.revert();
  }, [reducedMotion, isMobile]);

  const handleSkipMessage = useCallback(() => {
    setRecipient("");
    setMessage("");
    startWrap();
  }, [setRecipient, setMessage, startWrap]);

  const handleEditGift = useCallback(() => {
    dismissAddedSuccess();
    editGift();
  }, [dismissAddedSuccess, editGift]);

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

  const currentTotal = calculateGiftTotal(state.slots);
  const showSelectorReady =
    introPhase === "open" || hasInteracted || reducedMotion || state.stage !== "selecting";

  return (
    <section
      id="gifting-studio"
      ref={sectionRef}
      aria-labelledby="gifting-heading"
      className="relative isolate z-20 w-full bg-[#301015] text-[#F2E9DC]"
    >
      {/* Seamless Curved Transition from Section 06 Warm Ivory into Deep Burgundy */}
      <div
        aria-hidden="true"
        className="relative -mt-px w-full overflow-hidden bg-[#F8F6F0]"
      >
        <div
          className="h-20 w-full md:h-28"
          style={{
            background:
              "radial-gradient(120% 100% at 50% 100%, #301015 0%, #301015 68%, #F8F6F0 68.5%)",
          }}
        />
      </div>

      {/* Atmospheric Deep Burgundy Studio Container (#301015) */}
      <div
        className="relative w-full"
        style={{
          background:
            "radial-gradient(ellipse 85% 65% at 64% 48%, #43151E 0%, #301015 52%, #240B10 100%)",
        }}
      >
        {/* Minimal Dark Burgundy Sticky Boutique Bar (keeps Bag accessible & flying target live) */}
        <div className="sticky top-0 z-40 border-b border-[#F2E9DC]/10 bg-[#240B10]/88 backdrop-blur-md">
          <div className="flex h-[56px] items-center justify-between px-[5vw] md:h-[62px] md:px-[6vw]">
            <a
              href="#hero"
              onClick={handleScrollTop}
              className="font-editorial text-[19px] font-medium tracking-[0.22em] text-[#F2E9DC] transition-opacity hover:opacity-75"
            >
              ORÉA
            </a>

            <span className="hidden text-[11px] uppercase tracking-[0.26em] text-[#C4A36A] md:inline">
              07 / The Gifting Studio
            </span>

            <button
              ref={bagBtnRef}
              type="button"
              data-bag-icon="true"
              onClick={openCart}
              aria-label={`Shopping bag with ${totalCount} items`}
              className="inline-flex min-h-[44px] items-center gap-2 text-[12px] font-normal tracking-[0.14em] text-[#F2E9DC] transition-opacity hover:opacity-75"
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

        {/* Pinned Interactive Stage — hidden & inert outside Section 07 active range while preserving layout height */}
        <div
          ref={stagePinRef}
          aria-hidden={!isSectionActive}
          className={`relative mx-auto flex min-h-[calc(100vh-56px)] w-full max-w-[1680px] flex-col justify-between px-[5vw] py-[clamp(16px,2.4vh,34px)] lg:min-h-[calc(100vh-62px)] lg:flex-row lg:items-center lg:gap-8 lg:px-[5.5vw] ${
            isSectionActive ? "visible pointer-events-auto" : "invisible pointer-events-none"
          }`}
          style={{
            paddingBottom: "max(24px, env(safe-area-inset-bottom))",
          }}
        >
          {/* ========================================================== */}
          {/* LEFT COLUMN (Desktop 40%) / TOP HEADER + LOWER CONTROLS (Mobile) */}
          {/* ========================================================== */}
          <div className="order-1 flex w-full flex-col justify-center lg:w-[41%] lg:max-w-[560px]">
            {state.stage === "selecting" && (
              <div className="space-y-5 lg:space-y-6">
                {/* Editorial Eyebrow + Headline */}
                <div>
                  <div className="flex items-center gap-3">
                    <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#C7A56B]">
                      07 / THE GIFTING STUDIO
                    </p>
                    <span className="font-script text-[24px] leading-none text-[#C7A56B] md:text-[28px]">
                      Made by you.
                    </span>
                  </div>

                  <h2
                    id="gifting-heading"
                    className="font-editorial mt-3 text-[clamp(44px,5.2vw,80px)] font-normal leading-[0.9] tracking-[-0.025em] text-[#F3EBDD]"
                  >
                    {showSelectorReady ? (
                      <>
                        Create
                        <br />
                        <span className="italic text-[#FFF9F0]">your trio.</span>
                      </>
                    ) : (
                      <>
                        The art
                        <br />
                        <span className="italic text-[#FFF9F0]">of gifting.</span>
                      </>
                    )}
                  </h2>

                  <p className="mt-3 max-w-md text-[13px] leading-relaxed text-[#CFBDB1] md:text-[14px]">
                    {showSelectorReady
                      ? "Choose three fragrances to make it yours."
                      : "Three fragrances. One unforgettable gift."}
                  </p>
                </div>

                {/* Desktop 7-Fragrance Compact Gallery (hidden on mobile where it sits below the 3D box) */}
                <div
                  className={`hidden transition-all duration-700 lg:block ${
                    showSelectorReady
                      ? "translate-y-0 opacity-100"
                      : "translate-y-3 opacity-85"
                  }`}
                >
                  <GiftProductSelector
                    slots={state.slots}
                    disabled={isAnySlotAnimating}
                    inventoryMap={inventoryMap}
                    layout="desktop"
                    onSelect={addFragrance}
                  />
                </div>

                {feedbackError && (
                  <p
                    role="alert"
                    className="border-l-2 border-[#C7A56B] bg-[#260C12]/65 px-3.5 py-2 text-[12px] text-[#FFF9F0]"
                  >
                    {feedbackError}
                  </p>
                )}

                {/* Desktop 3/3 Completion Action */}
                {isComplete && (
                  <div className="hidden flex-col gap-3 pt-1 lg:flex">
                    <div className="flex items-center justify-between border-t border-[#F3EBDD]/15 pt-3 text-[12px] text-[#CFBDB1]">
                      <span>3 × 30 ml Bespoke Coffret</span>
                      <span className="font-editorial text-xl text-[#FFF9F0]">
                        €{currentTotal}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={isAnySlotAnimating}
                      onClick={startPersonalise}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#F3EBDD] px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.24em] text-[#260C12] transition-all hover:bg-[#FFF9F0] disabled:opacity-45"
                    >
                      <span>Personalise your gift</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {state.stage === "personalising" && (
              <GiftPersonalization
                recipient={state.recipient}
                message={state.message}
                onRecipientChange={setRecipient}
                onMessageChange={setMessage}
                onWrap={startWrap}
                onSkip={handleSkipMessage}
                onBack={editGift}
              />
            )}

            {state.stage === "wrapping" && (
              <div className="space-y-5">
                <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#C7A56B]">
                  07 / PREPARING YOUR COFFRET
                </p>
                <h3 className="font-editorial text-[clamp(38px,4.4vw,64px)] font-normal leading-[0.94] tracking-[-0.02em] text-[#F3EBDD]">
                  Finishing
                  <br />
                  <span className="italic text-[#FFF9F0]">your gift.</span>
                </h3>
                <p className="max-w-sm text-[13px] leading-relaxed text-[#CFBDB1]">
                  Sealing your bespoke trio inside our warm ivory cotton coffret
                  and tying a champagne-gold satin ribbon.
                </p>
                <button
                  type="button"
                  onClick={() => setSkipWrapTick((t) => t + 1)}
                  className="inline-flex min-h-[40px] items-center border-b border-[#C7A56B]/55 pb-1 text-[11px] uppercase tracking-[0.22em] text-[#C7A56B] transition-opacity hover:opacity-80"
                >
                  Skip animation →
                </button>
              </div>
            )}

            {(state.stage === "ready" || state.stage === "adding") && (
              <GiftPurchase
                state={state}
                isSubmitting={isSubmitting}
                addedSuccess={addedSuccess}
                errorMessage={feedbackError}
                onAddGift={addGiftToBag}
                onEditGift={handleEditGift}
                onViewBag={openCart}
                onContinueExploring={dismissAddedSuccess}
              />
            )}
          </div>

          {/* ========================================================== */}
          {/* RIGHT COLUMN (Desktop 59%) / CENTER STAGE (Mobile)         */}
          {/* ========================================================== */}
          <div className="order-2 flex w-full flex-col items-center justify-center lg:h-full lg:w-[59%]">
            <div className="relative h-[44vh] min-h-[310px] w-full sm:h-[48vh] lg:h-[78vh] lg:max-h-[720px]">
              <GiftBoxScene
                state={state}
                scrollProgressRef={scrollProgressRef}
                hasInteracted={hasInteracted}
                isActive={isSectionActive}
                animatingSlots={animatingSlots}
                launchOrigin={launchOrigin}
                hoveredSlot={hoveredSlot}
                skipWrapTick={skipWrapTick}
                isMobile={isMobile}
                reducedMotion={reducedMotion}
                onEnterComplete={finalizeEnterSlot}
                onRemoveComplete={finalizeRemoveSlot}
                onRequestRemove={requestRemoveSlot}
                onHoverSlot={setHoveredSlot}
                onWrapComplete={markReady}
              />
            </div>

            {/* Progress Indicator Below the 3D Gift Box */}
            {state.stage === "selecting" && (
              <GiftProgress
                selectedCount={selectedCount}
                className="mt-2 w-full"
              />
            )}

            {state.stage === "ready" && (
              <p className="mt-2 hidden text-[10px] uppercase tracking-[0.24em] text-[#CFBDB1]/65 lg:block">
                Move pointer gently to inspect your wrapped coffret
              </p>
            )}
          </div>

          {/* ========================================================== */}
          {/* MOBILE / PORTRAIT-TABLET LOWER SWIPEABLE SELECTOR & CTA    */}
          {/* ========================================================== */}
          {state.stage === "selecting" && (
            <div className="order-3 mt-4 w-full space-y-4 lg:hidden">
              <GiftProductSelector
                slots={state.slots}
                disabled={isAnySlotAnimating}
                inventoryMap={inventoryMap}
                layout="mobile"
                onSelect={addFragrance}
              />

              {isComplete && (
                <button
                  type="button"
                  disabled={isAnySlotAnimating}
                  onClick={startPersonalise}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#F3EBDD] px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.24em] text-[#260C12] transition-all hover:bg-[#FFF9F0] disabled:opacity-45"
                >
                  <span>Personalise your gift · €{currentTotal}</span>
                  <span aria-hidden="true">→</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
