"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF, Environment, Lightformer, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { OREA_FLAVOURS, type OreaFlavour } from "@/data/flavours";
import { useCart } from "@/context/CartContext";
import { useFlavour } from "@/context/FlavourContext";
import { useInView } from "@/hooks/useInView";
import {
  applyOreaBottleMaterials,
  type AppliedBottleHandles,
} from "@/components/three/oreaMaterials";
import { LiquidSloshPhysics } from "@/components/three/sloshLiquidShader";

// Preload all 6 museum-grade (?v=4) centered ORÉA GLB models
OREA_FLAVOURS.forEach((f) => useGLTF.preload(f.modelPath));

const BASE_BOTTLE_SCALE = 17.6; // Full cap-to-base luxury framing for 18.5cm flacon

interface CarouselMotionState {
  currentOffset: number;
  targetOffset: number;
  velocitySpin: number;
  isDragging: boolean;
  isPaused: boolean;
}

function BottleSlot({
  flavour,
  index,
  total,
  motionRef,
  onSelectBottle,
}: {
  flavour: OreaFlavour;
  index: number;
  total: number;
  motionRef: React.MutableRefObject<CarouselMotionState>;
  onSelectBottle: (index: number, rel: number, flavour: OreaFlavour) => void;
}) {
  const { scene } = useGLTF(flavour.modelPath);
  const groupRef = useRef<THREE.Group | null>(null);
  const handlesRef = useRef<AppliedBottleHandles | null>(null);
  const lastRelRef = useRef<number>(0);

  const hoverStateRef = useRef({ rotY: 0, rotX: 0, scaleBoost: 0 });
  const sloshPhysics = useMemo(() => new LiquidSloshPhysics(), []);
  const worldPosVec = useMemo(() => new THREE.Vector3(), []);
  const ndcVec = useMemo(() => new THREE.Vector3(), []);

  // Clone loaded GLTF and apply photorealistic glass, sloshing liquid shader,
  // matte-satin foil neck seal, brushed metal cap, and 2048x768 hot-stamped foil label
  const bottleScene = useMemo(() => {
    const clone = scene.clone(true);
    handlesRef.current = applyOreaBottleMaterials(clone, flavour);
    return clone;
  }, [scene, flavour]);

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g) return;

    const offset = motionRef.current.currentOffset;

    // Seamless infinite wrap so rel stays in [-3, +3]
    let rel = (((index - offset) % total) + total) % total;
    if (rel > total / 2) rel -= total;
    lastRelRef.current = rel;

    // Exact Agrumela 3D Arc + Depth + Scale + Tilt
    const x = rel * 2.85;
    const y = -(rel * rel) * 0.42 + 0.35;
    const z = -Math.abs(rel) * 1.1;
    const baseScaleFactor = THREE.MathUtils.clamp(
      1.22 - Math.abs(rel) * 0.28,
      0.58,
      1.22
    );
    const rotZ = -rel * 0.24;

    g.position.set(x, y, z);

    // Project bottle world position to NDC (-1..+1) for cursor-proximity 3D rotation
    g.getWorldPosition(worldPosVec);
    ndcVec.copy(worldPosVec).project(state.camera);
    const dx = state.pointer.x - ndcVec.x;
    const dy = state.pointer.y - ndcVec.y;
    const dist = Math.hypot(dx, dy);

    let targetHoverRotY = 0;
    let targetHoverRotX = 0;
    let targetScaleBoost = 0;

    if (dist < 0.55 && !motionRef.current.isDragging) {
      targetHoverRotY = THREE.MathUtils.clamp(dx * 2.4, -0.95, 0.95);
      targetHoverRotX = THREE.MathUtils.clamp(-dy * 0.35, -0.18, 0.18);
      targetScaleBoost = 0.06;
    }

    const hs = hoverStateRef.current;
    hs.rotY = THREE.MathUtils.lerp(hs.rotY, targetHoverRotY, 0.1);
    hs.rotX = THREE.MathUtils.lerp(hs.rotX, targetHoverRotX, 0.1);
    hs.scaleBoost = THREE.MathUtils.lerp(hs.scaleBoost, targetScaleBoost, 0.1);

    const idleSway = Math.sin(state.clock.elapsedTime * 0.8 + index) * 0.12;
    const rotY = rel * 0.65 + motionRef.current.velocitySpin + idleSway + hs.rotY;
    const finalScale = BASE_BOTTLE_SCALE * (baseScaleFactor + hs.scaleBoost);

    g.scale.setScalar(finalScale);
    g.rotation.set(0.05 + hs.rotX, rotY, rotZ);
    g.visible = Math.abs(rel) < 2.85;

    // Drive real-time spring-oscillator sloshing liquid physics inside every bottle!
    sloshPhysics.update(
      worldPosVec,
      rotZ,
      rotY,
      delta,
      state.clock.elapsedTime,
      finalScale,
      handlesRef.current?.liquidMat ?? null
    );
  });

  return (
    <group
      ref={groupRef}
      onClick={(e) => {
        e.stopPropagation();
        onSelectBottle(index, lastRelRef.current, flavour);
      }}
      onPointerOver={() => {
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "";
      }}
    >
      <primitive object={bottleScene} />
    </group>
  );
}

