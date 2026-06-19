"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const technologies = [
  {
    category: "فریمورک",
    items: [
      { name: "Next.js 15", desc: "App Router + Server Components", icon: "▲", color: "#ffffff" },
      { name: "React 19", desc: "Concurrent rendering", icon: "⚛", color: "#61dafb" },
      { name: "TypeScript", desc: "Type-safe development", icon: "TS", color: "#3178c6" },
    ],
  },
  {
    category: "انیمیشن",
    items: [
      { name: "GSAP", desc: "ScrollTrigger + timeline", icon: "G", color: "#88ce02" },
      { name: "Framer Motion", desc: "React animations", icon: "FM", color: "#bb4be0" },
    ],
  },
  {
    category: "رندر",
    items: [
      { name: "Canvas API", desc: "Frame-by-frame rendering", icon: "□", color: "#ff9500" },
      { name: "Web APIs", desc: "XHR + Blob + rAF", icon: "⚡", color: "#ffd60a" },
    ],
  },
  {
    category: "استایل",
    items: [
      { name: "Tailwind CSS v4", desc: "@theme در globals.css", icon: "TW", color: "#38bdf8" },
      { name: "Vazirmatn", desc: "فونت فارسی پیشرفته", icon: "و", color: "#c9a84c" },
    ],
  },
];

export default function TechSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;

    gsap.fromTo(
      sectionRef.current.querySelector(".tech-header"),
      { opacity: 0, y: 40 },
      {
        opacity: 1, y: 0, duration: 1.2, ease: "power3.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 70%", toggleActions: "play none none reverse" },
      }
    );

    gsap.fromTo(
      sectionRef.current.querySelectorAll(".tech-category"),
      { opacity: 0, y: 40 },
      {
        opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current.querySelector(".tech-grid"),
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
      }
    );

    return () => ScrollTrigger.getAll().forEach((t) => t.kill());
  }, []);

  return (
    <section ref={sectionRef} id="tech"
      className="relative z-10 min-h-screen flex flex-col items-center justify-center py-32 px-6">
      <div className="max-w-5xl w-full mx-auto">

        {/* Header */}
        <div className="tech-header text-center mb-20" style={{ opacity: 0 }}>
          <span className="label-pill label-indigo mb-6">ابزارها</span>
          <h2 className="font-black mt-6"
            style={{ fontSize: "var(--text-h2)", letterSpacing: "-0.02em", lineHeight: 1.1 }}>
            <span style={{ color: "var(--color-text-primary)" }}>تکنولوژی‌های</span>
            <br />
            <span className="text-indigo-grad">پشت صحنه</span>
          </h2>
          <p className="mt-4 text-base max-w-lg mx-auto"
            style={{ color: "var(--color-text-muted)", lineHeight: 1.8 }}>
            مجموعه‌ای که ما را از یک ویدئوی ساده به یک تجربه‌ی تعاملی رساند
          </p>
        </div>

        {/* Grid */}
        <div className="tech-grid grid grid-cols-1 md:grid-cols-2 gap-6">
          {technologies.map((cat, ci) => (
            <div key={ci} className="tech-category card p-8" style={{ opacity: 0 }}>
              <div className="text-xs tracking-widest mb-6 font-medium"
                style={{ color: "var(--color-text-faint)", letterSpacing: "0.2em" }}>
                {cat.category}
              </div>

              <div className="flex flex-col gap-3">
                {cat.items.map((item, ii) => (
                  <motion.div
                    key={ii}
                    className="flex items-center gap-4 p-4 rounded-xl cursor-default"
                    style={{
                      background: "var(--color-glass-bg)",
                      border: "1px solid var(--color-glass-border)",
                    }}
                    whileHover={{
                      background: "var(--color-glass-bg-md)",
                      borderColor: `${item.color}28`,
                      x: -4,
                    }}
                    transition={{ duration: 0.2 }}
                  >
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0"
                      style={{
                        background: `${item.color}14`,
                        border: `1px solid ${item.color}28`,
                        color: item.color,
                        fontFamily: "var(--font-family-mono)",
                      }}
                    >
                      {item.icon}
                    </div>

                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="text-sm font-bold"
                        style={{ color: "var(--color-text-primary)" }}>
                        {item.name}
                      </span>
                      <span className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                        {item.desc}
                      </span>
                    </div>

                    <div className="w-1.5 h-1.5 rounded-full mr-auto flex-shrink-0"
                      style={{ background: item.color, opacity: 0.55 }} />
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Stat bar */}
        <div className="mt-8 grid grid-cols-3 rounded-2xl overflow-hidden"
          style={{ background: "var(--color-glass-bg)", border: "1px solid var(--color-glass-border)" }}>
          {[
            { num: "۶۰fps", label: "رندر بدون افت" },
            { num: "Canvas", label: "بدون تگ video" },
            { num: "~۰ms", label: "تأخیر اسکرول" },
          ].map((stat, i) => (
            <div key={i}
              className="flex flex-col items-center gap-1 py-6 px-4 text-center"
              style={{ borderRight: i < 2 ? "1px solid var(--color-glass-border)" : "none" }}>
              <span className="text-2xl font-black text-gold">{stat.num}</span>
              <span className="text-xs" style={{ color: "var(--color-text-muted)" }}>{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
