"use client";

import React from "react";
import { CameraOff, AlertTriangle, ShieldAlert, AlertCircle } from "lucide-react";

export type CameraErrorType = 
  | "NOT_FOUND"       // No webcam detected
  | "PERMISSION"      // User denied permission
  | "UNAVAILABLE"     // Camera is in use by another app
  | "UNSUPPORTED"     // MediaDevices API not supported
  | null;

interface ErrorDisplayProps {
  errorType: CameraErrorType;
  onRetry: () => void;
}

export default function ErrorDisplay({ errorType, onRetry }: ErrorDisplayProps) {
  if (!errorType) return null;

  let title = "Camera Error";
  let description = "An unknown error occurred while trying to connect to your webcam.";
  let Icon = AlertCircle;

  switch (errorType) {
    case "NOT_FOUND":
      title = "No Camera Detected";
      description = "We couldn't find any connected camera devices. Please plug in a webcam and try again.";
      Icon = CameraOff;
      break;
    case "PERMISSION":
      title = "Camera Permission Denied";
      description = "Access to the camera was blocked. Please check your browser settings or click the camera icon in your address bar to grant permission.";
      Icon = ShieldAlert;
      break;
    case "UNAVAILABLE":
      title = "Camera In Use";
      description = "Your camera is currently being used by another application. Please close other software (Zoom, Teams, etc.) and try again.";
      Icon = AlertTriangle;
      break;
    case "UNSUPPORTED":
      title = "Browser Unsupported";
      description = "Your browser does not support webcam capture APIs. Please open this app in a modern browser like Chrome, Safari, or Firefox.";
      Icon = AlertCircle;
      break;
  }

  return (
    <div className="flex flex-col items-center justify-center p-6 text-center h-full bg-[#110507]/90 text-theme-text-light flex-1 min-h-[300px]">
      <div className="max-w-md bg-theme-panel border-2 border-theme-accent p-8 rounded-xl shadow-2xl relative">
        {/* Decorative corner borders */}
        <div className="absolute top-1.5 left-1.5 w-3 h-3 border-t border-l border-theme-accent/60" />
        <div className="absolute top-1.5 right-1.5 w-3 h-3 border-t border-r border-theme-accent/60" />
        <div className="absolute bottom-1.5 left-1.5 w-3 h-3 border-b border-l border-theme-accent/60" />
        <div className="absolute bottom-1.5 right-1.5 w-3 h-3 border-b border-r border-theme-accent/60" />

        <div className="flex justify-center mb-5">
          <div className="p-4 bg-theme-bg/60 border border-theme-accent/30 rounded-full text-theme-accent animate-pulse">
            <Icon size={48} className="stroke-[1.5]" />
          </div>
        </div>

        <h3 className="font-bebas text-3xl tracking-wider text-[#FFF8E7] mb-3">
          {title}
        </h3>
        
        <p className="font-sans text-sm text-theme-text-light/80 leading-relaxed mb-8">
          {description}
        </p>

        {errorType !== "UNSUPPORTED" && (
          <button
            onClick={onRetry}
            className="px-6 py-2.5 bg-theme-accent hover:bg-theme-accent-hover text-theme-bg font-bebas text-lg tracking-wider rounded border border-[#FFE8A3] shadow-md transition-all active:translate-y-0.5 cursor-pointer"
          >
            TRY RECONNECTING
          </button>
        )}
      </div>
    </div>
  );
}
