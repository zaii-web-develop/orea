"use client";

import { useCallback, useRef, useState } from "react";
import gsap from "gsap";
import { useCart } from "@/context/CartContext";
import {
  FragranceId,
  GiftAction,
  GiftState,
} from "@/lib/gifting/giftTypes";
import {
  DEFAULT_GIFT_INVENTORY,
  validateAndBuildGiftBundle,
} from "@/lib/gifting/giftValidation";

interface UseGiftCartOptions {
  state: GiftState;
  dispatch: React.Dispatch<GiftAction>;
  inventoryMap?: Record<FragranceId, number>;
  reducedMotion?: boolean;
  onError?: (msg: string) => void;
}

/**
 * Integrates the custom 3-fragrance gift box atomically into the existing
 * Section 06 CartContext (local demonstration boutique bag) and choreographs
 * the miniature wrapped gift box flight into the shopping bag icon.
 */
export function useGiftCart({
  state,
  dispatch,
  inventoryMap = DEFAULT_GIFT_INVENTORY,
  reducedMotion = false,
  onError,
}: UseGiftCartOptions) {
  const { addItem, openCart, triggerBagPulse } = useCart();
  const [addedSuccess, setAddedSuccess] = useState(false);
  const submittingRef = useRef(false);

  const animateMiniBoxToBag = useCallback(
    (sourceEl: HTMLElement | null) => {
      if (reducedMotion || typeof document === "undefined") {
        triggerBagPulse();
        return;
      }

      // Find the visible shopping bag button (Section 06 sticky bar or Hero nav)
      const bagButtons = Array.from(
        document.querySelectorAll<HTMLElement>('[data-bag-icon="true"]')
      );
      const visibleBag =
        bagButtons.find((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight;
        }) ?? bagButtons[0];

      const endRect = visibleBag
        ? visibleBag.getBoundingClientRect()
        : {
            left: window.innerWidth - 56,
            top: 28,
            width: 32,
            height: 32,
          };

      const startRect = sourceEl
        ? sourceEl.getBoundingClientRect()
        : {
            left: window.innerWidth * 0.62,
            top: window.innerHeight * 0.48,
            width: 80,
            height: 44,
          };

      const startX = startRect.left + startRect.width * 0.5;
      const startY = startRect.top + startRect.height * 0.5;
      const endX = endRect.left + endRect.width * 0.5;
      const endY = endRect.top + endRect.height * 0.5;

      // Miniature wrapped ivory & champagne-gold gift box element
      const flyer = document.createElement("div");
      flyer.setAttribute("aria-hidden", "true");
      flyer.style.cssText = `
        position: fixed;
        left: 0;
        top: 0;
        width: 58px;
        height: 34px;
        margin-left: -29px;
        margin-top: -17px;
        z-index: 120;
        pointer-events: none;
        border-radius: 3px;
        background: linear-gradient(145deg, #F8F3E8 0%, #E7DBC7 100%);
        border: 1px solid rgba(199, 165, 107, 0.85);
        box-shadow: 0 12px 28px rgba(20, 6, 10, 0.55);
        transform: translate3d(${startX}px, ${startY}px, 0) scale(1);
      `;
      // Gold cross ribbon inside the miniature box
      const hRib = document.createElement("div");
      hRib.style.cssText =
        "position:absolute;inset:0;top:50%;height:5px;margin-top:-2.5px;background:linear-gradient(90deg,#B28B4E,#E0C28A,#B28B4E);";
      const vRib = document.createElement("div");
      vRib.style.cssText =
        "position:absolute;inset:0;left:50%;width:5px;margin-left:-2.5px;background:linear-gradient(180deg,#B28B4E,#E0C28A,#B28B4E);";
      flyer.appendChild(hRib);
      flyer.appendChild(vRib);
      document.body.appendChild(flyer);

      const ctrlX = (startX + endX) * 0.5 + (startX > endX ? 70 : -70);
      const ctrlY = Math.min(startY, endY) - 120;
      const prog = { t: 0 };

      gsap.to(prog, {
        t: 1,
        duration: 0.95,
        ease: "power2.inOut",
        onUpdate() {
          const t = prog.t;
          const inv = 1 - t;
          const x = inv * inv * startX + 2 * inv * t * ctrlX + t * t * endX;
          const y = inv * inv * startY + 2 * inv * t * ctrlY + t * t * endY;
          const scale = 1 - t * 0.72;
          const rot = t * 24;
          const opacity = t > 0.86 ? (1 - t) / 0.14 : 1;
          flyer.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale}) rotate(${rot}deg)`;
          flyer.style.opacity = String(opacity);
        },
        onComplete() {
          flyer.remove();
          triggerBagPulse();
        },
      });
    },
    [reducedMotion, triggerBagPulse]
  );

  const addGiftToBag = useCallback(
    async (sourceEl?: HTMLElement | null) => {
      // Prevent duplicate submissions
      if (submittingRef.current || state.stage !== "ready") return false;
      submittingRef.current = true;
      dispatch({ type: "ADDING" });

      try {
        const result = validateAndBuildGiftBundle(
          state.slots,
          { recipient: state.recipient, message: state.message },
          inventoryMap
        );

        if (!result.ok) {
          dispatch({ type: "ADD_FAILED" });
          onError?.(result.reason);
          return false;
        }

        const { bundle } = result;

        // Atomic addition into the existing Section 06 CartContext
        addItem(
          {
            id: bundle.bundleId,
            name: "ORÉA Bespoke Trio Gift Box",
            price: bundle.totalPrice,
            subtitle: "3 × 30 ml Eau de Parfum · Ivory & Gold Coffret",
            volume: "3 × 30 ml",
            sku: bundle.bundleId,
            image: "/collection/signature.webp",
            giftBundle: {
              type: bundle.type,
              bundleId: bundle.bundleId,
              items: bundle.items,
              personalization: bundle.personalization,
              packaging: bundle.packaging,
            },
          },
          { quantity: 1, openDrawer: false }
        );

        // Confirmation & miniature flight only AFTER cart update succeeds
        setAddedSuccess(true);
        animateMiniBoxToBag(sourceEl ?? null);
        // Return stage to ready so user can still edit or view bag cleanly
        dispatch({ type: "ADD_FAILED" });
        return true;
      } catch {
        dispatch({ type: "ADD_FAILED" });
        onError?.("Could not add your gift box to the bag. Please try again.");
        return false;
      } finally {
        submittingRef.current = false;
      }
    },
    [
      state.stage,
      state.slots,
      state.recipient,
      state.message,
      inventoryMap,
      dispatch,
      addItem,
      onError,
      animateMiniBoxToBag,
    ]
  );

  const dismissAddedSuccess = useCallback(() => {
    setAddedSuccess(false);
  }, []);

  return {
    addGiftToBag,
    addedSuccess,
    dismissAddedSuccess,
    openCart,
    isSubmitting: state.stage === "adding",
  };
}