function AgrumelaCarouselScene({
  motionRef,
  onActiveChange,
  onSelectBottle,
}: {
  motionRef: React.MutableRefObject<CarouselMotionState>;
  onActiveChange: (index: number) => void;
  onSelectBottle: (index: number, rel: number, flavour: OreaFlavour) => void;
}) {
  const N = OREA_FLAVOURS.length;
  const lastActiveRef = useRef<number>(0);

  useFrame((_, delta) => {
    const m = motionRef.current;

    // Settle gracefully onto nearest item on release (no continuous auto-rotation)
    if (!m.isDragging) {
      const snapped = Math.round(m.targetOffset);
      m.targetOffset = THREE.MathUtils.lerp(m.targetOffset, snapped, 0.08);
    }

    const prevOffset = m.currentOffset;
    const lerpAlpha = 1 - Math.pow(1 - 0.08, Math.min(delta, 0.05) * 60);
    m.currentOffset = THREE.MathUtils.lerp(
      m.currentOffset,
      m.targetOffset,
      lerpAlpha
    );

    const slideDelta = m.currentOffset - prevOffset;
    m.velocitySpin = THREE.MathUtils.lerp(
      m.velocitySpin,
      slideDelta * 14.0,
      0.12
    );

    const nearest = ((Math.round(m.currentOffset) % N) + N) % N;
    if (nearest !== lastActiveRef.current) {
      lastActiveRef.current = nearest;
      onActiveChange(nearest);
    }
  });

  return (
    <>
      <ambientLight intensity={0.85} color="#FAF3EC" />
      <directionalLight position={[4, 6, 7]} intensity={1.7} color="#FFFBF5" />
      <directionalLight position={[-5, 3, 4]} intensity={0.95} color="#F6ECE2" />

      {/* 512 Studio Softbox HDRI with tall vertical Lightformer strips */}
      <Environment resolution={512} frames={1}>
        <group>
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#FFFFFF"
            position={[0, 6.5, 2]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[10, 6, 1]}
          />
          <Lightformer
            form="rect"
            intensity={3.6}
            color="#FFFFFF"
            position={[-6, 1.5, 3]}
            rotation={[0, Math.PI / 2.5, 0]}
            scale={[1.6, 10, 1]}
          />
          <Lightformer
            form="rect"
            intensity={3.0}
            color="#FFF2E6"
            position={[6, 1.5, 3]}
            rotation={[0, -Math.PI / 2.5, 0]}
            scale={[1.6, 10, 1]}
          />
          <Lightformer
            form="rect"
            intensity={2.1}
            color="#FFE0C8"
            position={[0, 0.5, -6]}
            rotation={[0, 0, 0]}
            scale={[8, 6.5, 1]}
          />
        </group>
      </Environment>

      <ContactShadows
        position={[0, -2.25, 0]}
        opacity={0.22}
        scale={14}
        blur={2.4}
        far={4.5}
        resolution={256}
        frames={1}
        color="#1F1512"
      />

      {OREA_FLAVOURS.map((flavour, i) => (
        <BottleSlot
          key={flavour.id}
          flavour={flavour}
          index={i}
          total={N}
          motionRef={motionRef}
          onSelectBottle={onSelectBottle}
        />
      ))}
    </>
  );
}

