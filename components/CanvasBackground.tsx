"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function CanvasBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const rafRef = useRef<number>(0);
  const scrollProgressRef = useRef(0);
  const targetProgressRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Wait for video blob to be ready
    const initVideo = () => {
      const win = window as Window & typeof globalThis & { __videoBlob?: string };
      const src = win.__videoBlob;
      if (!src) {
        setTimeout(initVideo, 100);
        return;
      }

      const video = document.createElement("video");
      video.src = src;
      video.muted = true;
      video.playsInline = true;
      video.preload = "auto";
      videoRef.current = video;

      video.addEventListener("loadedmetadata", () => {
        setupScrollTrigger(video);
        startRenderLoop(canvas, ctx, video);
      });

      video.load();
    };

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const setupScrollTrigger = (video: HTMLVideoElement) => {
      ScrollTrigger.create({
        trigger: "#scroll-content",
        start: "top top",
        end: "bottom bottom",
        scrub: 1,
        onUpdate: (self) => {
          targetProgressRef.current = self.progress;
        },
      });
    };

    const startRenderLoop = (
      canvas: HTMLCanvasElement,
      ctx: CanvasRenderingContext2D,
      video: HTMLVideoElement
    ) => {
      const render = () => {
        // Smooth lerp toward target
        scrollProgressRef.current +=
          (targetProgressRef.current - scrollProgressRef.current) * 0.06;

        const duration = video.duration || 1;
        video.currentTime = scrollProgressRef.current * duration;

        // Clear
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw video frame with cover fit
        if (video.readyState >= 2) {
          const vW = video.videoWidth;
          const vH = video.videoHeight;
          const cW = canvas.width;
          const cH = canvas.height;

          const scale = Math.max(cW / vW, cH / vH);
          const dW = vW * scale;
          const dH = vH * scale;
          const dx = (cW - dW) / 2;
          const dy = (cH - dH) / 2;

          ctx.drawImage(video, dx, dy, dW, dH);

          // Dark overlay to allow text legibility — subtly less dark at start
          const overlayAlpha = 0.45 + scrollProgressRef.current * 0.25;
          ctx.fillStyle = `rgba(0,0,0,${overlayAlpha})`;
          ctx.fillRect(0, 0, cW, cH);
        }

        rafRef.current = requestAnimationFrame(render);
      };

      rafRef.current = requestAnimationFrame(render);
    };

    initVideo();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(rafRef.current);
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full"
      style={{ zIndex: 0 }}
    />
  );
}
