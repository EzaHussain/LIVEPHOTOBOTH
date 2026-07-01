"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { Camera, Sparkles, Volume2, Info } from "lucide-react";

import LandingCurtain from "../components/LandingCurtain";
import MarqueeLightBorder from "../components/MarqueeLightBorder";
import CameraFeed, { CameraFeedRef } from "../components/CameraFeed";
import CountdownOverlay from "../components/CountdownOverlay";
import FlashOverlay from "../components/FlashOverlay";
import ThemeSelector from "../components/ThemeSelector";
import FilterSelector from "../components/FilterSelector";
import PhotoStripPreview from "../components/PhotoStripPreview";
import VintageButton from "../components/VintageButton";
import { Theme, THEMES, Filter, FILTERS } from "../utils/themeConfig";

type SessionState = "IDLE" | "COUNTDOWN" | "TRANSITION" | "COMPLETE";

export default function PhotoboothPage() {
  const [isCurtainOpen, setIsCurtainOpen] = useState(false);
  const [sessionState, setSessionState] = useState<SessionState>("IDLE");
  const [images, setImages] = useState<string[]>([]);
  const [countdown, setCountdown] = useState<number | "FLASH" | null>(null);
  const [isFlashing, setIsFlashing] = useState(false);
  
  // Customization & Config
  const [theme, setTheme] = useState<Theme>(THEMES[0]); // Default: Rosé
  const [filter, setFilter] = useState<Filter>(FILTERS[0]); // Default: Normal
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  
  const isCameraActive = isCurtainOpen && sessionState !== "COMPLETE";

  const cameraRef = useRef<CameraFeedRef>(null);

  // Capture loop orchestrator
  useEffect(() => {
    if (sessionState !== "COUNTDOWN" || countdown === null) return;

    const timer = setTimeout(() => {
      if (typeof countdown === "number") {
        if (countdown > 1) {
          setCountdown(countdown - 1);
        } else {
          setCountdown("FLASH");
        }
      } else if (countdown === "FLASH") {
        // Trigger Shutter Flash
        setIsFlashing(true);

        setTimeout(() => {
          if (cameraRef.current) {
            const frame = cameraRef.current.capture();
            if (frame) {
              setImages((prev) => [...prev, frame]);
            }
          }
          setIsFlashing(false);
          setCountdown(null);

          // Check if session finished (need 4 captures)
          const nextCount = images.length + 1;
          if (nextCount >= 4) {
            // Wait shortly, then mark complete
            setTimeout(() => {
              setSessionState("COMPLETE");
              
              // Sparkle sound & Confetti
              confetti({
                particleCount: 120,
                spread: 80,
                origin: { y: 0.5 },
                colors: [theme.accentColor, "#FFF8E7", "#FFFFFF"],
              });
            }, 400);
          } else {
            // Prepare for next capture
            setSessionState("TRANSITION");
            setTimeout(() => {
              setSessionState("COUNTDOWN");
              setCountdown(3);
            }, 1000); // 1.0 second to compose next pose
          }
        }, 120); // Capture peak of the flash window
      }
    }, 700); // Countdown tick interval: 700ms

    return () => clearTimeout(timer);
  }, [sessionState, countdown, images.length, theme]);

  const startCaptureSession = () => {
    setImages([]);
    setSessionState("COUNTDOWN");
    setCountdown(3);
  };

  const handleRetake = () => {
    setImages([]);
    setSessionState("COUNTDOWN");
    setCountdown(3);
  };

  const handleNewSession = () => {
    setImages([]);
    setSessionState("IDLE");
  };

  return (
    <div className={`min-h-screen w-full flex flex-col justify-between overflow-x-hidden bg-theme-bg text-theme-text-light ${theme.class} transition-colors duration-500`}>
      {/* 1. Velvet curtain landing page */}
      <LandingCurtain
        isOpen={isCurtainOpen}
        onEnter={() => setIsCurtainOpen(true)}
      />

      {/* 2. Shutter Flash Overlay */}
      <FlashOverlay isFlashing={isFlashing} />

      {/* Header Bar */}
      <header className="w-full py-4 px-6 border-b border-theme-accent/25 bg-theme-bg/60 backdrop-blur-md flex items-center justify-between relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full border border-theme-accent flex items-center justify-center text-theme-accent bg-theme-panel/40">
            <Sparkles size={16} />
          </div>
          <span className="font-bebas text-3xl tracking-widest text-theme-text-light">
            VINTAGE PHOTOBOOTH
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded bg-theme-panel/30 border border-theme-accent/15 text-theme-accent font-mono text-[10px] uppercase tracking-wider">
            <Volume2 size={12} />
            <span>SOUNDS ON</span>
          </div>
          {isCurtainOpen && (
            <button
              onClick={() => setIsCurtainOpen(false)}
              className="px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-theme-text-light/60 hover:text-theme-accent border border-transparent hover:border-theme-accent/20 rounded transition-all cursor-pointer"
            >
              Close Booth
            </button>
          )}
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 w-full max-w-7xl mx-auto flex flex-col items-center justify-center p-4 md:p-8 relative z-0">
        <AnimatePresence mode="wait">
          {sessionState === "COMPLETE" ? (
            /* PHOTO STRIP PRESENTATION MODE */
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="w-full flex justify-center"
            >
              <PhotoStripPreview
                images={images}
                theme={theme}
                onRetake={handleRetake}
                onNewSession={handleNewSession}
              />
            </motion.div>
          ) : (
            /* CAMERA FEED & BOOTH CONTROLS MODE */
            <motion.div
              key="booth"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
            >
              {/* Left Side: Centerpiece Marquee Camera Box */}
              <div className="lg:col-span-7 flex flex-col items-center justify-center">
                <div className="w-full max-w-lg">
                  <MarqueeLightBorder>
                    {/* Live Camera element */}
                    <CameraFeed
                      ref={cameraRef}
                      isActive={isCameraActive}
                      filter={filter}
                      facingMode={facingMode}
                      setFacingMode={setFacingMode}
                      onStreamActive={() => {}}
                    />

                    {/* Countdown number overlay */}
                    <CountdownOverlay count={countdown} />

                    {/* Transition overlay state between captures */}
                    {sessionState === "TRANSITION" && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/75 z-20 text-center p-6 animate-pulse">
                        <p className="font-bebas text-4xl text-theme-accent tracking-wider mb-2">
                          GET READY!
                        </p>
                        <p className="font-mono text-xs uppercase tracking-widest text-[#FFF8E7]/70">
                          Photo {images.length + 1} of 4 is coming up...
                        </p>
                        <div className="w-24 h-1 bg-theme-accent/25 rounded-full mt-4 overflow-hidden">
                          <div className="w-full h-full bg-theme-accent origin-left animate-[loading-bar_2s_linear_infinite]" />
                        </div>
                      </div>
                    )}
                  </MarqueeLightBorder>
                </div>

                {/* Picture Counter indicator below preview */}
                {sessionState !== "IDLE" && (
                  <div className="mt-5 flex gap-2 items-center justify-center bg-theme-panel/40 border border-theme-accent/15 px-4 py-1.5 rounded-full shadow">
                    {Array.from({ length: 4 }).map((_, idx) => {
                      const isCaptured = idx < images.length;
                      const isCurrent = idx === images.length && (sessionState === "COUNTDOWN" || sessionState === "TRANSITION");
                      
                      return (
                        <div key={idx} className="flex items-center gap-1.5">
                          <div
                            className={`w-3.5 h-3.5 rounded-full border transition-all duration-300 ${
                              isCaptured
                                ? "bg-theme-accent border-theme-accent"
                                : isCurrent
                                ? "bg-transparent border-theme-accent animate-pulse scale-110 shadow-[0_0_8px_var(--theme-accent)]"
                                : "bg-transparent border-theme-text-light/20"
                            }`}
                          />
                          {idx < 3 && <div className="w-4 h-px bg-theme-text-light/10" />}
                        </div>
                      );
                    })}
                    <span className="font-mono text-[10px] text-theme-accent/80 uppercase tracking-widest ml-3">
                      Capture {images.length}/4
                    </span>
                  </div>
                )}
              </div>

              {/* Right Side: Ornate Wood Dashboard Board (Controls) */}
              <div className="lg:col-span-5 flex flex-col gap-6 w-full max-w-md mx-auto">
                <div className="bg-theme-panel border-2 border-theme-accent p-6 rounded-xl shadow-2xl relative">
                  {/* Decorative corner borders */}
                  <div className="absolute top-1.5 left-1.5 w-3 h-3 border-t border-l border-theme-accent/30" />
                  <div className="absolute top-1.5 right-1.5 w-3 h-3 border-t border-r border-theme-accent/30" />
                  <div className="absolute bottom-1.5 left-1.5 w-3 h-3 border-b border-l border-theme-accent/30" />
                  <div className="absolute bottom-1.5 right-1.5 w-3 h-3 border-b border-r border-theme-accent/30" />

                  <div className="text-center mb-6">
                    <h2 className="font-bebas text-4xl text-theme-text-light tracking-wider leading-none mb-1">
                      CABIN CONTROL BOARD
                    </h2>
                    <p className="font-mono text-[9px] uppercase tracking-widest text-theme-accent">
                      Customize film strip before entry
                    </p>
                  </div>

                  <div className="flex flex-col gap-5">
                    {/* Theme Selector */}
                    <ThemeSelector
                      currentTheme={theme}
                      onChangeTheme={(t) => {
                        if (sessionState === "IDLE") setTheme(t);
                      }}
                    />

                    {/* Filter Selector */}
                    <FilterSelector
                      currentFilter={filter}
                      onChangeFilter={(f) => {
                        if (sessionState === "IDLE") setFilter(f);
                      }}
                    />

                    {/* Action buttons */}
                    <div className="mt-2">
                      {sessionState === "IDLE" ? (
                        <VintageButton
                          variant="primary"
                          onClick={startCaptureSession}
                          className="w-full py-4 text-2xl tracking-widest"
                          aria-label="Start Capture Session"
                        >
                          <Camera size={24} />
                          START PHOTO SESSION
                        </VintageButton>
                      ) : (
                        <div className="p-4 bg-theme-bg border border-theme-accent/25 rounded-xl text-center">
                          <p className="font-bebas text-2xl text-theme-accent tracking-wider animate-pulse mb-1">
                            SESSION RUNNING
                          </p>
                          <p className="font-mono text-[10px] uppercase tracking-widest text-theme-text-light/60">
                            Smile & pose! Do not close window.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Booth Info note card */}
                <div className="bg-theme-panel/20 border border-theme-accent/10 rounded-xl p-4 flex gap-3 text-[#FFF8E7]/70">
                  <Info size={16} className="text-theme-accent shrink-0 mt-0.5" />
                  <div className="font-sans text-xs leading-relaxed">
                    <span className="font-mono text-theme-accent uppercase font-bold">Note: </span>
                    Webcam session captures 4 consecutive frames automatically. Prints are saved in high resolution.
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer Branding Bar */}
      <footer className="w-full py-4 border-t border-theme-accent/10 bg-theme-bg/40 text-center font-mono text-[10px] uppercase tracking-widest text-theme-text-light/40 relative z-10">
        ★ Made with Vintage Booth © 2026 • Client-Side App ★
      </footer>
    </div>
  );
}
