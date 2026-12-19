"use client";

import React, { useEffect, useRef, useState, Suspense } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  OrbitControls,
  ContactShadows,
} from "@react-three/drei";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { RotateCw, Plus, Minus } from "lucide-react";
import { OREA_COLLECTION } from "@/data/products/oreaCollection";
import { useExperience } from "@/context/ExperienceContext";
import { useCart } from "@/context/CartContext";
import { NextGenBottle } from "@/components/experience/NextGenBottle";

gsap.registerPlugin(ScrollTrigger);

type CameraPreset = "front" | "side" | "back" | "detail";

const PRESETS: Record<
  CameraPreset,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  front: { label: "Front", pos: [0, 0.25, 6.2], target: [0, 0, 0] },
  side: { label: "Profile", pos: [5.8, 0.35, 1.8], target: [0, 0, 0] },
  back: { label: "Reverse", pos: [0, 0.25, -6.2], target: [0, 0, 0] },
  detail: { label: "Cap Detail", pos: [1.8, 1.55, 3.2], target: [0, 0.85, 0] },
};

function CameraRig({ preset }: { preset: CameraPreset }) {
  const { camera } = useThree();
  const targetVec = useRef(new THREE.Vector3(...PRESETS.front.pos));

  useEffect(() => {
    targetVec.current.set(...PRESETS[preset].pos);
  }, [preset]);

  useFrame((_, delta) => {
    const k = 1 - Math.exp(-Math.min(delta, 0.05) * 4.5);
    camera.position.lerp(targetVec.current, k);
  });

  return null;
}