export function AgrumelaArcSection() {
  const { ref: sectionRef, inView } = useInView("250px");
  const { addItem } = useCart();
  const { setActiveFlavourById } = useFlavour();

  const [activeIndex, setActiveIndex] = useState(0);
  const dragStartXRef = useRef(0);
  const dragStartOffsetRef = useRef(0);
  const didDragRef = useRef(false);

  const motionRef = useRef<CarouselMotionState>({
    currentOffset: 0,
    targetOffset: 0,
    velocitySpin: 0,
    isDragging: false,
    isPaused: false,
  });

  useEffect(() => {
    return () => {
      document.body.style.cursor = "";
    };
  }, []);

  const stepCarousel = (delta: number) => {
    motionRef.current.targetOffset =
      Math.round(motionRef.current.targetOffset) + delta;
  };

  const handleSelectBottle = (
    _index: number,
    rel: number,
    flavour: OreaFlavour
  ) => {
    if (didDragRef.current) return;
    if (Math.abs(rel) > 0.35) {
      motionRef.current.targetOffset = motionRef.current.currentOffset + rel;
      setActiveFlavourById(flavour.id);
    } else {
      setActiveFlavourById(flavour.id);
      addItem({
        id: flavour.id,
        name: flavour.name,
        price: flavour.price,
        subtitle: `${flavour.batchNumber} · ${flavour.volume}`,
      });
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    motionRef.current.isDragging = true;
    didDragRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartOffsetRef.current = motionRef.current.targetOffset;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!motionRef.current.isDragging) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 6) didDragRef.current = true;
    motionRef.current.targetOffset = dragStartOffsetRef.current - dx * 0.0042;
  };

  const handlePointerUp = () => {
    motionRef.current.isDragging = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLElement>) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 2) {
      motionRef.current.targetOffset += e.deltaX * 0.0028;
    }
  };

  const activeFlavour = OREA_FLAVOURS[activeIndex] ?? OREA_FLAVOURS[0];

  return (
    <section
      id="sec-arc"
      ref={sectionRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={() => {
        motionRef.current.isDragging = false;
        motionRef.current.isPaused = false;
      }}
      onWheel={handleWheel}
      className="relative h-screen min-h-[760px] w-full select-none overflow-hidden border-t border-[#E2D6CA] bg-[#FAF3EC] cursor-grab active:cursor-grabbing"
    >
      {/* LAYER 1 (z-10): Giant Tilted Velvet Burgundy (#5E1A22) Organic Rounded-Diamond */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[18%] left-1/2 z-10 h-[68%] w-[66vw] max-w-[880px] min-w-[340px] -translate-x-1/2"
      >
        <svg
          viewBox="0 0 880 560"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full overflow-visible"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <rect
              id="agrumelaDiamond"
              x="60"
              y="40"
              width="760"
              height="520"
              rx="75"
              ry="75"
            />
            <clipPath id="agrumelaDiamondClip">
              <use href="#agrumelaDiamond" />
            </clipPath>
            <path
              id="agrumelaDiamondTextPath"
              d="M 105,530 L 105,148 Q 105,88 165,88 L 715,88 Q 775,88 775,148 L 775,530"
            />
          </defs>

          <g transform="rotate(-12 440 300)">
            <use href="#agrumelaDiamond" fill="#5E1A22" />
            <g clipPath="url(#agrumelaDiamondClip)">
              <text
                fill="#C85A57"
                fillOpacity="0.6"
                fontSize="42"
                letterSpacing="11"
                fontWeight="400"
                fontFamily="var(--font-cormorant), Georgia, serif"
              >
                <textPath href="#agrumelaDiamondTextPath" startOffset="4%">
                  ORÉA  ◆  CITRUS NECTAR  ◆  TASTE CONSIDERED  ◆  ORÉA  ◆  CITRUS NECTAR
                </textPath>
              </text>
            </g>
          </g>
        </svg>
      </div>

      {/* LAYER 2 (z-20): Transparent 3D Three.js Rotating & Sliding Arc Canvas */}
      <div className="absolute inset-0 z-20">
        <Canvas
          dpr={[1, 1.5]}
          frameloop={inView ? "always" : "never"}
          camera={{ position: [0, 0, 10.4], fov: 36 }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.06,
          }}
        >
          <Suspense fallback={null}>
            <AgrumelaCarouselScene
              motionRef={motionRef}
              onActiveChange={setActiveIndex}
              onSelectBottle={handleSelectBottle}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* LAYER 3 (z-30): Minimal Floating UI */}
      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onMouseEnter={() => {
          motionRef.current.isPaused = true;
        }}
        onMouseLeave={() => {
          motionRef.current.isPaused = false;
        }}
        onClick={() => stepCarousel(-1)}
        aria-label="Previous elixir"
        className="absolute top-1/2 left-5 z-30 flex h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#1B1816]/20 bg-[#FAF3EC]/90 text-[#1B1816] backdrop-blur-sm transition-colors hover:border-[#1B1816] hover:bg-[#1B1816] hover:text-[#FAF3EC] md:left-8"
      >
        <ArrowLeft className="h-4 w-4" />
      </button>

      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onMouseEnter={() => {
          motionRef.current.isPaused = true;
        }}
        onMouseLeave={() => {
          motionRef.current.isPaused = false;
        }}
        onClick={() => stepCarousel(1)}
        aria-label="Next elixir"
        className="absolute top-1/2 right-5 z-30 flex h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#1B1816]/20 bg-[#FAF3EC]/90 text-[#1B1816] backdrop-blur-sm transition-colors hover:border-[#1B1816] hover:bg-[#1B1816] hover:text-[#FAF3EC] md:right-8"
      >
        <ArrowRight className="h-4 w-4" />
      </button>

      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onMouseEnter={() => {
          motionRef.current.isPaused = true;
        }}
        onMouseLeave={() => {
          motionRef.current.isPaused = false;
        }}
        onClick={() => {
          setActiveFlavourById(activeFlavour.id);
          addItem({
            id: activeFlavour.id,
            name: activeFlavour.name,
            price: activeFlavour.price,
            subtitle: `${activeFlavour.batchNumber} · ${activeFlavour.volume}`,
          });
        }}
        className="absolute bottom-[16%] left-1/2 z-30 inline-flex -translate-x-1/2 cursor-pointer items-center gap-2 rounded-full bg-white/95 px-4 py-1.5 text-xs font-medium text-[#1B1816] shadow-md transition-transform duration-300 hover:scale-105"
      >
        <span style={{ color: activeFlavour.accentHex }}>✦</span>
        <span>
          Discover {activeFlavour.name} — ${activeFlavour.price} →
        </span>
      </button>

      <div className="pointer-events-none absolute inset-x-0 bottom-5 z-30 text-center">
        <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#FAF3EC]/75">
          DRAG TO EXPLORE
        </p>
      </div>
    </section>
  );
}
