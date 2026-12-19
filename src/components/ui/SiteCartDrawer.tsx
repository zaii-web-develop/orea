"use client";

import React, { useEffect, useState } from "react";
import { X, Plus, Minus, Trash2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { OptimizedMedia } from "@/components/media/OptimizedMedia";

export function SiteCartDrawer() {
  const {
    items,
    isOpen,
    subtotal,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const [noticeOpen, setNoticeOpen] = useState(false);

  // Pause Lenis scroll and listen for Escape when drawer is open
  useEffect(() => {
    if (!isOpen) return;
    const lenis = (
      window as unknown as {
        __solisLenis?: { stop: () => void; start: () => void };
      }
    ).__solisLenis;
    lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      lenis?.start();
    };
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex justify-end bg-[#171613]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div className="absolute inset-0" onClick={closeCart} />

      <aside className="relative z-10 flex h-full w-full max-w-[440px] flex-col bg-[#F8F6F0] text-[#191814] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#191814]/10 px-7 py-6">
          <div>
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#716C65]">
              ORÉA · Haute Parfumerie
            </p>
            <h2 className="font-editorial mt-1 text-2xl font-normal tracking-[-0.01em]">
              Shopping Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close Shopping Bag"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#191814]/15 text-[#191814] transition-colors hover:bg-[#191814] hover:text-[#F8F6F0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Item List */}
        <div className="flex-1 overflow-y-auto px-7 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-editorial text-2xl text-[#191814]/75">
                Your bag is empty.
              </p>
              <p className="mt-2 max-w-[260px] text-xs leading-relaxed text-[#716C65]">
                Explore the seven ORÉA Eau de Parfum creations in the collection
                below to begin your selection.
              </p>
              <button
                type="button"
                onClick={closeCart}
                className="mt-6 border-b border-[#191814] pb-1 text-[11px] uppercase tracking-[0.22em] text-[#191814] transition-opacity hover:opacity-65"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#191814]/10">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-4 py-5"
                >
                  {/* Miniature Product Thumbnail */}
                  <div className="flex h-20 w-16 shrink-0 items-center justify-center overflow-hidden bg-[#F1EDE5]">
                    {item.image ? (
                      <OptimizedMedia
                        src={item.image}
                        fallbackSrc="/collection/signature.webp"
                        alt={item.name}
                        width={64}
                        height={80}
                        className="h-full w-full object-contain p-1"
                      />
                    ) : (
                      <span className="font-editorial text-[10px] tracking-[0.2em] text-[#716C65]">
                        ORÉA
                      </span>
                    )}
                  </div>

                  {/* Product Meta & Quantity */}
                  <div className="min-w-0 flex-1">
                    <h3 className="font-editorial truncate text-lg font-medium text-[#191814]">
                      {item.name}
                    </h3>
                    <p className="mt-0.5 text-[11px] uppercase tracking-[0.16em] text-[#716C65]">
                      {item.volume
                        ? `Eau de Parfum · ${item.volume}`
                        : item.subtitle ?? "Eau de Parfum"}
                    </p>
                    {item.giftBundle && (
                      <div className="mt-1.5 space-y-1 border-l border-[#B28A4E]/45 pl-2.5 text-[11px] leading-snug text-[#5C564F]">
                        <p>
                          {item.giftBundle.items
                            .map((sub) =>
                              sub.quantity > 1
                                ? `${sub.quantity}× ${sub.fragranceName}`
                                : sub.fragranceName
                            )
                            .join(" · ")}
                        </p>
                        {item.giftBundle.personalization.recipient && (
                          <p className="text-[10px] uppercase tracking-[0.14em] text-[#8E6F3E]">
                            For {item.giftBundle.personalization.recipient}
                          </p>
                        )}
                        {item.giftBundle.personalization.message && (
                          <p className="italic text-[#716C65]">
                            “{item.giftBundle.personalization.message}”
                          </p>
                        )}
                      </div>
                    )}
                    <p className="mt-1 text-[11px] text-[#716C65]">
                      €{item.price.toFixed(0)} each
                    </p>

                    <div className="mt-2.5 inline-flex items-center gap-3 border border-[#191814]/15 px-2.5 py-1">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, -1)}
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="flex h-6 w-6 items-center justify-center opacity-65 transition-opacity hover:opacity-100"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="min-w-[16px] text-center text-xs font-medium">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, 1)}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="flex h-6 w-6 items-center justify-center opacity-65 transition-opacity hover:opacity-100"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  {/* Line Total & Remove */}
                  <div className="flex flex-col items-end justify-between self-stretch py-0.5">
                    <p className="text-sm font-medium text-[#191814]">
                      €{(item.price * item.quantity).toFixed(0)}
                    </p>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="flex h-8 w-8 items-center justify-center text-[#716C65] transition-colors hover:text-[#191814]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-[#191814]/10 px-7 py-6">
          <div className="flex items-baseline justify-between">
            <span className="text-[11px] uppercase tracking-[0.22em] text-[#716C65]">
              Subtotal
            </span>
            <span className="font-editorial text-2xl text-[#191814]">
              €{subtotal.toFixed(0)}
            </span>
          </div>

          <p className="mt-1.5 text-[11px] text-[#716C65]">
            Complimentary studio presentation · Concept pricing preview
          </p>

          {noticeOpen && (
            <div className="mt-4 border border-[#B28A4E]/35 bg-[#FFFDF9] p-3.5 text-xs leading-relaxed text-[#48443F]">
              <strong className="font-medium text-[#191814]">
                Local Boutique Bag:
              </strong>{" "}
              Your selection is persisted locally in this browser. Connect a
              live commerce provider to process real payments and fulfillment.
            </div>
          )}

          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              disabled={items.length === 0}
              onClick={() => setNoticeOpen(true)}
              className="w-full bg-[#191814] py-3.5 text-[11px] font-medium uppercase tracking-[0.24em] text-[#F8F6F0] transition-opacity hover:opacity-88 disabled:opacity-30"
            >
              Continue to Boutique Preview
            </button>
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={closeCart}
                className="text-[11px] uppercase tracking-[0.2em] text-[#716C65] transition-colors hover:text-[#191814]"
              >
                Continue Shopping
              </button>
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    clearCart();
                    setNoticeOpen(false);
                  }}
                  className="text-[11px] uppercase tracking-[0.2em] text-[#716C65] transition-colors hover:text-[#191814]"
                >
                  Clear Bag
                </button>
              )}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
