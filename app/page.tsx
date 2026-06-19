"use client";

import dynamic from "next/dynamic";

// Dynamic imports to avoid SSR issues with canvas/GSAP
const Loader = dynamic(() => import("@/components/Loader"), { ssr: false });
const CanvasBackground = dynamic(() => import("@/components/CanvasBackground"), { ssr: false });
const Navbar = dynamic(() => import("@/components/Navbar"), { ssr: false });
const HeroSection = dynamic(() => import("@/components/HeroSection"), { ssr: false });
const ConceptSection = dynamic(() => import("@/components/ConceptSection"), { ssr: false });
const HowItWorksSection = dynamic(() => import("@/components/HowItWorksSection"), { ssr: false });
const TechSection = dynamic(() => import("@/components/TechSection"), { ssr: false });
const PlaygroundSection = dynamic(() => import("@/components/PlaygroundSection"), { ssr: false });
const Footer = dynamic(() => import("@/components/Footer"), { ssr: false });

export default function Home() {
  return (
    <main className="grain vignette">
      <Loader />
      <CanvasBackground />
      <Navbar />

      {/* Scrollable content wrapper */}
      <div id="scroll-content">
        <HeroSection />

        {/* Spacer — video plays during scroll through these spacers */}
        <div style={{ height: "200vh" }} />

        <ConceptSection />
        <div style={{ height: "150vh" }} />

        <HowItWorksSection />
        <div style={{ height: "150vh" }} />

        <TechSection />
        <div style={{ height: "100vh" }} />

        <PlaygroundSection />
        <div style={{ height: "50vh" }} />

        <Footer />
      </div>
    </main>
  );
}
