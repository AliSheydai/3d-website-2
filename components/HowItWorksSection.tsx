"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const steps = [
  {
    num: "۰۱",
    title: "دانلود و کش ویدئو",
    code: `const xhr = new XMLHttpRequest();
xhr.responseType = "blob";
xhr.onload = () => {
  const url = URL.createObjectURL(xhr.response);
  window.__videoBlob = url; // کش در مموری
};`,
    desc: "اول از همه ویدئو کامل دانلود و به‌صورت Blob در مموری ذخیره می‌شود. این یعنی هیچ‌وقت حین اسکرول بافرینگ نداریم.",
    color: "var(--color-gold)",
    labelClass: "label-gold",
  },
  {
    num: "۰۲",
    title: "Canvas به جای video tag",
    code: `const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const video = document.createElement('video');
video.src = window.__videoBlob;`,
    desc: "به جای استفاده از تگ video مستقیم، یک المان video مخفی می‌سازیم. Canvas فریم‌ها را از آن می‌خواند و رندر می‌کند. کنترل کامل روی هر پیکسل.",
    color: "var(--color-cyan)",
    labelClass: "label-cyan",
  },
  {
    num: "۰۳",
    title: "GSAP ScrollTrigger",
    code: `ScrollTrigger.create({
  trigger: "#content",
  start: "top top",
  end: "bottom bottom",
  scrub: 1,
  onUpdate: (self) => {
    targetProgress = self.progress; // 0 تا 1
  }
});`,
    desc: "GSAP ScrollTrigger اسکرول صفحه را ردیابی می‌کند و یک عدد بین ۰ تا ۱ می‌دهد. این عدد همان موقعیت ما در ویدئوست.",
    color: "var(--color-rose)",
    labelClass: "label-rose",
  },
  {
    num: "۰۴",
    title: "Lerp برای نرمی اسکرول",
    code: `// در هر فریم انیمیشن:
current += (target - current) * 0.06;
video.currentTime = current * video.duration;
ctx.drawImage(video, dx, dy, dW, dH);`,
    desc: "به جای جهش مستقیم به فریم، از interpolation خطی استفاده می‌کنیم. این نرمی سینمایی که می‌بینی نتیجه‌ی همین یک خط کد است.",
    color: "var(--color-indigo)",
    labelClass: "label-indigo",
  },
];

export default function HowItWorksSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stepsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (!sectionRef.current) return;

    gsap.fromTo(
      sectionRef.current.querySelector(".section-header"),
      { opacity: 0, y: 40 },
      {
        opacity: 1, y: 0, duration: 1.2, ease: "power3.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 70%", toggleActions: "play none none reverse" },
      }
    );

    stepsRef.current.forEach((step, i) => {
      if (!step) return;
      gsap.fromTo(step,
        { opacity: 0, x: i % 2 === 0 ? -50 : 50 },
        {
          opacity: 1, x: 0, duration: 1, ease: "power3.out",
          scrollTrigger: { trigger: step, start: "top 82%", toggleActions: "play none none reverse" },
        }
      );
    });

    return () => ScrollTrigger.getAll().forEach((t) => t.kill());
  }, []);

  return (
    <section ref={sectionRef} id="how" className="relative z-10 min-h-screen py-32 px-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="section-header text-center mb-24" style={{ opacity: 0 }}>
          <span className="label-pill label-cyan mb-6">پشت صحنه</span>
          <h2
            className="font-black mt-6"
            style={{
              fontSize: "var(--text-h2)",
              letterSpacing: "-0.02em",
              lineHeight: 1.1,
              color: "var(--color-text-primary)",
            }}
          >
            چطور ساخته شد؟
          </h2>
          <p className="mt-4 max-w-xl mx-auto text-base"
            style={{ color: "var(--color-text-muted)", lineHeight: 1.8 }}>
            چهار مرحله فنی که این تجربه را ممکن می‌کنند
          </p>
        </div>

        {/* Steps */}
        <div className="flex flex-col gap-6">
          {steps.map((step, i) => (
            <div
              key={i}
              ref={(el) => { stepsRef.current[i] = el; }}
              className="card overflow-hidden"
              style={{ opacity: 0 }}
            >
              <div className="flex flex-col md:flex-row">
                {/* Info */}
                <div className="flex-1 p-8 md:p-10 flex flex-col justify-center gap-5">
                  <div className="flex items-center gap-4">
                    <span
                      className="text-4xl font-black tabular-nums"
                      style={{ color: step.color, opacity: 0.22, fontVariantNumeric: "tabular-nums" }}
                    >
                      {step.num}
                    </span>
                    <div className="flex-1 h-px" style={{ background: `color-mix(in srgb, ${step.color} 15%, transparent)` }} />
                  </div>

                  <h3 className="text-xl md:text-2xl font-bold"
                    style={{ color: "var(--color-text-primary)" }}>
                    {step.title}
                  </h3>

                  <p className="text-sm" style={{ color: "var(--color-text-secondary)", lineHeight: "1.9" }}>
                    {step.desc}
                  </p>

                  <div className="w-10 h-0.5 rounded-full" style={{ background: step.color, opacity: 0.55 }} />
                </div>

                {/* Code */}
                <div
                  className="flex-1 code-window m-4 md:m-6 md:mr-0"
                  style={{ background: "rgba(0,0,0,0.38)" }}
                >
                  <div className="code-dots">
                    {["#ff5f57", "#febc2e", "#28c840"].map((c, j) => (
                      <div key={j} className="code-dot" style={{ background: c }} />
                    ))}
                    <span className="text-xs mr-2" style={{ color: "var(--color-text-faint)" }}>
                      scroll-video.ts
                    </span>
                  </div>
                  <pre className="p-6 text-xs overflow-x-auto"
                    style={{ color: "rgba(255,255,255,0.62)", lineHeight: "1.85" }}>
                    <code>{step.code}</code>
                  </pre>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
