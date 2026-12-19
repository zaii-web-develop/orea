"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DEFAULT_FLAVOUR } from "@/data/flavours";
import { applyOreaBottleMaterials } from "@/components/three/oreaMaterials";
import { useInView } from "@/hooks/useInView";

gsap.registerPlugin(ScrollTrigger);

const MODEL_PATH = "/models/orea-citrus-nectar.glb";
const SCALE = 15.6;

interface AnatomySpec {
  id: string;
  num: string;
  title: string;
  detail: string;
  focusRotY: number;
}

const ANATOMY_SPECS: AnatomySpec[] = [
  {
    id: "glass",
    num: "01",
    title: "Crystal Glass",
    detail: "Weighted 24mm sculpted crystal base engineered for crisp vertical light refraction and tactile balance.",
    focusRotY: -0.24,
  },
  {
    id: "nectar",
    num: "02",
    title: "Citrus Nectar",
    detail: "Cold-pressed Sicilian blood orange, saffron stigmas, and raw blossom honey macerated at 12°C.",
    focusRotY: 0.12,
  },
  {
    id: "label",
    num: "03",
    title: "Crimson Label",
    detail: "Tactile crimson cotton-rag paper with hot-stamped metallic champagne-gold ORÉA foil typography.",
    focusRotY: 0.28,
  },
  {
    id: "seal",
    num: "04",
    title: "Precision Seal",
    detail: "Matte tamper-evident neck collar creating an airtight visual transition between crystal and copper.",
    focusRotY: -0.14,
  },
  {
    id: "cap",
    num: "05",
    title: "Rose Copper",
    detail: "Lathe-brushed fluted rose-copper closure machined for a controlled, substantial 180° tactile twist.",
    focusRotY: 0.18,
  },
];

interface AnatomyRigState {
  capY: number;
  capTwist: number;
  sealY: number;
  labelX: number;
  labelZ: number;
  labelRotY: number;
  liquidY: number;
  groupRotY: number;
}

function AnatomyBottle3D({
  rigRef,
  focusRotY,
}: {
  rigRef: React.MutableRefObject<AnatomyRigState>;
  focusRotY: number;
}) {
  const { scene } = useGLTF(MODEL_PATH);
  const groupRef = useRef<THREE.Group | null>(null);
  const smoothFocusRef = useRef(0);

  const { clonedScene, parts } = useMemo(() => {
    const clone = scene.clone(true);
    applyOreaBottleMaterials(clone, DEFAULT_FLAVOUR);

    const grab = (name: string) => {
      let found: THREE.Object3D | null = null;
      clone.traverse((c) => {
        if (c.name === name) found = c;
      });
      if (!found) return null;
      const obj = found as THREE.Object3D;
      return {
        obj,
        restPos: obj.position.clone(),
        restRot: obj.rotation.clone(),
        restQuat: obj.quaternion.clone(),
      };
    };

    return {
      clonedScene: clone,
      parts: {
        body: grab("Bottle_Body"),
        liquid: grab("Bottle_Liquid"),
        label: grab("Bottle_Label"),
        seal: grab("Bottle_Seal"),
        cap: grab("Bottle_Cap"),
      },
    };
  }, [scene]);

  useFrame((_, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const s = rigRef.current;
    const invS = 1 / SCALE;
    const damp = 1 - Math.exp(-6 * Math.min(delta, 0.05));
    smoothFocusRef.current = THREE.MathUtils.lerp(smoothFocusRef.current, focusRotY, damp);

    g.rotation.set(0.04, s.groupRotY + smoothFocusRef.current, 0);

    if (parts.cap) {
      parts.cap.obj.position.set(
        parts.cap.restPos.x,
        parts.cap.restPos.y + s.capY * invS,
        parts.cap.restPos.z
      );
      parts.cap.obj.rotation.set(
        parts.cap.restRot.x,
        parts.cap.restRot.y + s.capTwist,
        parts.cap.restRot.z
      );
    }
    if (parts.seal) {
      parts.seal.obj.position.set(
        parts.seal.restPos.x,
        parts.seal.restPos.y + s.sealY * invS,
        parts.seal.restPos.z
      );
    }
    if (parts.label) {
      parts.label.obj.position.set(
        parts.label.restPos.x + s.labelX * invS,
        parts.label.restPos.y,
        parts.label.restPos.z + s.labelZ * invS
      );
      parts.label.obj.rotation.set(
        parts.label.restRot.x,
        parts.label.restRot.y + s.labelRotY,
        parts.label.restRot.z
      );
    }
    if (parts.liquid) {
      parts.liquid.obj.position.set(
        parts.liquid.restPos.x,
        parts.liquid.restPos.y + s.liquidY * invS,
        parts.liquid.restPos.z
      );
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.25, 0]} scale={SCALE}>
      <primitive object={clonedScene} />
    </group>
  );
}

