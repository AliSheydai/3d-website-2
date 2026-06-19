"use client"

import React, { useRef, useMemo, useState, useEffect, Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/* ====================================================================
   AURA NOIR — scroll-driven exploded perfume bottle
   Original stylized design (not a reverse-engineering of any
   real product) inspired by the moodboard's matte-black /
   faceted-crystal / brushed-bronze language.
   ==================================================================== */

/* ---------------------------------------------------------------
   PALETTE
   --------------------------------------------------------------- */
const PALETTE = {
  bg: "#0a0908",
  bgVignette: "#000000",
  gold: "#c9a86a",
  goldSoft: "#a98c5c",
  glass: "#141210",
  metal: "#3d3530",
  crystal: "#e8e2d4",
  ink: "#070605",
};

/* ---------------------------------------------------------------
   GEOMETRY BUILDERS
   Custom profiles instead of primitive boxes — squared body with
   chamfered vertical edges, faceted octagonal crystal base, a
   lathed cap with a flared top, and a lathed atomizer neck.
   --------------------------------------------------------------- */

// Rounded-rect cross-section, extruded, with optional taper applied
// per-vertex afterwards. Used for the bottle body.
function roundedRectShape(w, d, r) {
  const shape = new THREE.Shape();
  const hw = w / 2, hd = d / 2;
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  return shape;
}

function buildBodyGeometry() {
  const width = 1.0;
  const depth = 0.62;
  const height = 1.85;
  const corner = 0.07;
  const bevel = 0.045;

  const shape = roundedRectShape(width, depth, corner);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 6,
    curveSegments: 12,
    steps: 1,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, height / 2, 0);

  // Gentle shoulder taper near the top + slight waist taper near base,
  // applied as a vertical profile multiplier on x/z.
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = y / height; // 0 bottom .. 1 top
    let scale = 1.0;
    if (t > 0.82) {
      // shoulder pulls in toward the neck seat
      const k = (t - 0.82) / 0.18;
      scale = 1.0 - 0.22 * k * k;
    } else if (t < 0.05) {
      // tiny base relief
      const k = 1 - t / 0.05;
      scale = 1.0 - 0.04 * k;
    }
    pos.setX(i, pos.getX(i) * scale);
    pos.setZ(i, pos.getZ(i) * scale);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

// Octagonal faceted crystal base — a lathe-free custom prism so facets
// stay flat (lathe would smooth them into a cone).
function buildCrystalBaseGeometry() {
  const sides = 8;
  const rTop = 0.62;
  const rBottom = 0.5;
  const height = 0.42;

  const shape = new THREE.Shape();
  for (let i = 0; i <= sides; i++) {
    const a = (i / sides) * Math.PI * 2 + Math.PI / sides;
    const x = Math.cos(a) * rTop;
    const y = Math.sin(a) * rTop;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 3,
    curveSegments: 1,
  });
  geo.rotateX(-Math.PI / 2);

  // taper inward toward the bottom for a gem-cut feel
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = (y + height) / height; // 0 bottom .. 1 top (after rotation y is negative-ish)
    const clamped = Math.min(Math.max(t, 0), 1);
    const scale = rBottom / rTop + (1 - rBottom / rTop) * clamped;
    pos.setX(i, pos.getX(i) * scale);
    pos.setZ(i, pos.getZ(i) * scale);
  }
  pos.needsUpdate = true;
  geo.translate(0, height / 2, 0);
  geo.computeVertexNormals();
  return geo;
}

function buildPlatformGeometry() {
  const shape = roundedRectShape(1.5, 1.1, 0.1);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 4,
    curveSegments: 8,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0.16 / 2, 0);
  return geo;
}

function buildNeckRingGeometry() {
  return new THREE.CylinderGeometry(0.27, 0.3, 0.14, 32);
}

