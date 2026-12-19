"use client";

import React, { useEffect, useRef, useState } from "react";
import { ShoppingBag, Menu, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import type Lenis from "lenis";

const NAV_LINKS = [
  { label: "Home", href: "#sec-hero" },
  { label: "The Pour", href: "#sec-pour-begins" },
  { label: "Anatomy", href: "#sec-anatomy" },
  { label: "Inspect", href: "#sec-inspector" },
];

export function OreaNavbar() {
  const { totalCount, openCart } = useCart();
  const [hidden, setHidden] = useState(false);
  const [overDark, setOverDark] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const lastYRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 32);

      // Hide gently during sustained downward scroll, reveal on upward scroll
      if (y > 140 && y - lastYRef.current > 8 && !mobileOpen) {
        setHidden(true);
      } else if (lastYRef.current - y > 6 || y < 80) {
        setHidden(false);
      }
      lastYRef.current = y;

      // Adapt text contrast when hovering over dark espresso sections
      const darkIds = ["#sec-anatomy", "#sec-shop", "#sec-footer"];
      let isDark = false;
      for (const id of darkIds) {
        const el = document.querySelector(id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= 48 && r.bottom >= 48) {
          isDark = true;
          break;
        }
      }
      setOverDark(isDark);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [mobileOpen]);

  const scrollTo = (href: string) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (!el) return;
    const lenis = (window as unknown as { __solisLenis?: Lenis }).__solisLenis;
    if (lenis) {
      lenis.scrollTo(el as HTMLElement, { offset: 0, duration: 1.3 });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ease-out ${
          hidden ? "-translate-y-full" : "translate-y-0"
        } ${
          scrolled
            ? overDark
              ? "bg-[#201612]/80 text-[#FAF4EE] backdrop-blur-md"
              : "bg-[#FAF4EE]/80 text-[#251A16] backdrop-blur-md"
            : "bg-transparent text-[#251A16]"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-[5vw]">
          {/* Left: ORÉA Wordmark */}
          <a
            href="#sec-hero"
            onClick={(e) => {
              e.preventDefault();
              scrollTo("#sec-hero");
            }}
            className="font-serif text-2xl font-light tracking-[0.22em] transition-opacity hover:opacity-70"
          >
            ORÉA
          </a>

          {/* Center: Clean Editorial Destinations */}
          <nav aria-label="Primary" className="hidden items-center gap-9 md:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo(link.href);
                }}
                className={`text-[11px] font-medium uppercase tracking-[0.18em] transition-colors ${
                  overDark
                    ? "text-[#FAF4EE]/75 hover:text-[#FAF4EE]"
                    : "text-[#251A16]/70 hover:text-[#251A16]"
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right: Minimal Shopping Bag Icon + Small Dark Pill Shop Now */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={openCart}
              aria-label={`Open shopping bag (${totalCount} items)`}
              className={`relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors ${
                overDark
                  ? "text-[#FAF4EE] hover:bg-[#FAF4EE]/10"
                  : "text-[#251A16] hover:bg-[#251A16]/8"
              }`}
            >
              <ShoppingBag className="h-4 w-4 stroke-[1.5]" />
              {totalCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#842C35] px-1 font-mono text-[9px] font-medium text-[#FAF4EE]">
                  {totalCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => scrollTo("#sec-shop")}
              className={`hidden cursor-pointer rounded-full px-5 py-2 text-[10px] font-medium uppercase tracking-[0.18em] transition-colors sm:inline-flex ${
                overDark
                  ? "bg-[#FAF4EE] text-[#201612] hover:bg-[#B97856] hover:text-[#FAF4EE]"
                  : "bg-[#251A16] text-[#FAF4EE] hover:bg-[#842C35]"
              }`}
            >
              Shop Now
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="flex h-9 w-9 cursor-pointer items-center justify-center md:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Editorial Mobile Menu */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#FAF4EE] px-[6vw] py-8 text-[#251A16] md:hidden"
        >
          <div className="flex items-center justify-between">
            <span className="font-serif text-2xl font-light tracking-[0.22em]">ORÉA</span>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className="flex h-10 w-10 cursor-pointer items-center justify-center"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="flex flex-col gap-6">
            {NAV_LINKS.map((link, idx) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo(link.href);
                }}
                className="flex items-baseline gap-4 font-serif text-5xl font-light text-[#251A16] transition-colors hover:text-[#842C35]"
              >
                <span className="font-mono text-xs text-[#B97856]">0{idx + 1}</span>
                <span>{link.label}</span>
              </a>
            ))}
          </nav>

          <div className="flex items-center justify-between border-t border-[#251A16]/15 pt-5">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#89796E]">
              Citrus Nectar · Atelier
            </span>
            <button
              type="button"
              onClick={() => scrollTo("#sec-shop")}
              className="rounded-full bg-[#251A16] px-6 py-2.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#FAF4EE]"
            >
              Shop Now
            </button>
          </div>
        </div>
      )}
    </>
  );
}
