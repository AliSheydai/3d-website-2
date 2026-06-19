"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!footerRef.current) return;
    gsap.fromTo(footerRef.current,
      { opacity: 0, y: 30 },
      {
        opacity: 1, y: 0, duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: footerRef.current, start: "top 90%", toggleActions: "play none none reverse" },
      }
    );
    return () => ScrollTrigger.getAll().forEach((t) => t.kill());
  }, []);

  return (
    <footer ref={footerRef} className="relative z-10 py-20 px-6" style={{ opacity: 0 }}>
      <div className="max-w-5xl mx-auto">
        <div className="divider-gold mb-16" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-10">
          {/* Brand */}
          <div className="flex flex-col items-center md:items-start gap-3">
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 rounded-sm flex-shrink-0"
                style={{
                  background: "linear-gradient(135deg, rgba(201,168,76,0.85), rgba(201,168,76,0.22))",
                  border: "1px solid rgba(201,168,76,0.4)",
                }}
              />
              <span className="text-lg font-bold" style={{ color: "var(--color-text-primary)", letterSpacing: "0.25em" }}>
                فریم‌اسکرول
              </span>
            </div>
            <p className="text-xs text-center md:text-right"
              style={{ color: "var(--color-text-faint)", lineHeight: 1.75, maxWidth: "220px" }}>
              ساخته شده با ❤️ برای نشان دادن قدرت Canvas API و GSAP در وب مدرن
            </p>
          </div>

          {/* Quote */}
          <div className="text-center flex-1 max-w-xs">
            <blockquote className="text-base font-light italic"
              style={{ color: "var(--color-text-muted)", lineHeight: 1.85 }}>
              «اسکرول دیگر فقط پیمایش نیست؛
              <br />
              ابزاری برای روایت است.»
            </blockquote>
          </div>

          {/* Links */}
          <div className="flex flex-col items-center md:items-end gap-4">
            <div className="flex items-center gap-3">
              {[
                { label: "GitHub", icon: "⌥" },
                { label: "Twitter", icon: "✕" },
                { label: "LinkedIn", icon: "in" },
              ].map((s) => (
                <motion.button
                  key={s.label}
                  className="btn-ghost w-10 h-10 p-0 flex items-center justify-center rounded-xl text-sm"
                  style={{ fontFamily: "var(--font-family-mono)" }}
                  whileHover={{ scale: 1.06, borderColor: "rgba(201,168,76,0.35)", color: "var(--color-gold)" }}
                  whileTap={{ scale: 0.94 }}
                >
                  {s.icon}
                </motion.button>
              ))}
            </div>
            <span className="text-xs" style={{ color: "var(--color-text-faint)", letterSpacing: "0.1em" }}>
              © ۱۴۰۴ — فریم‌اسکرول
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