// Lathed atomizer stem: thin neck rising to a collar
function buildAtomizerGeometry() {
  const pts = [
    new THREE.Vector2(0.16, 0.0),
    new THREE.Vector2(0.16, 0.05),
    new THREE.Vector2(0.21, 0.07),
    new THREE.Vector2(0.21, 0.22),
    new THREE.Vector2(0.15, 0.25),
    new THREE.Vector2(0.15, 0.34),
    new THREE.Vector2(0.23, 0.37),
    new THREE.Vector2(0.23, 0.4),
  ];
  const geo = new THREE.LatheGeometry(pts, 32);
  geo.computeVertexNormals();
  return geo;
}

// Cap: flared wider top, tapered chamfered base — the inverse-trapezoid
// silhouette visible in the reference (cap reads wider at top than neck).
function buildCapBaseGeometry() {
  const shape = roundedRectShape(0.62, 0.62, 0.05);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 3,
    curveSegments: 8,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0.22 / 2, 0);
  return geo;
}

function buildCapTopGeometry() {
  const height = 0.5;
  const shapeBottom = roundedRectShape(0.66, 0.66, 0.06);
  const geo = new THREE.ExtrudeGeometry(shapeBottom, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.035,
    bevelSegments: 6,
    curveSegments: 10,
  });
  geo.rotateX(-Math.PI / 2);

  // flare: wider at the very top, like the reference cap silhouette
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = y / height;
    const scale = 1.0 + 0.16 * Math.max(0, t - 0.55);
    pos.setX(i, pos.getX(i) * scale);
    pos.setZ(i, pos.getZ(i) * scale);
  }
  pos.needsUpdate = true;
  geo.translate(0, height / 2, 0);
  geo.computeVertexNormals();
  return geo;
}

/* ---------------------------------------------------------------
   LAYOUT — assembled Y offsets (bottom of each part, stacked)
   --------------------------------------------------------------- */
const LAYOUT = (() => {
  const platformH = 0.16;
  const crystalH = 0.42;
  const bodyH = 1.85;
  const ringH = 0.14;
  const capBaseH = 0.22;
  const capTopH = 0.5;

  const platformY = 0;
  const crystalY = platformY + platformH;
  const bodyY = crystalY + crystalH;
  const ringY = bodyY + bodyH - 0.05;
  const capBaseY = ringY + ringH;
  const capTopY = capBaseY + capBaseH;
  const atomizerY = capTopY; // sits inside, rises from neck before cap

  return {
    platformY, crystalY, bodyY, ringY, capBaseY, capTopY, atomizerY,
    platformH, crystalH, bodyH, ringH, capBaseH, capTopH,
    totalHeight: capTopY + capTopH,
  };
})();

const CENTER_Y = LAYOUT.totalHeight / 2.05;

/* ---------------------------------------------------------------
   EXPLODE OFFSETS — per part, applied along Y at explode=1
   --------------------------------------------------------------- */
const EXPLODE_OFFSET = {
  capTop: 1.55,
  capBase: 1.05,
  atomizer: 1.3,
  neckRing: 0.55,
  body: 0,
  crystalBase: -0.65,
  platform: -1.15,
  label: 0,
};

/* ---------------------------------------------------------------
   PART COMPONENT — lerps position by explode factor
   --------------------------------------------------------------- */
function Part({ geometry, material, baseY, offsetKey, explodeRef, rotationY = 0, children }) {
  const ref = useRef();
  useFrame(() => {
    if (!ref.current) return;
    const e = explodeRef.current;
    ref.current.position.y = baseY - CENTER_Y + EXPLODE_OFFSET[offsetKey] * e;
  });
  return (
    <group ref={ref} rotation-y={rotationY}>
      <mesh geometry={geometry} material={material} castShadow receiveShadow>
        {children}
      </mesh>
    </group>
  );
}

/* ---------------------------------------------------------------
   LABEL — separate thin plane sitting slightly off the glass
   --------------------------------------------------------------- */