export function BottleAnatomySection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { ref: inViewRef, inView } = useInView("250px");
  const [selectedIdx, setSelectedIdx] = useState(0);

  const rigRef = useRef<AnatomyRigState>({
    capY: 0,
    capTwist: 0,
    sealY: 0,
    labelX: 0,
    labelZ: 0,
    labelRotY: 0,
    liquidY: 0,
    groupRotY: 0,
  });

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const proxy = rigRef.current;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=240%",
          pin: true,
          scrub: 0.65,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // 0–15%: Subtle straighten & approach
      tl.to(proxy, { groupRotY: -0.18, duration: 0.15, ease: "sine.inOut" }, 0.0);
      // 15–32%: Copper cap unscrews (180°) and lifts cleanly
      tl.to(proxy, { capY: 1.35, capTwist: Math.PI, duration: 0.17, ease: "power2.inOut" }, 0.15);
      // 32–45%: Matte seal separates from neck
      tl.to(proxy, { sealY: 0.72, duration: 0.13, ease: "power2.inOut" }, 0.32);
      // 45–62%: Crimson label detaches forward & sideways (preserving curvature & UVs)
      tl.to(proxy, { labelX: 0.75, labelZ: 1.15, labelRotY: 0.36, groupRotY: 0.14, duration: 0.17, ease: "power2.inOut" }, 0.45);
      // 62–78%: Internal amber liquid lifts into technical exploded view
      tl.to(proxy, { liquidY: 0.52, duration: 0.16, ease: "power2.inOut" }, 0.62);
      // 78–90%: Balanced exploded hold
      tl.to({}, { duration: 0.12 }, 0.78);
      // 90–100%: Clean reverse reassembly back to exact original rest transforms
      tl.to(
        proxy,
        {
          capY: 0,
          capTwist: 0,
          sealY: 0,
          labelX: 0,
          labelZ: 0,
          labelRotY: 0,
          liquidY: 0,
          groupRotY: 0,
          duration: 0.10,
          ease: "power2.inOut",
        },
        0.90
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const activeSpec = ANATOMY_SPECS[selectedIdx] ?? ANATOMY_SPECS[0];

  return (
    <section
      id="sec-anatomy"
      ref={(el) => {
        sectionRef.current = el;
        (inViewRef as React.MutableRefObject<HTMLElement | null>).current = el;
      }}
      className="relative flex h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#241713] px-[5vw] pt-24 pb-8 text-[#FAF4EE] antialiased md:pb-10"
    >
      {/* Top Row */}
      <div className="relative z-30 mx-auto flex w-full max-w-[1440px] items-center justify-between">
        <div>
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.26em] text-[#B97150] tabular-nums">
            03 / 10 · Exploded Engineering
          </p>
          <h2 className="mt-2 font-serif text-[clamp(2.2rem,4.5vw,4.25rem)] font-light leading-[0.98] text-[#FAF4EE]">
            The Anatomy of <span className="italic">ORÉA.</span>
          </h2>
        </div>
        <span className="hidden text-[10px] uppercase tracking-[0.22em] text-[#FAF4EE]/50 sm:inline">
          5 Sculpted Components · Scroll to Disassemble
        </span>
      </div>

      {/* Main Split: Interactive Component List + Live 3D Exploded Canvas + Active Spec */}
      <div className="relative z-20 mx-auto my-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 items-center gap-6 lg:grid-cols-12">
        {/* Left: Selectable Component Index */}
        <div className="order-2 flex flex-row gap-2 overflow-x-auto pb-1 lg:order-1 lg:col-span-3 lg:flex-col lg:gap-1 lg:overflow-visible">
          {ANATOMY_SPECS.map((spec, idx) => {
            const isSelected = idx === selectedIdx;
            return (
              <button
                key={spec.id}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                onMouseEnter={() => setSelectedIdx(idx)}
                className={`group flex shrink-0 cursor-pointer items-center gap-3 border-b py-3 text-left transition-colors ${
                  isSelected
                    ? "border-[#B97150] text-[#FAF4EE]"
                    : "border-[#FAF4EE]/10 text-[#FAF4EE]/50 hover:text-[#FAF4EE]/85"
                }`}
              >
                <span className="font-mono text-[10px] tracking-[0.2em] text-[#B97150] tabular-nums">
                  {spec.num}
                </span>
                <span className="font-serif text-lg font-light lg:text-xl">
                  {spec.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Center: Live Razor-Sharp Zero-Blur 3D Exploded Bottle Canvas */}
        <div className="order-1 h-[44vh] w-full lg:order-2 lg:col-span-6 lg:h-[62vh]">
          <Canvas
            dpr={[1, 2]}
            frameloop={inView ? "always" : "never"}
            camera={{ position: [0, 0.2, 10.2], fov: 32 }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: "high-performance",
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.06,
            }}
          >
            <Suspense fallback={null}>
              <ambientLight intensity={0.45} color="#FAF4EE" />
              <directionalLight position={[-4, 5, 4]} intensity={1.7} color="#FFF8EE" />
              <directionalLight position={[4, 3, -3]} intensity={1.2} color="#E6A06C" />
              <pointLight position={[0, 0.4, -3]} intensity={3.2} distance={10} color="#D98929" />
              <Environment resolution={256} frames={1}>
                <group>
                  <Lightformer form="rect" intensity={3.4} color="#FFFFFF" position={[-5, 1, 2.5]} rotation={[0, Math.PI / 2.4, 0]} scale={[1.1, 10, 1]} />
                  <Lightformer form="rect" intensity={2.8} color="#FFE4C8" position={[5, 1, 2.5]} rotation={[0, -Math.PI / 2.4, 0]} scale={[1.1, 10, 1]} />
                  <Lightformer form="rect" intensity={2.2} color="#FFFDF9" position={[0, 6, 1]} rotation={[Math.PI / 2, 0, 0]} scale={[7, 5, 1]} />
                </group>
              </Environment>
              <AnatomyBottle3D rigRef={rigRef} focusRotY={activeSpec.focusRotY} />
            </Suspense>
          </Canvas>
        </div>

        {/* Right: Active Component Technical Annotation */}
        <div className="order-3 lg:col-span-3">
          <div className="border-l border-[#B97150] pl-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#B97150] tabular-nums">
              {activeSpec.num} / 05
            </p>
            <h3 className="mt-2 font-serif text-2xl font-light text-[#FAF4EE] md:text-3xl">
              {activeSpec.title}
            </h3>
            <p className="mt-3 text-xs leading-relaxed text-[#FAF4EE]/70 sm:text-sm">
              {activeSpec.detail}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="relative z-30 mx-auto flex w-full max-w-[1440px] items-center justify-between border-t border-[#FAF4EE]/12 pt-4 text-[10px] uppercase tracking-[0.2em] text-[#FAF4EE]/55">
        <span>Exact Rest-Transform Reassembly</span>
        <span className="font-mono text-[#FAF4EE] tabular-nums">03 / 10</span>
      </div>
    </section>
  );
}
