"use client";

import React from "react";
import { Filter, FILTERS } from "../utils/themeConfig";

interface FilterSelectorProps {
  currentFilter: Filter;
  onChangeFilter: (filter: Filter) => void;
}

export default function FilterSelector({ currentFilter, onChangeFilter }: FilterSelectorProps) {
  return (
    <div className="bg-theme-panel/40 border border-theme-accent/20 rounded-xl p-5 md:p-6 shadow-lg">
      <h3 className="font-mono text-xs uppercase tracking-widest text-theme-accent mb-4 text-center">
        ✦ CHOOSE LENS FILTER ✦
      </h3>

      <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-8 gap-2.5 max-w-2xl mx-auto">
        {FILTERS.map((filter) => {
          const isSelected = filter.id === currentFilter.id;

          return (
            <button
              key={filter.id}
              onClick={() => onChangeFilter(filter)}
              className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg border transition-all duration-200 cursor-pointer focus:outline-none ${
                isSelected
                  ? "border-theme-accent bg-theme-accent text-theme-bg shadow-[0_0_8px_rgba(200,160,90,0.2)]"
                  : "border-theme-accent/20 bg-theme-bg/30 text-theme-text-light/80 hover:bg-theme-panel/50 hover:border-theme-accent/40"
              }`}
              aria-label={`Select ${filter.name} filter`}
              aria-pressed={isSelected}
            >
              {/* Monogram/Initial Indicator */}
              <div
                className={`w-7 h-7 rounded-md border flex items-center justify-center font-bebas text-sm shadow-inner transition-colors ${
                  isSelected 
                    ? "bg-theme-bg border-[#FFE8A3] text-theme-accent" 
                    : "bg-theme-panel/60 border-theme-accent/10"
                }`}
              >
                {filter.name.slice(0, 2)}
              </div>

              <span className="font-mono text-[10px] tracking-wider uppercase mt-1.5 text-center leading-none">
                {filter.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
