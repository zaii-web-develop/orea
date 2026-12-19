"use client";

import React, { useState, useEffect, useRef } from "react";
import gsap from "gsap";
import { useCart } from "@/context/CartContext";

interface HeroNavigationProps {
  navRef: React.RefObject<HTMLElement | null>;
  isDark?: boolean;
  onOpenQuiz?: () => void;
}

const NAV_ITEMS = [
  { label: "Home", href: "#hero" },
  { label: "Collection", href: "#collection-shop" },
  { label: "Our Story", href: "#story" },
  { label: "Journal", href: "#journal" },
];

export function HeroNavigation({
  navRef,
  isDark = false,
  onOpenQuiz,
}: HeroNavigationProps) {
  const { totalCount, openCart, bagPulseCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const linksWrapRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const bagBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (bagPulseCount === 0 || !bagBtnRef.current) return;
    gsap.fromTo(
      bagBtnRef.current,
      { scale: 1 },
      { scale: 1.18, duration: 0.16, yoyo: true, repeat: 1, ease: "power2.out" }
    );
  }, [bagPulseCount]);

  // Lock Lenis & body scroll without resetting 3D scene or ScrollTrigger; handle Escape key
  useEffect(() => {
    const lenis = (
      window as unknown as {
        __solisLenis?: { stop: () => void; start: () => void };
      }
    ).__solisLenis;

    if (menuOpen) {
      lenis?.stop();
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      closeBtnRef.current?.focus();

      const ctx = gsap.context(() => {
        if (overlayRef.current) {
          gsap.fromTo(
            overlayRef.current,
            { opacity: 0 },
            { opacity: 1, duration: 0.35, ease: "power2.out" }
          );
        }
        const items = linksWrapRef.current?.querySelectorAll("[data-mnav-item]");
        if (items && items.length > 0) {
          gsap.fromTo(
            items,
            { opacity: 0, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.5,
              stagger: 0.065,
              ease: "power3.out",
              delay: 0.08,
            }
          );
        }
      }, overlayRef);

      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") setMenuOpen(false);
      };
      window.addEventListener("keydown", onKey);

      return () => {
        ctx.revert();
        window.removeEventListener("keydown", onKey);
        document.body.style.overflow = prevOverflow;
        lenis?.start();
      };
    }
  }, [menuOpen]);

  return (
    <>
      <header
        ref={navRef}
        className={`absolute left-0 right-0 top-0 z-40 h-[64px] w-full px-[5vw] opacity-0 transition-colors duration-500 md:h-[76px] md:px-[4vw] ${
          isDark ? "text-[#F8F6F0]" : "text-[#171613]"
        }`}
        style={{
          paddingTop: "env(safe-area-inset-top, 0px)",
        }}
      >
        <div className="flex h-full w-full items-center justify-between">
          {/* Left: ORÉA */}
          <a
            href="#hero"
            className="font-editorial text-[20px] font-medium tracking-[0.22em] transition-opacity hover:opacity-70 focus:outline-none focus-visible:underline md:text-[22px]"
            aria-label="ORÉA Home"
          >
            ORÉA
          </a>

          {/* Center: Minimal editorial links (Desktop & Landscape Tablet) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-8 lg:flex lg:gap-9"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="text-[12px] font-normal tracking-[0.14em] opacity-75 transition-opacity hover:opacity-100 focus:outline-none focus-visible:underline"
              >
                {item.label}
              </a>
            ))}
            {onOpenQuiz && (
              <button
                type="button"
                onClick={onOpenQuiz}
                className="text-[12px] font-medium tracking-[0.14em] text-[#B99A61] transition-opacity hover:opacity-80 focus:outline-none focus-visible:underline"
              >
                Find Your Scent
              </button>
            )}
            {onOpenQuiz && (
              <button
                type="button"
                data-mnav-item
                onClick={() => {
                  setMenuOpen(false);
                  onOpenQuiz();
                }}
                className="flex min-h-[48px] items-baseline gap-4 border-b border-[#B99A61]/40 pb-3 text-left text-[#8E6F3E] focus:outline-none focus-visible:text-[#B58A48]"
              >
                <span className="text-[11px] tracking-[0.2em] text-[#B58A48]">
                  06
                </span>
                <span className="font-editorial text-4xl font-normal italic tracking-[0.01em]">
                  Find Your Scent ↗
                </span>
              </button>
            )}
          </nav>

          {/* Right: Search (desktop) + Bag + Mobile Menu Toggle (44px touch targets) */}
          <div className="flex items-center gap-2 md:gap-6">
            <button
              type="button"
              aria-label="Search fragrances"
              className="hidden items-center gap-2 text-[12px] font-normal tracking-[0.12em] opacity-75 transition-opacity hover:opacity-100 focus:outline-none focus-visible:underline lg:inline-flex"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="7"
                  cy="7"
                  r="5.25"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
                <path
                  d="M11 11L14.5 14.5"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
              <span>Search</span>
            </button>

            <button
              ref={bagBtnRef}
              type="button"
              data-bag-icon="true"
              onClick={openCart}
              aria-label={`Shopping bag with ${totalCount} items`}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 text-[12px] font-normal tracking-[0.12em] transition-opacity hover:opacity-70 focus:outline-none focus-visible:underline"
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
              <span className="hidden sm:inline">Bag ({totalCount})</span>
              <span className="text-[11px] sm:hidden">({totalCount})</span>
            </button>

            {/* Minimal two-line hamburger (44x44px touch target) */}
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className="inline-flex h-[44px] w-[44px] items-center justify-center lg:hidden"
            >
              <span className="relative flex h-3.5 w-5 flex-col justify-between">
                <span
                  className={`block h-[1.25px] w-full bg-current transition-transform duration-300 ${
                    menuOpen ? "translate-y-[6px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`block h-[1.25px] w-full bg-current transition-transform duration-300 ${
                    menuOpen ? "-translate-y-[6px] -rotate-45" : ""
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Fullscreen Warm Ivory Mobile & Tablet Menu Overlay */}
      {menuOpen && (
        <div
          ref={overlayRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#F8F6F0] px-[6vw] pb-10 pt-6 text-[#171613] lg:hidden"
          style={{
            paddingTop: "max(20px, env(safe-area-inset-top))",
            paddingBottom: "max(32px, env(safe-area-inset-bottom))",
          }}
        >
          <div className="flex items-center justify-between">
            <span className="font-editorial text-[20px] font-medium tracking-[0.22em]">
              ORÉA
            </span>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              className="inline-flex h-[44px] w-[44px] items-center justify-center text-[#171613]"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path
                  d="M2 2L16 16M16 2L2 16"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>

          <nav
            ref={linksWrapRef}
            aria-label="Mobile Menu Links"
            className="flex flex-col gap-5"
          >
            {[...NAV_ITEMS, { label: "Search", href: "#search" }].map(
              (item, idx) => (
                <a
                  key={item.label}
                  href={item.href}
                  data-mnav-item
                  onClick={(e) => {
                    e.preventDefault();
                    setMenuOpen(false);
                  }}
                  className="flex min-h-[48px] items-baseline gap-4 border-b border-[#171613]/10 pb-3 focus:outline-none focus-visible:text-[#B58A48]"
                >
                  <span className="text-[11px] tracking-[0.2em] text-[#B58A48]">
                    0{idx + 1}
                  </span>
                  <span className="font-editorial text-4xl font-normal tracking-[0.01em]">
                    {item.label}
                  </span>
                </a>
              )
            )}
            {onOpenQuiz && (
              <button
                type="button"
                data-mnav-item
                onClick={() => {
                  setMenuOpen(false);
                  onOpenQuiz();
                }}
                className="flex min-h-[48px] items-baseline gap-4 border-b border-[#B99A61]/40 pb-3 text-left text-[#8E6F3E] focus:outline-none focus-visible:text-[#B58A48]"
              >
                <span className="text-[11px] tracking-[0.2em] text-[#B58A48]">
                  06
                </span>
                <span className="font-editorial text-4xl font-normal italic tracking-[0.01em]">
                  Find Your Scent ↗
                </span>
              </button>
            )}
          </nav>

          <p className="text-[11px] uppercase tracking-[0.24em] text-[#48443F]/70">
            Haute Parfumerie · Seven Scents
          </p>
        </div>
      )}
    </>
  );
}
