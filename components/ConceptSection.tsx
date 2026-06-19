"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const concepts = [
  {
    icon: "🎬",
    tag: "ایده اصلی",
    title: "ویدئو به عنوان محیط",
    desc: "به جای اینکه ویدئو یک element باشد، کل صفحه‌ی ویدئو می‌شود. کاربر با اسکرول کردن، فریم به فریم جلو می‌رود — انگار که کارگردان فیلم است.",
    accent: "rgba(201,168,76,0.22)",
  },
  {
    icon: "🖼️",
    tag: "فلسفه طراحی",
    title: "اسکرول = زمان",
    desc: "در سینما زمان خطی است. اینجا کاربر کنترل زمان را دارد. هر پیکسل اسکرول معادل چند فریم از ویدئوست. این یعنی تجربه‌ای که هر بار متفاوت است.",
    accent: "rgba(126,207,207,0.22)",
  },
  {
    icon: "✨",
    tag: "نتیجه",
    title: "محتوا در بستر تصویر",
    desc: "متن‌ها، اطلاعات و محتوا روی ویدئو شناور می‌شوند. پس‌زمینه زنده است. صفحه نفس می‌کشد. این دیگر یک وبسایت معمولی نیست.",
    accent: "rgba(232,160,160,0.22)",
  },
];

export default function ConceptSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;

    gsap.fromTo(
      headerRef.current,
      { opacity: 0, y: 50, filter: "blur(10px)" },
      {
        opacity: 1, y: 0, filter: "blur(0px)",
        duration: 1.2, ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 70%",
          toggleActions: "play none none reverse",
        },
      }
    );

    const cards = cardsRef.current?.querySelectorAll(".concept-card");
    if (cards) {
      gsap.fromTo(cards,
        { opacity: 0, y: 60, scale: 0.96 },
        {
          opacity: 1, y: 0, scale: 1,
          duration: 1, stagger: 0.12, ease: "power3.out",
          scrollTrigger: {
            trigger: cardsRef.current,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        }
      );
    }

    return () => ScrollTrigger.getAll().forEach((t) => t.kill());
  }, []);

  return (
    <section
      ref={sectionRef}
      id="concept"
      className="relative z-10 min-h-screen flex flex-col items-center justify-center px-6 py-32"
    >
      {/* Header */}
      <div ref={headerRef} className="text-center mb-16" style={{ opacity: 0 }}>
        <span className="label-pill label-gold mb-6">ایده چیست؟</span>
        <h2
          className="font-black mt-6"
          style={{
            fontSize: "var(--text-h2)",
            maxWidth: "700px",
            lineHeight: 1.12,
            letterSpacing: "-0.02em",
          }}
        >
          <span style={{ color: "var(--color-text-primary)" }}>یک ویدئو،</span>
          <br />
          <span className="text-hero">هزار تجربه</span>
        </h2>
      </div>

      {/* Cards */}
      <div
        ref={cardsRef}
        className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl"
      >
        {concepts.map((c, i) => (
          <div
            key={i}
            className="concept-card card card-gold p-8 flex flex-col gap-4 cursor-default"
            style={{ opacity: 0 }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLDivElement).style.borderColor = c.accent;
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLDivElement).style.borderColor = "var(--color-glass-border)";
            }}
          >
            <div className="text-3xl">{c.icon}</div>

            <span
              className="text-xs font-semibold tracking-widest"
              style={{ color: "rgba(201,168,76,0.65)", letterSpacing: "0.18em" }}
            >
              {c.tag}
            </span>

            <h3
              className="text-xl font-bold leading-snug"
              style={{ color: "var(--color-text-primary)" }}
            >
              {c.title}
            </h3>

            <p
              className="text-sm flex-1"
              style={{ color: "var(--color-text-secondary)", lineHeight: "1.85" }}
            >
              {c.desc}
            </p>

            <div className="divider-subtle pt-4">
              <div
                className="w-8 h-px transition-all duration-500 group-hover:w-14 mt-4"
                style={{ background: "var(--color-gold)", opacity: 0.5 }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
