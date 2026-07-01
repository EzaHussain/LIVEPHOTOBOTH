"use client";

import React from "react";

interface MarqueeLightBorderProps {
  children: React.ReactNode;
}

export default function MarqueeLightBorder({ children }: MarqueeLightBorderProps) {
  // Generate light positions along the perimeter (expressed as percentage styles)
  // Top: 10 lights, Bottom: 10 lights, Left: 6 lights, Right: 6 lights (excluding corners)
  const topLights = Array.from({ length: 12 }, (_, i) => ({
    style: { left: `${(i / 11) * 100}%`, top: "-6px" },
    isEven: i % 2 === 0,
  }));
  const bottomLights = Array.from({ length: 12 }, (_, i) => ({
    style: { left: `${(i / 11) * 100}%`, bottom: "-6px" },
    isEven: i % 2 === 0,
  }));
  const leftLights = Array.from({ length: 8 }, (_, i) => ({
    style: { top: `${((i + 1) / 9) * 100}%`, left: "-6px" },
    isEven: i % 2 === 0,
  }));
  const rightLights = Array.from({ length: 8 }, (_, i) => ({
    style: { top: `${((i + 1) / 9) * 100}%`, right: "-6px" },
    isEven: i % 2 === 0,
  }));

  const allLights = [...topLights, ...bottomLights, ...leftLights, ...rightLights];

  return (
    <div className="relative p-5 md:p-6 bg-theme-panel border-4 border-theme-accent rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
      {/* Outer border decoration */}
      <div className="absolute inset-2 border border-theme-accent/20 rounded-xl pointer-events-none" />

      {/* Marquee Light Bulbs */}
      <div className="absolute inset-0 pointer-events-none z-10">
        {allLights.map((light, idx) => (
          <span
            key={idx}
            className={`absolute w-3 h-3 rounded-full border border-theme-panel bg-theme-marquee-on transition-all duration-300 ${
              light.isEven ? "animate-marquee-blink-even" : "animate-marquee-blink-odd"
            }`}
            style={{
              ...light.style,
              transform: "translate(-50%, -50%)",
            }}
          />
        ))}
      </div>

      {/* Content wrapper (holds webcam or placeholders) */}
      <div className="relative z-0 overflow-hidden rounded-lg bg-[#000000] border-2 border-theme-accent/30 aspect-[4/3] w-full max-w-full">
        {children}
      </div>
    </div>
  );
}