export function Section12ShopInspector() {
  const sectionRef = useRef<HTMLElement>(null);
  const { activeFlavor, setActiveFlavorId, setActiveChapter, stateRef } =
    useExperience();
  const { addItem } = useCart();

  const [preset, setPreset] = useState<CameraPreset>("front");
  const [qty, setQty] = useState(1);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 65%",
        end: "bottom 35%",
        onEnter: () => {
          setActiveChapter("shop");
          stateRef.current.activeChapter = "shop";
          stateRef.current.showPersistentBottle = false;
        },
        onEnterBack: () => {
          setActiveChapter("shop");
          stateRef.current.activeChapter = "shop";
          stateRef.current.showPersistentBottle = false;
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [setActiveChapter, stateRef]);

  const handleAdd = () => {
    for (let i = 0; i < qty; i++) {
      addItem({
        id: activeFlavor.id,
        name: `ORÉA ${activeFlavor.name}`,
        subtitle: `${activeFlavor.volume} · ${activeFlavor.cap.label}`,
        price: activeFlavor.price,
      });
    }
  };

  return (
    <section
      id="shop"
      ref={sectionRef}
      className="relative w-full bg-[#FFFDF9] px-6 py-28 text-[#211814] md:px-12"
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-12 lg:grid-cols-12">
        {/* Interactive 3D Product Viewer */}
        <div className="relative lg:col-span-7">
          <div className="relative h-[520px] w-full overflow-hidden border border-[#211814]/10 bg-[#F8F5EF] md:h-[620px]">
            <Canvas
              dpr={[1, 2]}
              gl={{
                antialias: true,
                alpha: true,
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1.06,
              }}
              camera={{ position: [0, 0.25, 6.2], fov: 30 }}
            >
              <ambientLight intensity={0.45} color="#fffaf2" />
              <directionalLight position={[-4, 6, 5]} intensity={1.7} />
              <directionalLight
                position={[4, 2, -4]}
                intensity={1.1}
                color={activeFlavor.accent}
              />
              <Environment resolution={256}>
                <Lightformer
                  form="rect"
                  intensity={3.0}
                  color="#fffaf2"
                  position={[-5, 1, 3]}
                  rotation={[0, Math.PI / 3, 0]}
                  scale={[1.8, 7, 1]}
                />
                <Lightformer
                  form="rect"
                  intensity={2.4}
                  color="#fff5e6"
                  position={[5, 1, 2]}
                  rotation={[0, -Math.PI / 2.6, 0]}
                  scale={[0.8, 7, 1]}
                />
                <Lightformer
                  form="rect"
                  intensity={2.2}
                  color={activeFlavor.accent}
                  position={[0, 1, -5]}
                  scale={[3, 6, 1]}
                />
              </Environment>
              <Suspense fallback={null}>
                <group position={[0, -1.35, 0]}>
                  <NextGenBottle flavor={activeFlavor} scale={1.04} />
                </group>
                <ContactShadows
                  position={[0, -1.38, 0]}
                  opacity={0.32}
                  scale={5.5}
                  blur={2.0}
                  far={3.5}
                />
              </Suspense>
              <CameraRig preset={preset} />
              <OrbitControls
                enablePan={false}
                enableZoom={false}
                minPolarAngle={Math.PI * 0.28}
                maxPolarAngle={Math.PI * 0.65}
              />
            </Canvas>

            {/* Camera Angle Presets */}
            <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {(Object.keys(PRESETS) as CameraPreset[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPreset(key)}
                    className={`rounded-full border px-3.5 py-1.5 text-[10px] uppercase tracking-[0.2em] transition-colors ${
                      preset === key
                        ? "border-[#211814] bg-[#211814] text-[#F8F5EF]"
                        : "border-[#211814]/20 bg-[#FFFDF9]/90 text-[#211814]/75 hover:border-[#211814]"
                    }`}
                  >
                    {PRESETS[key].label}
                  </button>
                ))}
              </div>
              <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#211814]/55">
                <RotateCw className="h-3 w-3" />
                <span>Drag to rotate 360°</span>
              </div>
            </div>
          </div>
        </div>

        {/* Product Discovery & Purchase Panel */}
        <div className="lg:col-span-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#211814]/50">
            11 / 12 · Product Discovery
          </p>
          <h2 className="font-editorial mt-3 text-5xl font-light leading-none md:text-6xl">
            ORÉA {activeFlavor.name}
          </h2>
          <p className="mt-2 text-xs uppercase tracking-[0.2em] text-[#211814]/55">
            {activeFlavor.subtitle}
          </p>
          <p className="mt-5 text-sm leading-relaxed text-[#211814]/75">
            {activeFlavor.tagline} {activeFlavor.tastingProfile.aroma}
          </p>

          {/* 5-Flavor Selector */}
          <div className="mt-7">
            <p className="text-[10px] uppercase tracking-[0.24em] text-[#211814]/50">
              Select Expression
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {OREA_COLLECTION.map((f) => {
                const active = f.id === activeFlavor.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setActiveFlavorId(f.id)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[11px] uppercase tracking-[0.18em] transition-colors ${
                      active
                        ? "border-[#211814] bg-[#211814] text-[#F8F5EF]"
                        : "border-[#211814]/15 bg-[#F8F5EF] text-[#211814]/75 hover:border-[#211814]/45"
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: f.accent }}
                    />
                    <span>{f.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Specs */}
          <div className="mt-7 grid grid-cols-2 gap-4 border-y border-[#211814]/12 py-5 text-xs">
            <div>
              <p className="uppercase tracking-[0.2em] text-[#211814]/45">
                Volume
              </p>
              <p className="mt-1 font-medium">{activeFlavor.volume}</p>
            </div>
            <div>
              <p className="uppercase tracking-[0.2em] text-[#211814]/45">
                Closure
              </p>
              <p className="mt-1 font-medium">{activeFlavor.cap.label}</p>
            </div>
          </div>

          {/* Quantity + Add to Bag */}
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <div className="inline-flex items-center gap-4 rounded-full border border-[#211814]/20 px-4 py-3">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-5 text-center text-xs font-medium">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(12, q + 1))}
                aria-label="Increase quantity"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="flex-1 rounded-full bg-[#211814] px-8 py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#F8F5EF] transition-opacity hover:opacity-90"
            >
              Add to Bag · €{(activeFlavor.price * qty).toFixed(2)}
            </button>
          </div>

          <p className="mt-4 text-[11px] text-[#211814]/50">
            {activeFlavor.conceptNote}
          </p>
        </div>
      </div>
    </section>
  );
}
