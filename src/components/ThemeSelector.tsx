"use client";

import React from "react";
import { Theme, THEMES } from "../utils/themeConfig";

interface ThemeSelectorProps {
  currentTheme: Theme;
  onChangeTheme: (theme: Theme) => void;
}

export default function ThemeSelector({ currentTheme, onChangeTheme }: ThemeSelectorProps) {
  return (
    <div className="bg-theme-panel/40 border border-theme-accent/20 rounded-xl p-5 md:p-6 shadow-lg">
      <h3 className="font-mono text-xs uppercase tracking-widest text-theme-accent mb-4 text-center">
        ✦ SELECT CABIN THEME ✦
      </h3>
      
      <div className="grid grid-cols-5 gap-3 max-w-sm mx-auto">
        {THEMES.map((theme) => {
          const isSelected = theme.id === currentTheme.id;
          
          return (
            <button
              key={theme.id}
              onClick={() => onChangeTheme(theme)}
              className={`flex flex-col items-center justify-center p-2 rounded-lg border transition-all duration-300 cursor-pointer focus:outline-none ${
                isSelected
                  ? "border-theme-accent bg-theme-panel shadow-[0_0_12px_rgba(200,160,90,0.3)] scale-105"
                  : "border-transparent bg-theme-bg/40 hover:bg-theme-panel/50 hover:border-theme-accent/30"
              }`}
              aria-label={`Select ${theme.name} theme`}
              aria-pressed={isSelected}
            >
              {/* Color swatch circle */}
              <div
                className="w-8 h-8 rounded-full border border-theme-accent/30 relative flex items-center justify-center shadow-inner"
                style={{ backgroundColor: theme.primaryColor }}
              >
                {/* Secondary accent color dot inside */}
                <div
                  className="w-3.5 h-3.5 rounded-full border border-[#FFFFFF]/20 shadow"
                  style={{ backgroundColor: theme.accentColor }}
                />
                
                {/* Selected inner indicator ring */}
                {isSelected && (
                  <div className="absolute inset-0.5 rounded-full border-2 border-theme-accent animate-ping opacity-45 pointer-events-none" />
                )}
              </div>
              
              <span className="font-mono text-[10px] tracking-wider uppercase mt-2 text-theme-text-light/80">
                {theme.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
