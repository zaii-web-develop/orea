"use client";

import React from "react";

interface BrandProps {
  className?: string;
}

export function OreaWordmark({ className = "h-7 w-auto" }: BrandProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 560 128"
      fill="none"
      className={className}
      role="img"
      aria-label="ORÉA"
    >
      <path
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M66 26C33.4 26 10 47.6 10 75C10 102.4 33.4 124 66 124C98.6 124 122 102.4 122 75C122 47.6 98.6 26 66 26ZM66 31.5C87.2 31.5 101 50.8 101 75C101 99.2 87.2 118.5 66 118.5C44.8 118.5 31 99.2 31 75C31 50.8 44.8 31.5 66 31.5Z"
      />
      <path
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M158 29H198.5C221.5 29 236 40.5 236 56.5C236 70.2 225.2 79.4 208.5 82.6L238.5 121H217.5L189.2 84H177.5V121H158V29ZM177.5 34.5V78.5H194.5C208.8 78.5 217 70.6 217 56.5C217 42.4 208.8 34.5 194.5 34.5H177.5Z"
      />
      <path
        fill="currentColor"
        d="M276 29H354V35.2H295.5V71.5H344.5V77.5H295.5V114.8H356V121H276V29Z"
      />
      <path
        fill="currentColor"
        d="M327.5 4.5C329.8 4.5 331.4 6.7 330.2 8.8L318.2 22.8C317.4 23.7 316.1 23.9 315.1 23.2C314.1 22.5 313.8 21.1 314.4 20.1L323.8 6.2C324.6 5.1 326 4.5 327.5 4.5Z"
      />
      <path
        fill="currentColor"
        d="M446.5 27.5H451.8L497 121H476.5L463.8 93.2H425.2L412.2 121H404.5L446.5 27.5ZM461 87.4L444.6 51.6L428 87.4H461Z"
      />
      <circle cx="524" cy="116" r="4.5" fill="currentColor" />
    </svg>
  );
}

export function OreaMonogram({ className = "h-10 w-10" }: BrandProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 120 120"
      fill="none"
      className={className}
      role="img"
      aria-label="ORÉA Monogram"
    >
      <path
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M60 8C31.3 8 8 31.3 8 60C8 88.7 31.3 112 60 112C88.7 112 112 88.7 112 60C112 31.3 88.7 8 60 8ZM60 14.5C82.4 14.5 98.5 34.4 98.5 60C98.5 85.6 82.4 105.5 60 105.5C37.6 105.5 21.5 85.6 21.5 60C21.5 34.4 37.6 14.5 60 14.5Z"
      />
      <path
        fill="currentColor"
        d="M60 28.5C60 28.5 79.5 53.2 79.5 68.5C79.5 79.3 70.8 88 60 88C49.2 88 40.5 79.3 40.5 68.5C40.5 53.2 60 28.5 60 28.5ZM60 39.2C53.2 49.4 46.8 60.4 46.8 68.5C46.8 75.8 52.7 81.7 60 81.7C67.3 81.7 73.2 75.8 73.2 68.5C73.2 60.4 66.8 49.4 60 39.2Z"
      />
      <circle cx="60" cy="69" r="5.5" fill="currentColor" />
    </svg>
  );
}