function Label({ baseY, explodeRef }) {
  const ref = useRef();
  useFrame(() => {
    if (!ref.current) return;
    const e = explodeRef.current;
    ref.current.position.y = baseY - CENTER_Y + EXPLODE_OFFSET.label * e;
  });

  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 320;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#0d0c0b";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#c9a86a";
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);

    ctx.textAlign = "center";
    ctx.fillStyle = "#d8c39a";
    ctx.font = "italic 54px Georgia, 'Times New Roman', serif";
    ctx.fillText("Aura Noir", canvas.width / 2, 150);

    ctx.font = "300 16px Georgia, serif";
    ctx.letterSpacing = "4px";
    ctx.fillStyle = "#8d7a5a";
    ctx.fillText("E X T R A I T   D E   P A R F U M", canvas.width / 2, 200);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  return (
    <group ref={ref} position={[0, 0, 0.315]}>
      <mesh castShadow>
        <planeGeometry args={[0.62, 0.39]} />
        <meshPhysicalMaterial
          map={texture}
          roughness={0.55}
          metalness={0}
          clearcoat={0.1}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

/* ---------------------------------------------------------------
   BOTTLE GROUP
   --------------------------------------------------------------- */
function Bottle({ explodeRef }) {
  const geometries = useMemo(
    () => ({
      body: buildBodyGeometry(),
      crystal: buildCrystalBaseGeometry(),
      platform: buildPlatformGeometry(),
      ring: buildNeckRingGeometry(),
      capBase: buildCapBaseGeometry(),
      capTop: buildCapTopGeometry(),
      atomizer: buildAtomizerGeometry(),
    }),
    []
  );

  const materials = useMemo(
    () => ({
      glass: new THREE.MeshPhysicalMaterial({
        color: PALETTE.glass,
        roughness: 0.12,
        metalness: 0,
        transmission: 0.2,
        ior: 1.5,
        thickness: 2.2,
        attenuationColor: new THREE.Color("#1a1815"),
        attenuationDistance: 0.6,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        envMapIntensity: 1.4,
      }),
      crystal: new THREE.MeshPhysicalMaterial({
        color: "#cfc9bb",
        roughness: 0.04,
        metalness: 0,
        transmission: 0.92,
        ior: 1.52,
        thickness: 1.4,
        clearcoat: 1,
        clearcoatRoughness: 0.02,
        envMapIntensity: 2,
      }),
      platform: new THREE.MeshPhysicalMaterial({
        color: PALETTE.ink,
        roughness: 0.35,
        metalness: 0.1,
        clearcoat: 0.4,
        clearcoatRoughness: 0.3,
      }),
      metal: new THREE.MeshPhysicalMaterial({
        color: PALETTE.metal,
        roughness: 0.32,
        metalness: 0.85,
        clearcoat: 0.2,
      }),
      cap: new THREE.MeshPhysicalMaterial({
        color: "#0c0b0a",
        roughness: 0.16,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
      }),
    }),
    []
  );

  return (
    <group>
      <Part geometry={geometries.platform} material={materials.platform} baseY={LAYOUT.platformY + LAYOUT.platformH / 2} offsetKey="platform" explodeRef={explodeRef} />
      <Part geometry={geometries.crystal} material={materials.crystal} baseY={LAYOUT.crystalY + LAYOUT.crystalH / 2} offsetKey="crystalBase" explodeRef={explodeRef} />
      <Part geometry={geometries.body} material={materials.glass} baseY={LAYOUT.bodyY} offsetKey="body" explodeRef={explodeRef} />
      <Label baseY={LAYOUT.bodyY + LAYOUT.bodyH * 0.42} explodeRef={explodeRef} />
      <Part geometry={geometries.ring} material={materials.metal} baseY={LAYOUT.ringY + LAYOUT.ringH / 2} offsetKey="neckRing" explodeRef={explodeRef} />
      <Part geometry={geometries.capBase} material={materials.cap} baseY={LAYOUT.capBaseY + LAYOUT.capBaseH / 2} offsetKey="capBase" explodeRef={explodeRef} />
      <Part geometry={geometries.atomizer} material={materials.metal} baseY={LAYOUT.capBaseY + 0.18} offsetKey="atomizer" explodeRef={explodeRef} />
      <Part geometry={geometries.capTop} material={materials.cap} baseY={LAYOUT.capTopY + LAYOUT.capTopH / 2} offsetKey="capTop" explodeRef={explodeRef} />
    </group>
  );
}

/* ---------------------------------------------------------------
   CONTACT SHADOW (cheap, baked blob shadow under the platform)
   --------------------------------------------------------------- */
function GroundShadow() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, "rgba(0,0,0,0.55)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(canvas);
  }, []);
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, -CENTER_Y - 0.02, 0]}>
      <planeGeometry args={[3.6, 2.6]} />
      <meshBasicMaterial map={texture} transparent opacity={0.9} depthWrite={false} />
    </mesh>
  );
}

