"use client";

import React from "react";

const agency = {
  name: "ZAII WEB",
  url: process.env.NEXT_PUBLIC_AGENCY_URL?.trim() || "https://www.zaii.site",
} as const;

interface AgencyCreditProps {
  className?: string;
}

/**
 * Permanent luxury agency credit:
 * "Designed & Developed by ZAII WEB ↗"
 * Connects "ZAII WEB ↗" directly to https://www.zaii.site in a new tab with
 * champagne-gold hover transition, left-to-right animated underline, staggered
 * letter lift, and diagonal +4px/-4px arrow travel.
 */
export function AgencyCredit({ className = "" }: AgencyCreditProps) {
  const letters = agency.name.split("");

  return (
    <div
      className={`inline-flex min-h-[36px] flex-wrap items-baseline justify-center gap-x-1.5 gap-y-1 sm:justify-end ${className}`}
    >
      <span className="text-[12px] font-normal tracking-[0.02em] text-[#C8B8AE] md:text-[13px]">
        Designed &amp; Developed by
      </span>

      <a
        href={agency.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="ZAII WEB — Visit agency website (opens in a new tab)"
        className="group relative inline-flex min-h-[32px] items-baseline gap-1 pb-0.5 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A66B]"
      >
        {/* Single accessible label for screen readers */}
        <span className="sr-only">{agency.name}</span>

        {/* Visual staggered rolling letter layer */}
        <span
          aria-hidden="true"
          className="relative inline-flex overflow-hidden text-[14px] font-semibold tracking-[0.08em] text-[#F5EEE3] transition-colors duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-[#C9A66B] group-focus-visible:text-[#C9A66B] md:text-[15px]"
        >
          {letters.map((ch, idx) => (
            <span
              key={idx}
              className="relative inline-block overflow-hidden leading-tight"
            >
              <span
                className="inline-block transition-transform duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full group-focus-visible:-translate-y-full"
                style={{ transitionDelay: `${idx * 18}ms` }}
              >
                {ch === " " ? "\u00A0" : ch}
              </span>
              <span
                className="absolute inset-0 inline-block translate-y-full text-[#C9A66B] transition-transform duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-focus-visible:translate-y-0"
                style={{ transitionDelay: `${idx * 18}ms` }}
              >
                {ch === " " ? "\u00A0" : ch}
              </span>
            </span>
          ))}
        </span>

        {/* Diagonal northeast arrow moving slightly upward and right on hover */}
        <span
          aria-hidden="true"
          className="inline-block text-[13px] leading-none text-[#F5EEE3] transition-all duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[4px] group-hover:-translate-y-[4px] group-hover:text-[#C9A66B] group-focus-visible:translate-x-[4px] group-focus-visible:-translate-y-[4px] group-focus-visible:text-[#C9A66B]"
        >
          ↗
        </span>

        {/* Thin champagne-gold left-to-right animated underline */}
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-[#C9A66B] transition-transform duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 group-focus-visible:scale-x-100"
        />
      </a>
    </div>
  );
}
