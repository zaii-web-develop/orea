"use client";

import React from "react";
import { ShoppingBag } from "lucide-react";
import { OreaWordmark } from "@/components/brand/OreaBrand";
import { useCart } from "@/context/CartContext";
import { useExperience } from "@/context/ExperienceContext";

const NAV_LINKS = [
  { label: "Universe", href: "#universe" },
  { label: "Anatomy", href: "#anatomy" },
  { label: "Pour", href: "#pour" },
  { label: "Detail", href: "#detail" },
  { label: "Collection", href: "#collection" },
  { label: "Shop", href: "#shop" },
];

export function SiteNavbar() {
  const { totalCount, openCart } = useCart();
  const { navDark, activeFlavor } = useExperience();

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const target = document.querySelector(href);
    if (!target) return;
    const lenis = (
      window as unknown as {
        __solisLenis?: { scrollTo: (el: Element) => void };
      }
    ).__solisLenis;
    if (lenis) {
      lenis.scrollTo(target);
    } else {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-500 ${
        navDark ? "text-[#F8F5EF]" : "text-[#211814]"
      }`}
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-6 py-5 md:px-12">
        <a
          href="#hero"
          onClick={(e) => handleNav(e, "#hero")}
          className="flex items-center gap-3 focus:outline-none"
          aria-label="ORÉA Home"
        >
          <OreaWordmark className="h-5 w-auto md:h-6" />
        </a>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-8 md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleNav(e, link.href)}
              className="text-[11px] font-medium uppercase tracking-[0.22em] opacity-75 transition-opacity hover:opacity-100"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-2 lg:flex">
            <span
              className="h-2 w-2 rounded-full transition-colors duration-500"
              style={{ backgroundColor: activeFlavor.accent }}
            />
            <span className="text-[10px] uppercase tracking-[0.22em] opacity-65">
              {activeFlavor.name}
            </span>
          </div>

          <button
            type="button"
            onClick={openCart}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[11px] font-medium uppercase tracking-[0.2em] transition-colors ${
              navDark
                ? "border-[#F8F5EF]/25 bg-[#F8F5EF]/10 text-[#F8F5EF] hover:bg-[#F8F5EF] hover:text-[#101010]"
                : "border-[#211814]/20 bg-[#FFFDF9]/85 text-[#211814] hover:bg-[#211814] hover:text-[#F8F5EF]"
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Bag ({totalCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