/* ---------------------------------------------------------------
   RIG — handles scroll -> explode mapping, gentle auto-rotate,
   subtle mouse parallax (echoing the moodboard's stated features)
   --------------------------------------------------------------- */
function Rig({ explodeRef, scrollRef }) {
  const group = useRef();
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state, delta) => {
    if (!group.current) return;
    const targetExplode = scrollRef.current;
    explodeRef.current += (targetExplode - explodeRef.current) * Math.min(1, delta * 4);

    const baseRotation = explodeRef.current * 0.35;
    const targetY = baseRotation + mouse.current.x * 0.18;
    const targetX = -mouse.current.y * 0.08;
    group.current.rotation.y += (targetY - group.current.rotation.y) * 0.06;
    group.current.rotation.x += (targetX - group.current.rotation.x) * 0.06;
  });

  return (
    <group ref={group}>
      <Bottle explodeRef={explodeRef} />
      <GroundShadow />
    </group>
  );
}

/* ---------------------------------------------------------------
   LIGHTING
   --------------------------------------------------------------- */
function Lighting() {
  return (
    <>
      <ambientLight intensity={0.18} color="#3a3024" />
      <directionalLight
        position={[2.4, 3.2, 2.6]}
        intensity={2.4}
        color="#fff1d6"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-2.6, 1.4, -1.6]} intensity={1.1} color="#c9a86a" />
      <directionalLight position={[0, 1.0, -3]} intensity={0.6} color="#7a8fa6" />
      <pointLight position={[0, 2.4, 1.6]} intensity={0.6} color="#e8d3a0" />
    </>
  );
}

/* ---------------------------------------------------------------
   SCENE
   --------------------------------------------------------------- */
function Scene({ scrollRef }) {
  const explodeRef = useRef(0);
  const { gl } = useThree();
  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.05;
  }, [gl]);

  return (
    <>
      <Lighting />
      <fog attach="fog" args={[PALETTE.bg, 6, 14]} />
      <Rig explodeRef={explodeRef} scrollRef={scrollRef} />
    </>
  );
}

/* ---------------------------------------------------------------
   STORY COPY — appears alongside each explode stage
   --------------------------------------------------------------- */
const STAGES = [
  { range: [0, 0.05], eyebrow: "AURA NOIR", title: "Assembled.", body: "Every part in place, exactly as it leaves the atelier." },
  { range: [0.12, 0.32], eyebrow: "01 — CAP & ATOMIZER", title: "Lacquered shut.", body: "A flared black-lacquer cap seats over a brushed bronze atomizer, finished by hand." },
  { range: [0.38, 0.58], eyebrow: "02 — THE BODY", title: "Matte, weighted, dark.", body: "Smoked glass with a soft clearcoat — the scent stays unseen until it's worn." },
  { range: [0.64, 0.82], eyebrow: "03 — CRYSTAL BASE", title: "Cut to catch light.", body: "An octagonal crystal foot, faceted so every angle throws a different reflection." },
  { range: [0.88, 1.0], eyebrow: "04 — THE PLATFORM", title: "Fully exploded.", body: "Scroll back up to watch Aura Noir reassemble itself, layer by layer." },
];

function useActiveStage(progress) {
  return useMemo(() => {
    let active = STAGES[0];
    for (const s of STAGES) {
      if (progress >= s.range[0]) active = s;
    }
    return active;
  }, [progress]);
}

/* ---------------------------------------------------------------
   ROOT COMPONENT
   --------------------------------------------------------------- */
