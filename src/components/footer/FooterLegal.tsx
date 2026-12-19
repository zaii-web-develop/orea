"use client";

import React from "react";
import { AgencyCredit } from "./AgencyCredit";

interface FooterLegalProps {
  onSelectLegal?: (key: "Privacy Policy" | "Terms & Conditions" | "Cookie Preferences") => void;
}

export function FooterLegal({ onSelectLegal }: FooterLegalProps) {
  const currentYear = new Date().getFullYear();

  return (
    <div className="border-t border-[#F5EEE3]/16 pt-7">
      <div className="flex flex-col items-center justify-between gap-5 text-center md:flex-row md:text-left">
        {/* Left: Dynamic Copyright */}
        <p className="text-[12px] tracking-[0.04em] text-[#C8B8AE]">
          © {currentYear} ORÉA. All rights reserved.
        </p>

        {/* Center: Minimal Legal Links */}
        <div className="flex items-center gap-6 text-[12px] tracking-[0.06em] text-[#C8B8AE]">
          {(
            [
              { short: "Privacy", full: "Privacy Policy" },
              { short: "Terms", full: "Terms & Conditions" },
              { short: "Cookies", full: "Cookie Preferences" },
            ] as const
          ).map((item) => (
            <button
              key={item.short}
              type="button"
              onClick={() => onSelectLegal?.(item.full)}
              className="min-h-[36px] transition-colors duration-300 hover:text-[#C9A66B] focus:outline-none focus-visible:underline"
            >
              {item.short}
            </button>
          ))}
        </div>

        {/* Right: Permanent ZAII WEB Agency Credit */}
        <AgencyCredit />
      </div>
    </div>
  );
}
