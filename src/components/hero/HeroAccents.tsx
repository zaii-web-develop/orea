"use client";

import React from "react";

interface HeroAccentsProps {
  leftAccentRef: React.RefObject<SVGSVGElement | null>;
  rightAccentRef: React.RefObject<SVGSVGElement | null>;
}

/**
 * Layer 07: Handwritten champagne-gold (#B58A48) signature accents.
 * Responsive across 320px small mobile -> tablet -> 2560px desktop without overlapping headlines or logo.
 */
export function HeroAccents({
  leftAccentRef,
  rightAccentRef,
}: HeroAccentsProps) {
  return (
    <>
      {/* "the art of" tucked directly beneath "Pure" */}
      <div className="pointer-events-none absolute left-[5.5vw] top-[23.5%] z-30 select-none sm:top-[26%] md:left-[4.4vw] md:top-[42%]">
        <svg
          ref={leftAccentRef}
          viewBox="0 0 360 92"
          fill="none"
          className="h-auto w-[clamp(118px,36vw,185px)] text-[#B58A48] md:w-[20vw] md:max-w-[285px]"
          aria-label="the art of"
          role="img"
        >
          <path
            data-accent-path
            d="M16 58 C24 38 30 16 32 10 M12 34 C24 31 40 29 52 29 M30 14 C27 36 26 56 32 62 C38 68 48 54 54 40 C56 34 59 18 62 12 C58 34 55 54 57 62 C61 52 68 40 75 40 C80 40 80 54 84 60 C90 66 102 58 108 48 C113 40 107 34 100 38 C92 43 93 60 104 63 C114 66 124 58 130 50"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            data-accent-path
            d="M158 46 C152 38 140 42 138 52 C136 62 146 65 154 58 C158 54 161 46 163 42 C161 52 162 61 168 62 C175 63 182 52 186 42 C188 48 189 58 193 61 C198 64 206 54 212 42 C216 34 221 18 224 12 M208 32 C218 30 230 29 240 29 M222 16 C219 36 218 55 224 61 C230 66 239 60 245 52"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            data-accent-path
            d="M276 46 C268 40 258 46 258 56 C258 64 268 66 276 60 C282 55 282 46 276 46 M280 50 C290 48 302 36 309 22 C314 12 310 6 304 12 C298 18 293 48 290 74 C289 84 282 88 278 82 M286 46 C298 44 312 43 324 44"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* "perfumery" tucked beneath "Essence" */}
      <div className="pointer-events-none absolute right-[5vw] top-[75.5%] z-30 select-none sm:top-[74.5%] md:right-[3.5vw] md:top-[67.5%]">
        <svg
          ref={rightAccentRef}
          viewBox="0 0 420 96"
          fill="none"
          className="h-auto w-[clamp(132px,40vw,210px)] text-[#B58A48] md:w-[22vw] md:max-w-[310px]"
          aria-label="perfumery"
          role="img"
        >
          <path
            data-accent-path
            d="M20 78 C24 54 28 32 32 22 C38 22 49 26 48 38 C47 48 36 53 26 52 M48 44 C56 44 66 38 69 32 C72 26 65 23 60 29 C54 36 56 50 66 52 C75 54 83 45 88 35 C90 42 91 50 96 52 C102 54 112 42 120 26 C126 14 123 7 117 13 C111 19 106 48 103 74 C102 82 96 86 92 80 M100 42 C110 40 122 39 132 40"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            data-accent-path
            d="M140 34 C138 44 140 53 147 53 C154 53 161 44 165 34 C163 44 164 52 170 53 C176 54 182 44 187 35 C189 42 190 50 194 52 C199 44 205 35 210 35 C214 35 215 44 218 52 C223 44 229 35 235 35 C240 35 240 48 246 52 C254 56 266 48 273 38 C277 31 271 27 265 32 C259 38 261 52 272 54 C282 56 290 47 296 36"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            data-accent-path
            d="M296 36 C298 44 300 52 305 53 C312 54 320 44 325 35 C323 46 326 54 334 54 C342 54 350 44 354 34 C350 52 346 70 338 82 C332 90 322 86 326 76 C331 65 350 54 374 44"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </>
  );
}
