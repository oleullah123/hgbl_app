import React from "react";

export function Logo({ size = 56 }) {
  return (
    <img
      src="/logo.png"
      alt="HGBL Logo"
      style={{ width: size, height: size, objectFit: "contain" }}
      className="drop-shadow-sm"
    />
  );
}

export function ShieldWatermark({ className = "" }) {
  return (
    <svg viewBox="0 0 100 120" className={className} fill="none" aria-hidden="true">
      <path
        d="M50 2 L94 18 V56 C94 88 74 108 50 118 C26 108 6 88 6 56 V18 Z"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}

export function LeafDivider() {
  return (
    <svg viewBox="0 0 400 16" className="w-full h-4" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M0 8 C 60 -2, 90 18, 150 8 S 240 -2, 300 8 S 370 18, 400 8"
        stroke="#3CAA5D"
        strokeWidth="1.5"
        fill="none"
        opacity="0.55"
      />
    </svg>
  );
}
