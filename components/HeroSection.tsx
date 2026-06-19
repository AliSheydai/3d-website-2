"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const subRef = useRef<HTMLDivElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!heroRef.current) return;

    const tl = gsap.timeline({ delay: 1.6 });

    tl.fromTo(
      subRef.current,
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 1, ease: "power3.out" }
    )
      .fromTo(
        headlineRef.current,
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 1.2, ease: "power3.out" },
        "-=0.6"
      )
      .fromTo(
        scrollIndicatorRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.8, ease: "power2.out" },
        "-=0.3"
      );

    // Fade hero on scroll
    ScrollTrigger.create({
      trigger: "#scroll-content",
      start: "top top",
      end: () => `+=${window.innerHeight * 0.6}`,
      scrub: true,
      onUpdate: (self) => {
        if (heroRef.current) {
          heroRef.current.style.opacity = String(1 - self.progress * 1.3);
          heroRef.current.style.transform = `translateY(${self.progress * -40}px)`;
        }
      },
    });

    return () => ScrollTrigger.getAll().forEach((t) => t.kill());
  }, []);

  return (
    <section
      ref={heroRef}
      id="hero"
      className="fixed inset-0 flex flex-col items-center justify-end pb-24 text-center pointer-events-none"
      style={{ zIndex: 10 }}
    >
      {/* Subtitle */}
      <div ref={subRef} style={{ opacity: 0 }}>
        <div
          className="inline-flex items-center gap-3 px-4 py-2 rounded-full mb-8"
          style={{
            background: "rgba(201,168,76,0.08)",
            border: "1px solid rgba(201,168,76,0.2)",
          }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full animate-pulse"
            style={{ background: "#c9a84c" }}
          />
          <span
            className="text-xs tracking-widest"
            style={{ color: "rgba(201,168,76,0.8)", letterSpacing: "0.2em" }}
          >
            یک تجربه‌ی تعاملی
          </span>
        </div>
      </div>

      {/* Headline */}
      <div ref={headlineRef} style={{ opacity: 0 }}>
        <h1
          className="font-black leading-tight mb-6 px-6"
          style={{
            fontSize: "clamp(2.5rem, 7vw, 6rem)",
            maxWidth: "900px",
            letterSpacing: "-0.02em",
            lineHeight: "1.05",
          }}
        >
          <span style={{ color: "rgba(255,255,255,0.95)" }}>وقتی </span>
          <span
            style={{
              background: "linear-gradient(135deg, #c9a84c, #f0d080)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            اسکرول
          </span>
          <br />
          <span style={{ color: "rgba(255,255,255,0.95)" }}>
            کارگردان می‌شود
          </span>
        </h1>

        <p
          className="text-base md:text-lg max-w-lg mx-auto px-6"
          style={{
            color: "rgba(255,255,255,0.4)",
            lineHeight: "1.8",
            fontWeight: 300,
          }}
        >
          هر اسکرول یک فریم. هر لحظه یک تصویر.
          <br />
          این سایت خودش داستانش را تعریف می‌کند.
        </p>
      </div>

      {/* Scroll indicator */}
      <div
        ref={scrollIndicatorRef}
        className="absolute bottom-10 flex flex-col items-center gap-3"
        style={{ opacity: 0 }}
      >
        <div
          className="w-px h-12 relative overflow-hidden"
          style={{ background: "rgba(255,255,255,0.1)" }}
        >
          <motion.div
            className="absolute top-0 left-0 w-full"
            style={{ background: "rgba(201,168,76,0.8)", height: "40%" }}
            animate={{ y: ["-100%", "300%"] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
        <span
          className="text-xs tracking-widest rotate-0"
          style={{ color: "rgba(255,255,255,0.25)", letterSpacing: "0.25em", fontSize: "10px" }}
        >
          اسکرول کن
        </span>
      </div>
    </section>
  );
}
