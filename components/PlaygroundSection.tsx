"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function PlaygroundSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [videoReady, setVideoReady] = useState(false);
  const isDragging = useRef(false);

  // Init mini video player
  useEffect(() => {
    const win = window as Window & typeof globalThis & { __videoBlob?: string };

    const tryInit = () => {
      if (!win.__videoBlob) {
        setTimeout(tryInit, 300);
        return;
      }

      const video = document.createElement("video");
      video.src = win.__videoBlob;
      video.muted = true;
      video.playsInline = true;
      video.preload = "auto";
      videoRef.current = video;

      video.addEventListener("loadedmetadata", () => {
        setVideoReady(true);
        renderFrame(0);
      });
      video.load();
    };

    tryInit();
  }, []);

  const renderFrame = useCallback((pct: number) => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    video.currentTime = pct * video.duration;

    const draw = () => {
      const vW = video.videoWidth;
      const vH = video.videoHeight;
      const cW = canvas.width;
      const cH = canvas.height;
      const scale = Math.max(cW / vW, cH / vH);
      const dW = vW * scale;
      const dH = vH * scale;
      const dx = (cW - dW) / 2;
      const dy = (cH - dH) / 2;
      ctx.clearRect(0, 0, cW, cH);
      ctx.drawImage(video, dx, dy, dW, dH);
    };

    // Wait for seek to settle
    video.onseeked = draw;
    draw();
  }, []);

  const handleScrub = useCallback(
    (clientX: number, rect: DOMRect) => {
      const pct = Math.max(0, Math.min(1, (rect.right - clientX) / rect.width));
      setProgress(pct);
      renderFrame(pct);
    },
    [renderFrame]
  );

  // Entrance animation
  useEffect(() => {
    if (!sectionRef.current) return;
    gsap.fromTo(
      sectionRef.current.querySelector(".playground-inner"),
      { opacity: 0, y: 60 },
      {
        opacity: 1,
        y: 0,
        duration: 1.2,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 70%",
          toggleActions: "play none none reverse",
        },
      }
    );
    return () => ScrollTrigger.getAll().forEach((t) => t.kill());
  }, []);

  return (
    <section
      ref={sectionRef}
      id="playground"
      className="relative z-10 min-h-screen flex flex-col items-center justify-center py-32 px-6"
    >
      <div className="playground-inner max-w-4xl w-full mx-auto" style={{ opacity: 0 }}>
        {/* Header */}
        <div className="text-center mb-16">
          <span
            className="inline-block text-xs tracking-widest px-4 py-2 rounded-full mb-6"
            style={{
              color: "rgba(232,160,160,0.7)",
              border: "1px solid rgba(232,160,160,0.2)",
              background: "rgba(232,160,160,0.06)",
              letterSpacing: "0.25em",
            }}
          >
            تعاملی
          </span>
          <h2
            className="font-black mb-4"
            style={{
              fontSize: "clamp(2rem, 5vw, 4rem)",
              letterSpacing: "-0.02em",
              lineHeight: 1.1,
            }}
          >
            <span style={{ color: "rgba(255,255,255,0.9)" }}>خودت امتحان کن</span>
          </h2>
          <p
            className="text-base max-w-lg mx-auto"
            style={{ color: "rgba(255,255,255,0.4)", lineHeight: 1.8 }}
          >
            اسکرابر زیر را بکش و ببین چطور فریم به فریم ویدئو پیش می‌رود
          </p>
        </div>

        {/* Canvas preview */}
        <div
          className="rounded-2xl overflow-hidden mb-6"
          style={{
            border: "1px solid rgba(255,255,255,0.08)",
            background: "#000",
          }}
        >
          <canvas
            ref={canvasRef}
            width={800}
            height={450}
            className="w-full"
            style={{ display: "block", aspectRatio: "16/9" }}
          />
          {!videoReady && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div
                className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
                style={{ borderColor: "rgba(201,168,76,0.3)", borderTopColor: "#c9a84c" }}
              />
            </div>
          )}
        </div>

        {/* Scrubber */}
        <div
          className="rounded-2xl p-8"
          style={{
            background: "rgba(255,255,255,0.04)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <span
              className="text-xs"
              style={{ color: "rgba(255,255,255,0.35)", letterSpacing: "0.1em" }}
            >
              موقعیت فریم
            </span>
            <span
              className="text-xs tabular-nums font-mono"
              style={{ color: "rgba(201,168,76,0.7)" }}
            >
              {Math.round(progress * 100)}%
            </span>
          </div>

          {/* Track */}
          <div
            className="relative w-full h-2 rounded-full cursor-pointer select-none"
            style={{ background: "rgba(255,255,255,0.08)" }}
            onMouseDown={(e) => {
              isDragging.current = true;
              handleScrub(e.clientX, e.currentTarget.getBoundingClientRect());
            }}
            onMouseMove={(e) => {
              if (!isDragging.current) return;
              handleScrub(e.clientX, e.currentTarget.getBoundingClientRect());
            }}
            onMouseUp={() => { isDragging.current = false; }}
            onMouseLeave={() => { isDragging.current = false; }}
            onTouchStart={(e) => {
              isDragging.current = true;
              handleScrub(e.touches[0].clientX, e.currentTarget.getBoundingClientRect());
            }}
            onTouchMove={(e) => {
              if (!isDragging.current) return;
              handleScrub(e.touches[0].clientX, e.currentTarget.getBoundingClientRect());
            }}
            onTouchEnd={() => { isDragging.current = false; }}
          >
            {/* Fill (RTL: fills from right) */}
            <motion.div
              className="absolute top-0 right-0 h-full rounded-full"
              style={{
                background: "linear-gradient(270deg, #c9a84c, rgba(201,168,76,0.4))",
                width: `${progress * 100}%`,
              }}
              animate={{ width: `${progress * 100}%` }}
              transition={{ duration: 0 }}
            />
            {/* Thumb */}
            <motion.div
              className="absolute top-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 shadow-lg"
              style={{
                right: `calc(${progress * 100}% - 10px)`,
                background: "#c9a84c",
                borderColor: "rgba(255,255,255,0.8)",
                boxShadow: "0 0 16px rgba(201,168,76,0.8)",
              }}
            />
          </div>

          {/* Hint */}
          <div className="mt-4 flex items-center justify-center gap-2">
            <span className="text-lg">☝️</span>
            <span
              className="text-xs"
              style={{ color: "rgba(255,255,255,0.2)", letterSpacing: "0.1em" }}
            >
              بکش تا جادو رو ببینی
            </span>
          </div>
        </div>

        {/* Bottom note */}
        <p
          className="mt-8 text-center text-sm"
          style={{ color: "rgba(255,255,255,0.25)", lineHeight: 1.8 }}
        >
          همین کاری که الان کردی، اسکرول صفحه هم انجام می‌دهد —
          <br />
          فقط به صورت خودکار و روی کل صفحه.
        </p>
      </div>
    </section>
  );
}
