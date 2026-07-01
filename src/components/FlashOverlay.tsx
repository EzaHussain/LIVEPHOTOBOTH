"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { playShutter } from "../utils/soundEffects";

interface FlashOverlayProps {
  isFlashing: boolean;
}

export default function FlashOverlay({ isFlashing }: FlashOverlayProps) {
  useEffect(() => {
    if (isFlashing) {
      playShutter();
    }
  }, [isFlashing]);

  return (
    <AnimatePresence>
      {isFlashing && (
        <motion.div
          className="fixed inset-0 bg-white z-50 pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.8, ease: "easeOut" } }}
          transition={{ duration: 0.05 }}
        />
      )}
    </AnimatePresence>
  );
}
