"use client";

import React, { useEffect, useImperativeHandle, useRef, useState } from "react";
import { Camera, RefreshCw } from "lucide-react";
import { Filter } from "../utils/themeConfig";
import ErrorDisplay, { CameraErrorType } from "./ErrorDisplay";

interface CameraFeedProps {
  isActive: boolean;
  filter: Filter;
  facingMode: "user" | "environment";
  setFacingMode: (mode: "user" | "environment") => void;
  onStreamActive: (active: boolean) => void;
}

export interface CameraFeedRef {
  capture: () => string | null;
}

const CameraFeed = React.forwardRef<CameraFeedRef, CameraFeedProps>(
  ({ isActive, filter, facingMode, setFacingMode, onStreamActive }, ref) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const [errorType, setErrorType] = useState<CameraErrorType>(null);
    const [hasMultipleCameras, setHasMultipleCameras] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const onStreamActiveRef = useRef(onStreamActive);
    useEffect(() => {
      onStreamActiveRef.current = onStreamActive;
    }, [onStreamActive]);

    // Expose capture method to parent
    useImperativeHandle(ref, () => ({
      capture: () => {
        if (!videoRef.current || !streamRef.current) return null;
        
        const video = videoRef.current;
        const canvas = document.createElement("canvas");
        
        // Capture at video native resolution, fallback to standard 1280x960 for high quality
        canvas.width = video.videoWidth || 1280;
        canvas.height = video.videoHeight || 960;
        
        const ctx = canvas.getContext("2d");
        if (!ctx) return null;

        // Apply visual filter to canvas context to bake it in (if supported by browser context)
        if (typeof ctx.filter !== "undefined") {
          ctx.filter = filter.cssFilter;
        }

        // If front-facing camera, mirror the saved photo to match the preview experience
        if (facingMode === "user") {
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
        }

        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        return canvas.toDataURL("image/png");
      },
    }));

    // Detect multiple cameras for mobile switching
    useEffect(() => {
      if (typeof navigator === "undefined" || !navigator.mediaDevices) return;
      
      navigator.mediaDevices.enumerateDevices().then((devices) => {
        const videoDevices = devices.filter((d) => d.kind === "videoinput");
        setHasMultipleCameras(videoDevices.length > 1);
      }).catch(() => {
        // Ignore error listing devices
      });
    }, []);

    // Manage camera stream lifecycle
    useEffect(() => {
      async function startCamera() {
        if (!isActive) {
          stopStream();
          return;
        }

        setIsLoading(true);
        setErrorType(null);

        const constraints: MediaStreamConstraints = {
          video: {
            facingMode: facingMode,
            width: { ideal: 1280 },
            height: { ideal: 960 },
            aspectRatio: { ideal: 4 / 3 },
          },
          audio: false,
        };

        try {
          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            throw new Error("UNSUPPORTED");
          }

          const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
          streamRef.current = mediaStream;

          if (videoRef.current) {
            videoRef.current.srcObject = mediaStream;
          }
          
          onStreamActiveRef.current(true);
          setErrorType(null);
        } catch (err: unknown) {
          const error = err as Error & { name?: string };
          console.error("Camera access error:", error);
          onStreamActiveRef.current(false);
          
          if (error.name === "NotAllowedError" || error.name === "PermissionDeniedError") {
            setErrorType("PERMISSION");
          } else if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") {
            setErrorType("NOT_FOUND");
          } else if (error.name === "NotReadableError" || error.name === "TrackStartError") {
            setErrorType("UNAVAILABLE");
          } else if (error.message === "UNSUPPORTED") {
            setErrorType("UNSUPPORTED");
          } else {
            setErrorType("UNAVAILABLE");
          }
        } finally {
          setIsLoading(false);
        }
      }

      function stopStream() {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }
        if (videoRef.current) {
          videoRef.current.srcObject = null;
        }
        onStreamActiveRef.current(false);
      }

      startCamera();

      return () => {
        // Cleanup function will stop the stream on unmount
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }
      };
    }, [isActive, facingMode]);

    const toggleCamera = () => {
      setFacingMode(facingMode === "user" ? "environment" : "user");
    };

    if (errorType) {
      return (
        <ErrorDisplay
          errorType={errorType}
          onRetry={() => {
            setErrorType(null);
            // Re-trigger useEffect camera startup by toggling state/triggering refetch
            setFacingMode(facingMode);
          }}
        />
      );
    }

    return (
      <div className="relative w-full h-full bg-black flex items-center justify-center">
        {/* Loading Spinner */}
        {isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#150508]/80 z-20">
            <RefreshCw size={40} className="text-theme-accent animate-spin mb-4" />
            <p className="font-mono text-xs uppercase tracking-widest text-[#FFF8E7]/60">
              WARMING UP LENS...
            </p>
          </div>
        )}

        {/* Camera Off / Inactive State */}
        {!isActive && !isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#180A0D] text-[#FFF8E7]/50 z-10">
            <Camera size={48} className="stroke-[1.2] mb-3 text-theme-accent/50" />
            <p className="font-bebas text-2xl tracking-wider text-theme-accent/70">
              BOOTH CLOSED
            </p>
            <p className="font-mono text-[10px] uppercase tracking-widest mt-1">
              Press Start Session to Begin
            </p>
          </div>
        )}

        {/* Webcam Live Preview Video element */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover transition-all duration-300"
          style={{
            filter: filter.cssFilter,
            transform: facingMode === "user" ? "scaleX(-1)" : "none",
          }}
        />

        {/* Switch Camera Button (Mobile/Widescreen if multiple exist) */}
        {isActive && hasMultipleCameras && (
          <button
            onClick={toggleCamera}
            className="absolute bottom-4 right-4 z-20 p-3 rounded-full bg-theme-panel/80 hover:bg-theme-panel text-theme-accent border border-theme-accent/40 shadow-lg cursor-pointer transition-transform hover:scale-105 active:scale-95"
            aria-label="Switch Camera"
          >
            <RefreshCw size={18} />
          </button>
        )}
      </div>
    );
  }
);

CameraFeed.displayName = "CameraFeed";
export default CameraFeed;
