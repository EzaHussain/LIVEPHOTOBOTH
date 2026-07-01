"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";

interface LandingCurtainProps {
  onEnter: () => void;
  isOpen: boolean;
}

export default function LandingCurtain({ onEnter, isOpen }: LandingCurtainProps) {
  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#FAF8F6]"
          exit={{ pointerEvents: "none" }}
        >
          {/* Left Panel (curtain) - Minimal soft pink screen */}
          <motion.div
            className="absolute top-0 bottom-0 left-0 w-1/2 shadow-[10px_0_20px_rgba(0,0,0,0.08)] border-r border-[#FFCCD5] flex flex-col justify-between bg-[#FFF0F2]"
            style={{
              background: "linear-gradient(90deg, #FFF0F2 0%, #FFE5E9 70%, #FFF0F2 100%)",
            }}
            initial={{ x: 0 }}
            exit={{
              x: "-100%",
              transition: { duration: 1.4, ease: [0.77, 0, 0.175, 1] },
            }}
          >
            {/* Top black border trim line */}
            <div className="w-full h-3 bg-black" />
            <div className="flex-1" />
            {/* Bottom black border trim line */}
            <div className="w-full h-3 bg-black" />
          </motion.div>

          {/* Right Panel (curtain) - Minimal soft pink screen */}
          <motion.div
            className="absolute top-0 bottom-0 right-0 w-1/2 shadow-[-10px_0_20px_rgba(0,0,0,0.08)] border-l border-[#FFCCD5] flex flex-col justify-between bg-[#FFF0F2]"
            style={{
              background: "linear-gradient(90deg, #FFF0F2 0%, #FFE5E9 30%, #FFF0F2 100%)",
            }}
            initial={{ x: 0 }}
            exit={{
              x: "100%",
              transition: { duration: 1.4, ease: [0.77, 0, 0.175, 1] },
            }}
          >
            {/* Top black border trim line */}
            <div className="w-full h-3 bg-black" />
            <div className="flex-1" />
            {/* Bottom black border trim line */}
            <div className="w-full h-3 bg-black" />
          </motion.div>

          {/* Center Card Plaque (Minimalist White/Black frame) */}
          <motion.div
            className="relative z-10 flex flex-col items-center justify-center p-6 max-w-sm text-center"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{
              opacity: 0,
              scale: 0.9,
              transition: { duration: 0.5, ease: "easeInOut" },
            }}
          >
            <div className="bg-white border-[3px] border-black p-10 rounded-2xl shadow-[0_15px_40px_rgba(0,0,0,0.08)] relative">
              {/* Corner decorative anchors in black */}
              <div className="absolute top-2 left-2 w-3.5 h-3.5 border-t-2 border-l-2 border-black" />
              <div className="absolute top-2 right-2 w-3.5 h-3.5 border-t-2 border-r-2 border-black" />
              <div className="absolute bottom-2 left-2 w-3.5 h-3.5 border-b-2 border-l-2 border-black" />
              <div className="absolute bottom-2 right-2 w-3.5 h-3.5 border-b-2 border-r-2 border-black" />

              {/* Minimal Title */}
              <h1 className="font-bebas text-5xl md:text-6xl text-black tracking-widest leading-none mb-8">
                VINTAGE BOOTH
              </h1>

              {/* Minimal Enter Button */}
              <button
                onClick={onEnter}
                className="group relative px-8 py-3 bg-black hover:bg-[#FF4D6D] text-white hover:text-white font-bebas text-xl tracking-wider rounded border border-black cursor-pointer shadow-md transition-all duration-300 active:translate-y-0.5 focus:outline-none"
                aria-label="Enter Booth"
              >
                ENTER BOOTH
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
