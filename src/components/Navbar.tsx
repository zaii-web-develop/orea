"use client";

import React from "react";
import { useCart } from "@/context/CartContext";
import type Lenis from "lenis";

const NAV_LINKS = [
  { label: "Shop", href: "#collection" },
  { label: "Editions", href: "#editions" },
  { label: "The Craft", href: "#craft" },
  { label: "Journal", href: "#journal" },
];

export function Navbar() {
  const { totalCount, openCart } = useCart();

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    e.preventDefault();
    const target = document.querySelector(href);
    if (!target) return;
    const lenis = (window as unknown as { __solisLenis?: Lenis }).__solisLenis;
    if (lenis) {
      lenis.scrollTo(target as HTMLElement, { offset: -64, duration: 1.2 });
    } else {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#D8D4CA] bg-[#F4F2EC]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6 md:px-10">
        {/* Left brand wordmark */}
        <a
          href="#top"
          onClick={(e) => handleNavClick(e, "#top")}
          className="font-serif text-2xl font-medium tracking-[0.22em] text-[#161513] transition-opacity hover:opacity-70"
        >
          SOLIS
        </a>

        {/* Center clean links */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-9 md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={(e) => handleNavClick(e, link.href)}
              className="text-[12px] font-medium uppercase tracking-[0.14em] text-[#5C5852] transition-colors hover:text-[#161513]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right pill Bag button */}
        <button
          type="button"
          onClick={openCart}
          className="group inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#161513] bg-transparent px-5 py-2 text-[12px] font-medium uppercase tracking-[0.12em] text-[#161513] transition-colors hover:bg-[#161513] hover:text-[#FAF9F6]"
        >
          {totalCount > 0 && (
            <span className="h-1.5 w-1.5 rounded-full bg-[#B83227]" />
          )}
          <span>Bag ({totalCount})</span>
        </button>
      </div>
    </header>
  );
}
