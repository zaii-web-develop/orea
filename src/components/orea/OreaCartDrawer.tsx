"use client";

import React, { useEffect, useState } from "react";
import { X, Plus, Minus, Trash2, ArrowRight } from "lucide-react";
import { useCart } from "@/context/CartContext";

export function OreaCartDrawer() {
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
    setTimeout(() => clearCart(), 400);
  };

  return (
    <>
      <div
        onClick={closeCart}
        aria-hidden={!isOpen}
        className={`fixed inset-0 z-50 bg-[#1F1512]/40 transition-opacity duration-300 ${
          isOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="ORÉA Shopping Bag"
        className={`fixed top-0 right-0 z-50 flex h-full w-full max-w-md flex-col border-l border-[#E2D6CA] bg-[#FAF4EE] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-[#E2D6CA] px-7 py-6">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#6E5D55]">
              ORÉA · Atelier Bag
            </p>
            <h2 className="mt-0.5 font-serif text-2xl font-normal text-[#1F1512]">
              Your Selection ({totalCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close bag"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#E2D6CA] text-[#1F1512] transition-colors hover:border-[#1F1512] hover:bg-[#1F1512] hover:text-[#FAF4EE]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-7 py-6">
          {checkedOut ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="h-2 w-2 rounded-full bg-[#5A1F2A]" />
              <h3 className="mt-4 font-serif text-3xl font-normal text-[#1F1512]">
                Allocation Confirmed
              </h3>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#6E5D55]">
                Your cold-pressed botanical elixirs have been reserved from our
                current small-batch run.
              </p>
              <button
                type="button"
                onClick={closeCart}
                className="mt-8 cursor-pointer rounded-full border border-[#1F1512] px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#1F1512] transition-colors hover:bg-[#1F1512] hover:text-[#FAF4EE]"
              >
                Continue Exploring
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-serif text-2xl italic text-[#6E5D55]">
                Your bag is empty.
              </p>
              <p className="mt-2 max-w-[260px] text-xs leading-relaxed text-[#6E5D55]/80">
                Taste. Considered. Select an elixir from our five cold-pressed
                editions.
              </p>
              <button
                type="button"
                onClick={closeCart}
                className="mt-7 cursor-pointer rounded-full border border-[#1F1512] px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#1F1512] transition-colors hover:bg-[#1F1512] hover:text-[#FAF4EE]"
              >
                Explore Elixirs
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#E2D6CA]">
              {items.map((item) => (
                <li key={item.id} className="py-5 first:pt-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-serif text-xl font-medium text-[#1F1512]">
                        {item.name}
                      </h3>
                      {item.subtitle && (
                        <p className="mt-0.5 text-xs text-[#6E5D55]">
                          {item.subtitle}
                        </p>
                      )}
                    </div>
                    <p className="text-sm font-medium text-[#1F1512]">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full border border-[#E2D6CA]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, -1)}
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center text-[#1F1512] transition-colors hover:text-[#5A1F2A]"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="min-w-[28px] text-center text-xs font-medium text-[#1F1512]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, 1)}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center text-[#1F1512] transition-colors hover:text-[#5A1F2A]"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-[#6E5D55] transition-colors hover:text-[#5A1F2A]"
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

        {items.length > 0 && !checkedOut && (
          <div className="border-t border-[#E2D6CA] bg-[#F5ECE2] px-7 py-6">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-[#6E5D55]">
              <span>Complimentary Courier</span>
              <span>
                {subtotal >= 60 ? "Unlocked" : `$${(60 - subtotal).toFixed(0)} away`}
              </span>
            </div>
            <div className="mt-4 flex items-baseline justify-between border-t border-[#E2D6CA] pt-4">
              <span className="text-xs font-medium uppercase tracking-[0.16em] text-[#1F1512]">
                Subtotal
              </span>
              <span className="font-serif text-3xl font-normal text-[#1F1512]">
                ${subtotal.toFixed(2)}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1F1512] px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#FAF4EE] transition-colors hover:bg-[#5A1F2A]"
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
