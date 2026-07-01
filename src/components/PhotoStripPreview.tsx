"use client";

import React, { useState, useEffect } from "react";
import { Download, Printer, Share2, RefreshCw, Camera } from "lucide-react";
import { generatePhotoStripCanvas } from "../utils/canvasExporter";
import { Theme } from "../utils/themeConfig";
import VintageButton from "./VintageButton";

interface PhotoStripPreviewProps {
  images: string[];
  theme: Theme;
  onRetake: () => void;
  onNewSession: () => void;
}

export default function PhotoStripPreview({
  images,
  theme,
  onRetake,
  onNewSession,
}: PhotoStripPreviewProps) {
  const [title, setTitle] = useState("Emma & Olivia");
  const [dateStr, setDateStr] = useState("");
  const [isExporting, setIsExporting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Set default current date and time on load
  useEffect(() => {
    const now = new Date();
    const options: Intl.DateTimeFormatOptions = {
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    const datePart = now.toLocaleDateString("en-US", options);
    const timePart = now.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    // Defer state update to prevent set-state-in-effect warning
    const timer = setTimeout(() => {
      setDateStr(`${datePart} • ${timePart}`);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleDownload = async () => {
    try {
      setIsExporting(true);
      showToast("Generating print-quality strip...");
      
      const canvas = await generatePhotoStripCanvas({
        images,
        theme,
        title,
        subtitle: dateStr,
        footer: "Made with Vintage Booth",
      });

      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `vintage-photostrip-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
      
      showToast("Photostrip downloaded successfully!");
    } catch (err) {
      console.error(err);
      showToast("Failed to generate download.");
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = async () => {
    try {
      setIsExporting(true);
      showToast("Sending to printer...");
      
      const canvas = await generatePhotoStripCanvas({
        images,
        theme,
        title,
        subtitle: dateStr,
        footer: "Made with Vintage Booth",
      });

      const dataUrl = canvas.toDataURL("image/png");
      
      // Create hidden iframe for isolated print
      const iframe = document.createElement("iframe");
      iframe.style.position = "fixed";
      iframe.style.right = "0";
      iframe.style.bottom = "0";
      iframe.style.width = "0";
      iframe.style.height = "0";
      iframe.style.border = "0";
      document.body.appendChild(iframe);
      
      const doc = iframe.contentWindow?.document || iframe.contentDocument;
      if (!doc) throw new Error("Could not access print iframe");

      doc.write(`
        <html>
          <head>
            <title>Print Photostrip</title>
            <style>
              body { margin: 0; display: flex; justify-content: center; align-items: center; background: white; }
              img { max-width: 100%; max-height: 100vh; object-fit: contain; }
              @page { size: auto; margin: 0mm; }
            </style>
          </head>
          <body>
            <img src="${dataUrl}" onload="window.print();" />
          </body>
        </html>
      `);
      doc.close();

      setTimeout(() => {
        document.body.removeChild(iframe);
      }, 1000);
    } catch (err) {
      console.error(err);
      showToast("Failed to open printer dialog.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    try {
      setIsExporting(true);
      showToast("Preparing strip to share...");

      const canvas = await generatePhotoStripCanvas({
        images,
        theme,
        title,
        subtitle: dateStr,
        footer: "Made with Vintage Booth",
      });

      canvas.toBlob(async (blob) => {
        if (!blob) {
          showToast("Failed to compile image.");
          return;
        }

        const file = new File([blob], "vintage-photostrip.png", { type: "image/png" });

        // Check if web sharing is supported
        if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              files: [file],
              title: "My Vintage Photostrip",
              text: "Captured in the Vintage Booth! 📸",
            });
            showToast("Shared successfully!");
          } catch (err: unknown) {
            const error = err as Error & { name?: string };
            if (error.name !== "AbortError") {
              showToast("Sharing failed. Downloading instead.");
              handleDownload();
            }
          }
        } else {
          // Downloader fallback
          handleDownload();
          showToast("Share API unsupported. Downloading instead.");
        }
      }, "image/png");
    } catch (err) {
      console.error(err);
      showToast("Sharing error occurred.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row items-center lg:items-start justify-center gap-10 w-full max-w-5xl mx-auto px-4 py-6">
      {/* Toast Notification Container */}
      {toastMessage && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-3 bg-[#F5EFE0] border-2 border-theme-accent text-[#2B0F14] font-mono text-xs uppercase tracking-wider rounded-lg shadow-2xl animate-bounce">
          ✦ {toastMessage} ✦
        </div>
      )}

      {/* LEFT: Photostrip Visual Preview */}
      <div 
        className="w-[280px] sm:w-[320px] aspect-[1/3.1] rounded-lg shadow-2xl p-4 flex flex-col justify-between relative transition-all duration-500 overflow-hidden"
        style={{ 
          backgroundColor: theme.primaryColor,
          border: `6px solid ${theme.accentColor}`
        }}
      >
        {/* Subtle strip shadow lines */}
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-black/10 via-transparent to-black/10" />
        
        {/* Photos list */}
        <div className="flex flex-col gap-3">
          {images.map((img, idx) => (
            <div 
              key={idx} 
              className="relative aspect-[4/3] w-full overflow-hidden border-[4px] shadow-md"
              style={{ borderColor: theme.accentColor }}
            >
              {/* Outer white accent line */}
              <div className="absolute inset-0 border border-white/30 pointer-events-none" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={img} 
                alt={`Capture ${idx + 1}`} 
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>

        {/* Vintage Bottom Label Card */}
        <div className="mt-4 bg-[#F5EFE0] border-4 border-theme-accent/70 p-3 text-center relative rounded shadow-inner text-[#2B0F14]">
          {/* Subtle noise pattern inside card */}
          <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:8px_8px]" />
          
          <h4 className="font-bebas text-3xl tracking-wide uppercase break-words leading-none mb-1">
            {title || "MEMORIES"}
          </h4>
          <p className="font-mono text-[9px] uppercase tracking-wider text-black/75 mb-1.5">
            {dateStr}
          </p>
          <div className="w-16 h-px bg-theme-panel/20 mx-auto my-1" />
          <p className="font-sans italic text-[8px] uppercase tracking-widest opacity-60">
            Made with Vintage Booth
          </p>
        </div>
      </div>

      {/* RIGHT: Editor Fields & Actions Toolbar */}
      <div className="flex-1 w-full max-w-md flex flex-col gap-6">
        {/* Title Editor Card */}
        <div className="bg-theme-panel/40 border border-theme-accent/20 rounded-xl p-6 shadow-lg">
          <h3 className="font-mono text-xs uppercase tracking-widest text-theme-accent mb-4">
            ✦ CUSTOMIZE YOUR STRIP ✦
          </h3>
          
          <div className="flex flex-col gap-2">
            <label htmlFor="strip-title" className="font-mono text-xs text-theme-text-light/80 uppercase">
              Write Title (e.g. Wedding, Party, Names):
            </label>
            <input
              id="strip-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value.slice(0, 32))}
              placeholder="Emma & Olivia"
              className="px-4 py-2.5 bg-theme-bg border border-theme-accent/40 rounded-lg text-theme-text-light font-bebas text-xl tracking-wider uppercase focus:outline-none focus:border-theme-accent focus:ring-1 focus:ring-theme-accent shadow-inner placeholder-theme-text-light/35"
              maxLength={32}
            />
            <span className="font-mono text-[10px] text-theme-accent/50 text-right uppercase">
              Max 32 Characters
            </span>
          </div>
        </div>

        {/* Action Buttons Toolbar */}
        <div className="bg-theme-panel/40 border border-theme-accent/20 rounded-xl p-6 shadow-lg flex flex-col gap-3">
          <h3 className="font-mono text-xs uppercase tracking-widest text-theme-accent mb-2">
            ✦ CHOOSE ACTION ✦
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <VintageButton 
              variant="primary" 
              onClick={handleDownload}
              disabled={isExporting}
              aria-label="Download Photo Strip"
            >
              <Download size={18} />
              DOWNLOAD PNG
            </VintageButton>

            <VintageButton 
              variant="secondary" 
              onClick={handlePrint}
              disabled={isExporting}
              aria-label="Print Photo Strip"
            >
              <Printer size={18} />
              PRINT STRIP
            </VintageButton>
          </div>

          <VintageButton 
            variant="accent" 
            onClick={handleShare}
            disabled={isExporting}
            className="w-full"
            aria-label="Share Photo Strip"
          >
            <Share2 size={18} />
            SHARE PHOTO STRIP
          </VintageButton>

          <div className="w-full h-px bg-theme-accent/15 my-2" />

          <div className="grid grid-cols-2 gap-3">
            <VintageButton 
              variant="secondary" 
              onClick={onRetake}
              disabled={isExporting}
              className="text-xs py-2 bg-transparent hover:bg-theme-panel/30 border border-theme-text-light/20"
              aria-label="Retake Session"
            >
              <RefreshCw size={14} className="animate-spin-slow" />
              RETAKE ALL
            </VintageButton>

            <VintageButton 
              variant="secondary" 
              onClick={onNewSession}
              disabled={isExporting}
              className="text-xs py-2 bg-transparent hover:bg-theme-panel/30 border border-theme-text-light/20"
              aria-label="Start New Session"
            >
              <Camera size={14} />
              NEW SESSION
            </VintageButton>
          </div>
        </div>
      </div>
    </div>
  );
}
