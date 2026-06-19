"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const VIDEO_URL =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260418_094631_d30ab262-45ee-4b7d-99f3-5d5848c8ef13.mp4";

export default function Loader() {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [phase, setPhase] = useState<"loading" | "revealing">("loading");

  useEffect(() => {
    // Fetch video with progress tracking
    const xhr = new XMLHttpRequest();
    xhr.open("GET", VIDEO_URL, true);
    xhr.responseType = "blob";

    xhr.onprogress = (e) => {
      if (e.lengthComputable) {
        const pct = Math.round((e.loaded / e.total) * 100);
        setProgress(pct);
      } else {
        // Simulate if length not computable
        setProgress((p) => Math.min(p + 1, 90));
      }
    };

    xhr.onload = () => {
      setProgress(100);
      const blob = xhr.response as Blob;
      const url = URL.createObjectURL(blob);
      // Store blob URL globally for CanvasBackground
      (window as Window & typeof globalThis & { __videoBlob?: string }).__videoBlob = url;
      setTimeout(() => {
        setPhase("revealing");
        setTimeout(() => setDone(true), 1200);
      }, 400);
    };

    xhr.onerror = () => {
      // Fallback: just use original URL
      (window as Window & typeof globalThis & { __videoBlob?: string }).__videoBlob = VIDEO_URL;
      setProgress(100);
      setTimeout(() => {
        setPhase("revealing");
        setTimeout(() => setDone(true), 1200);
      }, 400);
    };

    // Animate progress even before real data
    const fakeInterval = setInterval(() => {
      setProgress((p) => {
        if (p >= 20) {
          clearInterval(fakeInterval);
          return p;
        }
        return p + 2;
      });
    }, 80);

    xhr.send();

    return () => {
      clearInterval(fakeInterval);
    };
  }, []);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          key="loader"
          className="fixed inset-0 z-[9998] flex flex-col items-center justify-center"
          style={{ background: "#050505" }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
        >
          {/* Logo mark */}
          <motion.div
            className="mb-16 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <div className="mb-4 flex items-center justify-center gap-3">
              <div
                className="w-8 h-8 rounded-sm"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(201,168,76,0.8), rgba(201,168,76,0.2))",
                  border: "1px solid rgba(201,168,76,0.4)",
                }}
              />
              <span
                className="text-2xl font-bold tracking-widest"
                style={{ color: "rgba(255,255,255,0.9)", letterSpacing: "0.3em" }}
              >
                فریم‌اسکرول
              </span>
            </div>
            <p
              className="text-sm tracking-widest"
              style={{ color: "rgba(255,255,255,0.3)", letterSpacing: "0.2em" }}
            >
              {phase === "loading" ? "آماده‌سازی تجربه..." : "بریم!"}
            </p>
          </motion.div>

          {/* Progress bar */}
          <motion.div
            className="w-64 relative"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {/* Track */}
            <div
              className="w-full h-px"
              style={{ background: "rgba(255,255,255,0.08)" }}
            />
            {/* Fill */}
            <motion.div
              className="absolute top-0 left-0 h-px"
              style={{
                background:
                  "linear-gradient(90deg, rgba(201,168,76,0.3), #c9a84c, rgba(201,168,76,0.3))",
                boxShadow: "0 0 12px rgba(201,168,76,0.8)",
              }}
              animate={{ width: `${progress}%` }}
              transition={{ ease: "easeOut", duration: 0.3 }}
            />
            {/* Glow dot at end */}
            <motion.div
              className="absolute top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full"
              style={{
                background: "#c9a84c",
                boxShadow: "0 0 8px 2px rgba(201,168,76,0.8)",
                left: `${progress}%`,
                marginLeft: "-3px",
              }}
              animate={{ left: `${progress}%` }}
              transition={{ ease: "easeOut", duration: 0.3 }}
            />

            {/* Percentage */}
            <div
              className="mt-6 text-center text-xs tabular-nums"
              style={{ color: "rgba(255,255,255,0.25)", fontFeatureSettings: '"tnum"' }}
            >
              {progress}%
            </div>
          </motion.div>

          {/* Revealing overlay */}
          <AnimatePresence>
            {phase === "revealing" && (
              <motion.div
                className="absolute inset-0"
                style={{ background: "#050505" }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
              />
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
