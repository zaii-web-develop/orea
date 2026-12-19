"use client";

import React, { useEffect, useState } from "react";
import { X, Plus, Minus, Trash2, ArrowRight } from "lucide-react";
import { useCart } from "@/context/CartContext";

export function CartDrawer() {
  const {
    items,
    isOpen,
    totalCount,
    subtotal,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const [checkedOut, setCheckedOut] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) closeCart();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, closeCart]);

  useEffect(() => {
    if (!isOpen) setCheckedOut(false);
  }, [isOpen]);

  const handleCheckout = () => {
    setCheckedOut(true);
    setTimeout(() => {
      clearCart();
    }, 400);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={closeCart}
        aria-hidden={!isOpen}
        className={`fixed inset-0 z-50 bg-[#161513]/35 transition-opacity duration-300 ${
          isOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />

      {/* Slide-over drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Bag"
        className={`fixed top-0 right-0 z-50 flex h-full w-full max-w-md flex-col border-l border-[#D8D4CA] bg-[#FAF9F6] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#D8D4CA] px-7 py-6">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#7A756D]">
              Atelier Selection
            </p>
            <h2 className="mt-0.5 font-serif text-2xl font-normal text-[#161513]">
              Your Bag ({totalCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close bag"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#D8D4CA] text-[#161513] transition-colors hover:border-[#161513] hover:bg-[#161513] hover:text-[#FAF9F6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-7 py-6">
          {checkedOut ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="inline-block h-2 w-2 rounded-full bg-[#B83227]" />
              <h3 className="mt-4 font-serif text-3xl font-normal text-[#161513]">
                Reservation Received
              </h3>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#5C5852]">
                Your small-batch allocation has been reserved from Batch 042.
                Dispatch notes will follow shortly.
              </p>
              <button
                type="button"
                onClick={closeCart}
                className="mt-8 cursor-pointer rounded-full border border-[#161513] px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#161513] transition-colors hover:bg-[#161513] hover:text-[#FAF9F6]"
              >
                Return to Atelier
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-serif text-2xl italic text-[#5C5852]">
                Your bag is currently empty.
              </p>
              <p className="mt-2 max-w-[260px] text-xs leading-relaxed text-[#7A756D]">
                Explore our seasonal botanical editions bottled in UV-protective
                amber glass.
              </p>
              <button
                type="button"
                onClick={closeCart}
                className="mt-7 cursor-pointer rounded-full border border-[#161513] px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#161513] transition-colors hover:bg-[#161513] hover:text-[#FAF9F6]"
              >
                Explore Editions
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#D8D4CA]">
              {items.map((item) => (
                <li key={item.id} className="py-5 first:pt-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-serif text-xl font-medium text-[#161513]">
                        {item.name}
                      </h3>
                      {item.subtitle && (
                        <p className="mt-0.5 text-xs text-[#7A756D]">
                          {item.subtitle}
                        </p>
                      )}
                    </div>
                    <p className="text-sm font-medium text-[#161513]">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full border border-[#D8D4CA]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, -1)}
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center text-[#161513] transition-colors hover:text-[#B83227]"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="min-w-[28px] text-center text-xs font-medium text-[#161513]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, 1)}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center text-[#161513] transition-colors hover:text-[#B83227]"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-[#7A756D] transition-colors hover:text-[#B83227]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && !checkedOut && (
          <div className="border-t border-[#D8D4CA] bg-[#F4F2EC] px-7 py-6">
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-[#5C5852]">
              <span>Complimentary Courier</span>
              <span>{subtotal >= 50 ? "Unlocked" : `$${(50 - subtotal).toFixed(0)} away`}</span>
            </div>
            <div className="mt-4 flex items-baseline justify-between border-t border-[#D8D4CA] pt-4">
              <span className="text-xs font-medium uppercase tracking-[0.16em] text-[#161513]">
                Subtotal
              </span>
              <span className="font-serif text-3xl font-normal text-[#161513]">
                ${subtotal.toFixed(2)}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#161513] px-6 py-3.5 text-[12px] font-medium uppercase tracking-[0.16em] text-[#FAF9F6] transition-colors hover:bg-[#B83227]"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
