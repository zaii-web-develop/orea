"use client";

import React, { Suspense, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, Environment, Lightformer, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { DEFAULT_FLAVOUR } from "@/data/flavours";
import { applyOreaBottleMaterials } from "@/components/three/oreaMaterials";
import { useInView } from "@/hooks/useInView";

const MODEL_PATH = "/models/orea-citrus-nectar.glb";
const INSPECT_SCALE = 17.0;

interface CameraPreset {
  id: string;
  label: string;
  camPos: [number, number, number];
  target: [number, number, number];
  rotY: number;
}

const CAMERA_PRESETS: CameraPreset[] = [
  { id: "front", label: "Front View", camPos: [0, 0.1, 8.6], target: [0, -0.08, 0], rotY: 0 },
  { id: "side", label: "Side View", camPos: [0, 0.1, 8.6], target: [0, -0.08, 0], rotY: Math.PI * 0.42 },
  { id: "cap", label: "Cap Detail", camPos: [0, 1.35, 4.9], target: [0, 1.15, 0], rotY: -0.25 },
  { id: "label", label: "Label Detail", camPos: [0, -0.25, 4.8], target: [0, -0.35, 0], rotY: 0.08 },
  { id: "base", label: "Glass Base", camPos: [0, -1.35, 5.2], target: [0, -1.25, 0], rotY: 0.35 },
];

function InspectorBottleScene({
  preset,
  zoomOffset,
  dragRotYRef,
}: {
  preset: CameraPreset;
  zoomOffset: number;
  dragRotYRef: React.MutableRefObject<number>;
}) {
  const { scene } = useGLTF(MODEL_PATH);
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group | null>(null);
  const smoothTarget = useMemo(() => new THREE.Vector3(0, -0.08, 0), []);
  const desiredPos = useMemo(() => new THREE.Vector3(), []);
  const desiredTarget = useMemo(() => new THREE.Vector3(), []);

  const clonedScene = useMemo(() => {
    const clone = scene.clone(true);
    applyOreaBottleMaterials(clone, DEFAULT_FLAVOUR);
    return clone;
  }, [scene]);

  useFrame((_, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const damp = 1 - Math.exp(-6.5 * Math.min(delta, 0.05));

    desiredPos.set(
      preset.camPos[0],
      preset.camPos[1],
      Math.max(3.6, Math.min(11.0, preset.camPos[2] + zoomOffset))
    );
    desiredTarget.set(preset.target[0], preset.target[1], preset.target[2]);

    camera.position.lerp(desiredPos, damp);
    smoothTarget.lerp(desiredTarget, damp);
    camera.lookAt(smoothTarget);

    const targetY = preset.rotY + dragRotYRef.current;
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetY, damp);
  });

  return (
    <>
      <ambientLight intensity={0.8} color="#FAF4EE" />
      <directionalLight position={[4.5, 6, 5]} intensity={1.6} color="#FFFDF9" />
      <directionalLight position={[-4.5, 2.5, -3]} intensity={0.9} color="#F5E8DC" />
      <pointLight position={[1.8, 0.4, -2.5]} intensity={2.6} distance={9} color="#D98929" />

      <Environment resolution={512} frames={1}>
        <group>
          <Lightformer form="rect" intensity={2.5} color="#FFFDF9" position={[0, 6, 1.2]} rotation={[Math.PI / 2, 0, 0]} scale={[8, 6, 1]} />
          <Lightformer form="rect" intensity={3.6} color="#FFFFFF" position={[-5, 1, 2.6]} rotation={[0, Math.PI / 2.5, 0]} scale={[1.2, 10, 1]} />
          <Lightformer form="rect" intensity={3.0} color="#FFF3E6" position={[5, 1, 2.4]} rotation={[0, -Math.PI / 2.5, 0]} scale={[1.2, 10, 1]} />
          <Lightformer form="rect" intensity={2.2} color="#FFDCC0" position={[0, 0.4, -5.2]} rotation={[0, 0, 0]} scale={[5.5, 6.5, 1]} />
        </group>
      </Environment>

      <group ref={groupRef} position={[0, -0.1, 0]} scale={INSPECT_SCALE}>
        <primitive object={clonedScene} />
      </group>

      <ContactShadows
        position={[0, -1.78, 0]}
        opacity={0.26}
        scale={5}
        blur={2.4}
        far={3.5}
        resolution={256}
        frames={1}
        color="#201915"
      />
    </>
  );
}

