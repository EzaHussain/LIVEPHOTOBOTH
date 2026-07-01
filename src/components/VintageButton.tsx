"use client";

import React, { useRef, useState } from "react";
import { motion, HTMLMotionProps } from "framer-motion";

interface VintageButtonProps extends HTMLMotionProps<"button"> {
  variant?: "primary" | "secondary" | "accent";
  children?: React.ReactNode;
}

export default function VintageButton({
  children,
  className = "",
  variant = "secondary",
  onClick,
  ...props
}: VintageButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const newRipple = {
        id: Date.now(),
        x,
        y,
      };

      setRipples((prev) => [...prev, newRipple]);

      // Cleanup ripple after animation
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== newRipple.id));
      }, 600);
    }

    if (onClick) {
      onClick(e);
    }
  };

  const baseStyles = "relative overflow-hidden font-bebas text-lg md:text-xl tracking-wider rounded border cursor-pointer select-none transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-theme-accent focus:ring-offset-2 focus:ring-offset-theme-bg shadow-md active:translate-y-0.5 flex items-center justify-center gap-2 px-6 py-2.5";
  let variantStyles = "";

  switch (variant) {
    case "primary":
      // Dynamic primary color (Gold style)
      variantStyles = "bg-theme-accent text-theme-bg border-[#FFE8A3] hover:brightness-110";
      break;
    case "secondary":
      // Dynamic panel background with theme light text
      variantStyles = "bg-theme-panel text-theme-text-light border-theme-accent/40 hover:bg-theme-panel/75 hover:border-theme-accent/70";
      break;
    case "accent":
      // Soft cream button with dark text
      variantStyles = "bg-theme-text-cream text-theme-bg border-theme-accent/60 hover:brightness-95";
      break;
  }

  return (
    <motion.button
      ref={buttonRef}
      className={`${baseStyles} ${variantStyles} ${className}`}
      onClick={handleClick}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.98 }}
      {...props}
    >
      {/* Ripple elements */}
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className="absolute bg-white/25 rounded-full pointer-events-none -translate-x-1/2 -translate-y-1/2 animate-[ping_0.6s_ease-out_forwards]"
          style={{
            left: ripple.x,
            top: ripple.y,
            width: "120px",
            height: "120px",
          }}
        />
      ))}

      {/* Button content */}
      <span className="relative z-10 flex items-center gap-2">
        {children}
      </span>
    </motion.button>
  );
}