export default function AuraNoirExperience() {
  const scrollRef = useRef(0);
  const [progress, setProgress] = useState(0);
  const containerRef = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      const el = containerRef.current;
      if (!el) return;
      const max = el.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 0;
      scrollRef.current = p;
      setProgress(p);
    };
    const el = containerRef.current;
    el?.addEventListener("scroll", onScroll, { passive: true });
    return () => el?.removeEventListener("scroll", onScroll);
  }, []);

  const activeStage = useActiveStage(progress);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100vh",
        background: PALETTE.bg,
        fontFamily: "Georgia, 'Times New Roman', serif",
        overflow: "hidden",
      }}
    >
      {/* Pinned 3D canvas */}
      <div style={{ position: "absolute", inset: 0, zIndex: 1 }}>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 0.15, 4.4], fov: 32 }}
          gl={{ antialias: true, alpha: false }}
        >
          <color attach="background" args={[PALETTE.bg]} />
          <Suspense fallback={null}>
            <Scene scrollRef={scrollRef} />
          </Suspense>
        </Canvas>
      </div>

      {/* Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 2,
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at 50% 45%, transparent 35%, rgba(0,0,0,0.55) 100%)",
        }}
      />

      {/* Top nav */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 3,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "26px 48px",
          letterSpacing: "0.18em",
          fontSize: 12,
          color: PALETTE.crystal,
          opacity: 0.85,
        }}
      >
        <div style={{ fontStyle: "italic", fontSize: 17, letterSpacing: "0.12em" }}>
          Aura Noir
        </div>
        <div style={{ display: "flex", gap: 28, fontSize: 11 }}>
          <span>SCENTS</span>
          <span>COLLECTION</span>
          <span>ABOUT</span>
          <span>JOURNAL</span>
        </div>
        <div style={{ fontSize: 11 }}>CART (0)</div>
      </div>

      {/* Stage copy */}
      <div
        style={{
          position: "absolute",
          left: 48,
          top: "38%",
          zIndex: 3,
          maxWidth: 320,
          color: PALETTE.crystal,
          transition: "opacity 0.4s ease",
        }}
      >
        <div
          style={{
            color: PALETTE.gold,
            fontSize: 11,
            letterSpacing: "0.22em",
            marginBottom: 14,
          }}
        >
          {activeStage.eyebrow}
        </div>
        <div
          style={{
            fontSize: 38,
            fontStyle: "italic",
            lineHeight: 1.15,
            marginBottom: 16,
          }}
        >
          {activeStage.title}
        </div>
        <div
          style={{
            fontFamily: "system-ui, sans-serif",
            fontSize: 14,
            lineHeight: 1.6,
            color: "#b9b2a4",
            fontWeight: 300,
          }}
        >
          {activeStage.body}
        </div>
      </div>

      {/* Progress rail */}
      <div
        style={{
          position: "absolute",
          right: 40,
          top: "50%",
          transform: "translateY(-50%)",
          zIndex: 3,
          height: 160,
          width: 1,
          background: "rgba(201,168,106,0.25)",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: -3,
            width: 7,
            height: 7,
            borderRadius: "50%",
            background: PALETTE.gold,
            transform: `translateY(${progress * 153}px)`,
            transition: "transform 0.1s linear",
          }}
        />
      </div>

      {/* Scroll hint */}
      <div
        style={{
          position: "absolute",
          bottom: 28,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 3,
          textAlign: "center",
          color: "#8d8576",
          fontSize: 10,
          letterSpacing: "0.25em",
          opacity: progress > 0.05 ? 0 : 0.8,
          transition: "opacity 0.4s ease",
        }}
      >
        <div style={{ marginBottom: 8 }}>SCROLL TO REVEAL</div>
        <div
          style={{
            width: 18,
            height: 28,
            border: "1px solid #8d8576",
            borderRadius: 12,
            margin: "0 auto",
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 5,
              left: "50%",
              width: 3,
              height: 6,
              background: "#8d8576",
              borderRadius: 2,
              transform: "translateX(-50%)",
            }}
          />
        </div>
      </div>

      {/* Scroll-driver: tall invisible track that produces the scroll progress */}
      <div
        ref={containerRef}
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 0,
          overflowY: "scroll",
        }}
      >
        <div style={{ height: "500vh" }} />
      </div>
    </div>
  );
}