export function ProductInspectorSection() {
  const { ref: sectionRef, inView } = useInView("250px");
  const [presetId, setPresetId] = useState("front");
  const [zoomOffset, setZoomOffset] = useState(0);

  const draggingRef = useRef(false);
  const lastXRef = useRef(0);
  const dragRotYRef = useRef(0);

  const activePreset =
    CAMERA_PRESETS.find((p) => p.id === presetId) ?? CAMERA_PRESETS[0];

  const handleReset = () => {
    setPresetId("front");
    setZoomOffset(0);
    dragRotYRef.current = 0;
  };

  return (
    <section
      id="sec-inspector"
      ref={sectionRef}
      className="relative z-30 w-full border-t border-[#201915]/10 bg-[#FAF4EE] px-[5vw] py-24 text-[#201915] antialiased md:py-28"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Header */}
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.26em] text-[#741D29] tabular-nums">
              08 / 10 · Realtime 3D Studio
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.6rem,5.5vw,5rem)] font-light leading-[0.96] text-[#201915]">
              Inspect Every <span className="italic">Facet.</span>
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setZoomOffset((z) => Math.max(-1.8, z - 0.8))}
              aria-label="Zoom in"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#201915]/20 text-[#201915] transition-colors hover:border-[#201915]"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoomOffset((z) => Math.min(2.2, z + 0.8))}
              aria-label="Zoom out"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#201915]/20 text-[#201915] transition-colors hover:border-[#201915]"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#201915]/20 px-4 text-[10px] font-medium uppercase tracking-[0.18em] text-[#201915] transition-colors hover:border-[#201915] hover:bg-[#201915] hover:text-[#FAF4EE]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset View</span>
            </button>
          </div>
        </div>

        {/* Interactive Drag-to-Rotate 3D Stage */}
        <div
          onPointerDown={(e) => {
            draggingRef.current = true;
            lastXRef.current = e.clientX;
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current) return;
            const dx = e.clientX - lastXRef.current;
            lastXRef.current = e.clientX;
            dragRotYRef.current += dx * 0.01;
          }}
          onPointerUp={() => {
            draggingRef.current = false;
          }}
          onPointerLeave={() => {
            draggingRef.current = false;
          }}
          className="relative mt-10 h-[58vh] min-h-[420px] w-full cursor-grab select-none overflow-hidden rounded-[24px] border border-[#201915]/10 bg-[#FFFDF8] active:cursor-grabbing"
        >
          {/* Subtle Oversized Background Wordmark */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <span className="font-serif text-[clamp(5rem,18vw,16rem)] font-light tracking-[0.06em] text-[#201915]/[0.05]">
              ORÉA
            </span>
          </div>

          <Canvas
            dpr={[1, 2]}
            frameloop={inView ? "always" : "never"}
            camera={{ position: [0, 0.1, 8.6], fov: 32 }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: "high-performance",
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.06,
            }}
          >
            <Suspense fallback={null}>
              <InspectorBottleScene
                preset={activePreset}
                zoomOffset={zoomOffset}
                dragRotYRef={dragRotYRef}
              />
            </Suspense>
          </Canvas>

          <div className="pointer-events-none absolute inset-x-0 bottom-5 text-center">
            <span className="rounded-full border border-[#201915]/12 bg-[#FAF4EE]/85 px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#201915]/75">
              Drag to explore ↔
            </span>
          </div>
        </div>

        {/* Accessible Inspection Preset Buttons */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          {CAMERA_PRESETS.map((p) => {
            const active = p.id === presetId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPresetId(p.id);
                  setZoomOffset(0);
                  dragRotYRef.current = 0;
                }}
                className={`min-h-[44px] cursor-pointer rounded-full border px-5 py-2 text-[10px] font-medium uppercase tracking-[0.18em] transition-colors ${
                  active
                    ? "border-[#201915] bg-[#201915] text-[#FAF4EE]"
                    : "border-[#201915]/20 bg-transparent text-[#201915]/75 hover:border-[#201915] hover:text-[#201915]"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
