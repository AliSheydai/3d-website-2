# فریم‌اسکرول 🎬

یک تجربه‌ی تعاملی سینمایی — ویدئو فریم به فریم با اسکرول پخش می‌شود.

---

## نصب و راه‌اندازی

### ۱. پروژه Next.js آماده داری. این پکیج‌ها رو نصب کن:

```bash
npm install gsap framer-motion
npm install --save-dev @types/node
```

### ۲. فایل‌ها را کپی کن

همه فایل‌های این پوشه را به پروژه‌ات کپی کن:

```
app/
  globals.css      ← جایگزین کن
  layout.tsx       ← جایگزین کن
  page.tsx         ← جایگزین کن

components/        ← پوشه جدید بساز
  Loader.tsx
  CanvasBackground.tsx
  Navbar.tsx
  HeroSection.tsx
  ConceptSection.tsx
  HowItWorksSection.tsx
  TechSection.tsx
  PlaygroundSection.tsx
  Footer.tsx

tailwind.config.ts ← جایگزین کن
```

### ۳. فونت Vazirmatn را دانلود کن

از [vazirmatn.ir](https://vazirmatn.ir) یا [GitHub](https://github.com/rastikerdar/vazirmatn/releases) فایل‌های woff2 را دانلود کن.

این فایل‌ها را در `public/fonts/` قرار بده:

```
public/
  fonts/
    Vazirmatn-Thin.woff2
    Vazirmatn-Light.woff2
    Vazirmatn-Regular.woff2
    Vazirmatn-Medium.woff2
    Vazirmatn-Bold.woff2
    Vazirmatn-Black.woff2
```

> **شورت‌کات:** می‌تونی فقط Regular و Bold رو دانلود کنی و بقیه رو از layout.tsx حذف کنی.

### ۴. `next.config.js` را به‌روز کن

اطمینان حاصل کن که این تنظیم وجود داره:

```js
/** @type {import('next').NextConfig} */
const nextConfig = {};

export default nextConfig;
```

### ۵. اجرا کن

```bash
npm run dev
```

---

## ساختار پروژه

```
┌─ app/
│   ├─ globals.css          # استایل‌های پایه + glassmorphism
│   ├─ layout.tsx           # فونت Vazirmatn + metadata
│   └─ page.tsx             # اسمبل همه کامپوننت‌ها
│
├─ components/
│   ├─ Loader.tsx           # لودینگ اسکرین + دانلود ویدئو
│   ├─ CanvasBackground.tsx # رندر فریم‌ها روی Canvas + GSAP ScrollTrigger
│   ├─ Navbar.tsx           # ناوبار با glassmorphism
│   ├─ HeroSection.tsx      # صفحه اول با انیمیشن ورود
│   ├─ ConceptSection.tsx   # توضیح ایده با کارت‌ها
│   ├─ HowItWorksSection.tsx # مراحل فنی با کدنمایی
│   ├─ TechSection.tsx      # تکنولوژی‌های استفاده‌شده
│   ├─ PlaygroundSection.tsx # اسکرابر تعاملی
│   └─ Footer.tsx           # فوتر
│
└─ public/
    └─ fonts/               # فونت Vazirmatn
```

---

## چطور کار می‌کند؟

```
[Loader] ویدئو را XHR می‌کند → Blob در window.__videoBlob ذخیره می‌شود
    ↓
[CanvasBackground] video element مخفی می‌سازد → canvas را می‌کشد
    ↓
[GSAP ScrollTrigger] progress 0-1 می‌دهد
    ↓
[RAF Loop] lerp + video.currentTime + drawImage
```

---

## شخصی‌سازی

### تغییر ویدئو

در `components/Loader.tsx` خط اول:

```ts
const VIDEO_URL = "لینک ویدئوی خودت";
```

### تغییر رنگ‌ها

در `app/globals.css`:

```css
:root {
  --accent-gold: #c9a84c; /* رنگ اصلی */
  --accent-rose: #e8a0a0;
  --accent-cyan: #7ecfcf;
}
```

### تنظیم نرمی اسکرول

در `components/CanvasBackground.tsx`:

```ts
scrollProgressRef.current +=
  (targetProgressRef.current - scrollProgressRef.current) * 0.06;
// عدد کوچک‌تر = نرم‌تر، عدد بزرگ‌تر = سریع‌تر
```

---

## نکات مهم

- **CORS**: ویدئو باید CORS header داشته باشه. ویدئوی این پروژه از CloudFront است و CORS دارد.
- **موبایل**: روی موبایل Canvas پرفورمنس کمتری داره. اگه خواستی می‌تونی برای موبایل به video.currentTime مستقیم برگردی.
- **RTL**: سایت کامل RTL است. اگه می‌خوای بخشی LTR باشه (مثل کدها) `dir="ltr"` اضافه کن.
