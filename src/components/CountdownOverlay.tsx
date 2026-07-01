"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { playBeep } from "../utils/soundEffects";

interface CountdownOverlayProps {
  count: number | "FLASH" | null;
}

export default function CountdownOverlay({ count }: CountdownOverlayProps) {
  // Play sound effect when count changes
  useEffect(() => {
    if (count === null) return;

    if (count === "FLASH") {
      playBeep(1200, 0.15); // Higher pitch for final capture warning
    } else {
      playBeep(880, 0.1);  // Standard tick beep
    }
  }, [count]);

  return (
    <AnimatePresence mode="wait">
      {count !== null && (
        <motion.div
          key={count}
          className="absolute inset-0 flex items-center justify-center bg-black/20 z-30 pointer-events-none"
          initial={{ opacity: 0, scale: 0.3 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.4, transition: { duration: 0.25 } }}
          transition={{
            type: "spring",
            damping: 12,
            stiffness: 150,
          }}
        >
          <div className="flex flex-col items-center">
            {count === "FLASH" ? (
              <h2 className="font-bebas text-7xl md:text-8xl text-white tracking-widest bg-theme-panel/75 px-8 py-3 rounded-xl border border-theme-accent/30 shadow-[0_0_30px_rgba(255,255,255,0.4)]">
                FLASH!
              </h2>
            ) : (
              <span className="font-bebas text-9xl md:text-[12rem] text-[#FFF8E7] drop-shadow-[0_8px_16px_rgba(0,0,0,0.8)] filter">
                {count}
              </span>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
