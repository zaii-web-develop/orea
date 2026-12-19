"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  useGLTF,
} from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { ParfumDefinition } from "@/data/products/parfumCollection";
import {
  FRAGRANCE_STAGES,
  StageBotanicalProp,
} from "@/data/products/fragranceStages";
import { EngravingSpec } from "@/lib/engraving/engravingConfig";
import { BottleEngravingMesh } from "./BottleEngravingMesh";

export type CameraPreset = "front" | "detail" | "engraving" | "reset";

function StageBotanicalItem({
  prop,
  hoverPointerRef,
  reducedMotion,
}: {
  prop: StageBotanicalProp;
  hoverPointerRef?: React.MutableRefObject<{ x: number; y: number; active: boolean }>;
  reducedMotion: boolean;
}) {
  const { scene } = useGLTF(prop.modelPath);
  const groupRef = useRef<THREE.Group>(null);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const revealRef = useRef(0);

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);
    const active = hoverPointerRef?.current.active ?? true;
    const targetReveal = active ? 1 : 0;
    revealRef.current = THREE.MathUtils.lerp(
      revealRef.current,
      targetReveal,
      reducedMotion ? 1 : 1 - Math.exp(-5.2 * dt)
    );
    const ease = 1 - Math.pow(1 - revealRef.current, 3);
    const t = state.clock.elapsedTime;
    const floatY = reducedMotion
      ? 0
      : Math.sin(t * prop.floatSpeed) * prop.floatAmp * ease;
    const parMult = prop.depth === "front" ? 0.12 : 0.06;
    const ptrX = hoverPointerRef?.current.x ?? 0;
    const ptrY = hoverPointerRef?.current.y ?? 0;

    g.position.set(
      THREE.MathUtils.lerp(prop.restPos[0], prop.hoverPos[0], ease) +
        ptrX * parMult * ease,
      THREE.MathUtils.lerp(prop.restPos[1], prop.hoverPos[1], ease) +
        floatY -
        ptrY * parMult * 0.6 * ease,
      THREE.MathUtils.lerp(prop.restPos[2], prop.hoverPos[2], ease)
    );
    g.scale.setScalar(prop.scale * (0.25 + 0.75 * ease));
    g.rotation.set(
      prop.rotation[0] + (reducedMotion ? 0 : Math.cos(t * 0.8) * 0.08 * ease),
      prop.rotation[1] + (reducedMotion ? 0 : Math.sin(t * 0.7) * 0.12 * ease),
      prop.rotation[2]
    );
  });

  return (
    <group ref={groupRef} position={prop.restPos} scale={0.01}>
      <primitive object={cloned} />
    </group>
  );
}

interface BottleMeshProps {
  def: ParfumDefinition;
  mode: "hover" | "detail";
  hoverPointerRef?: React.MutableRefObject<{ x: number; y: number; active: boolean }>;
  switchDir?: -1 | 0 | 1;
  reducedMotion?: boolean;
  engraving?: EngravingSpec;
  engravingRevealTick?: number;
}

function CalibratedParfumModel({
  def,
  mode,
  hoverPointerRef,
  switchDir = 0,
  reducedMotion = false,
  engraving,
  engravingRevealTick = 0,
}: BottleMeshProps) {
  const { scene } = useGLTF(def.shopModelPath);
  const groupRef = useRef<THREE.Group>(null);
  const enterProgressRef = useRef(switchDir === 0 ? 1 : 0);

  // Clone GLTF safely & apply authentic calibrated luxury materials (React 19 strict-mode safe)
  const { clonedScene, normScale, mats } = useMemo(() => {
    const clone = scene.clone(true);
    const pal = def.palette;

    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(pal.glassTint),
      roughness: 0.028,
      metalness: 0.0,
      transmission: 0.94,
      thickness: 0.14,
      ior: 1.51,
      reflectivity: 0.88,
      clearcoat: 0.94,
      clearcoatRoughness: 0.02,
      attenuationColor: new THREE.Color(pal.glassTint),
      attenuationDistance: 2.8,
      envMapIntensity: 1.24,
      transparent: true,
      opacity: 1.0,
      depthWrite: false,
    });

    const elixirMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(pal.liquidColor),
      attenuationColor: new THREE.Color(pal.liquidAttenuation),
      attenuationDistance: 0.52,
      emissive: new THREE.Color(pal.liquidEmissive),
      emissiveIntensity: 0.12,
      roughness: 0.025,
      metalness: 0.0,
      transmission: 0.44,
      thickness: 0.44,
      ior: 1.36,
      clearcoat: 0.72,
      clearcoatRoughness: 0.025,
      envMapIntensity: 1.18,
    });

    const capMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(pal.capColor),
      metalness: pal.capMetalness,
      roughness: pal.capRoughness,
      envMapIntensity: 1.3,
    });

    const mirrorMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(pal.mirrorColor),
      metalness: 0.96,
      roughness: 0.12,
      envMapIntensity: 1.38,
    });

    const inkMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(pal.inkColor),
      metalness: pal.inkColor === "#e6c580" ? 0.6 : 0.05,
      roughness: 0.28,
      envMapIntensity: 0.7,
    });

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const k = mesh.name.toLowerCase();
        if (k.includes("crystal") || k.includes("body") || k.includes("glass")) {
          mesh.material = crystalMat;
          mesh.renderOrder = 3;
        } else if (
          (k.includes("parfum") && !k.includes("eau")) ||
          k.includes("liquid") ||
          k.includes("meniscus")
        ) {
          mesh.material = elixirMat;
          mesh.renderOrder = 1;
        } else if (
          k.includes("crown") ||
          k.includes("silk") ||
          k.includes("onyx") ||
          k.includes("disc") ||
          k.includes("core") ||
          k.includes("cap")
        ) {
          mesh.material = capMat;
          mesh.renderOrder = 2;
        } else if (
          k.includes("ferrule") ||
          k.includes("atomizer") ||
          k.includes("collar") ||
          k.includes("nozzle") ||
          k.includes("lip") ||
          k.includes("rim") ||
          k.includes("inlay") ||
          k.includes("bevel")
        ) {
          mesh.material = mirrorMat;
          mesh.renderOrder = 2;
        } else {
          mesh.material = inkMat;
          mesh.renderOrder = 5;
        }
      }
    });

    clone.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(clone);
    const dim = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(dim);
    box.getCenter(center);
    clone.position.set(-center.x, -center.y, -center.z);

    const targetH = mode === "detail" ? 1.56 : 1.48;
    const s = targetH / Math.max(0.1, dim.y);

    return {
      clonedScene: clone,
      normScale: s,
      mats: [crystalMat, elixirMat, capMat, mirrorMat, inkMat],
    };
  }, [scene, def, mode]);

  useEffect(() => {
    enterProgressRef.current = switchDir === 0 ? 1 : 0;
  }, [def.id, switchDir]);

  useEffect(() => {
    return () => {
      mats.forEach((m) => m.dispose());
    };
  }, [mats]);

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);

    if (mode === "hover" && hoverPointerRef) {
      const ptr = hoverPointerRef.current;
      // Cursor left -> rotate left, cursor right -> rotate right (±38° yaw, ±5° pitch, 1.065x scale)
      const targetYaw = ptr.active ? THREE.MathUtils.degToRad(ptr.x * 38) : THREE.MathUtils.degToRad(4);
      const targetPitch = ptr.active ? THREE.MathUtils.degToRad(ptr.y * 5) : 0;
      const targetScale = ptr.active ? normScale * 1.065 : normScale;
      const targetY = ptr.active ? 0.075 : 0;

      const lerpFactor = reducedMotion ? 0.25 : 1 - Math.exp(-8.5 * dt);
      g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetYaw, lerpFactor);
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetPitch, lerpFactor);
      g.position.y = THREE.MathUtils.lerp(g.position.y, targetY, lerpFactor);
      const curS = THREE.MathUtils.lerp(g.scale.x, targetScale, lerpFactor);
      g.scale.setScalar(curS);
    } else {
      // Detail mode: gentle entrance glide when switching Prev/Next + subtle breathing float
      if (enterProgressRef.current < 1) {
        enterProgressRef.current = Math.min(
          1,
          enterProgressRef.current + dt * (reducedMotion ? 8 : 2.2)
        );
      }
      const ease = 1 - Math.pow(1 - enterProgressRef.current, 3);
      const offsetX = switchDir * (1 - ease) * 0.9;
      const floatY = reducedMotion
        ? 0
        : Math.sin(state.clock.elapsedTime * 1.05) * 0.018;

      g.position.set(offsetX, floatY, 0);
      g.rotation.y = THREE.MathUtils.lerp(
        g.rotation.y,
        THREE.MathUtils.degToRad(10) + switchDir * (1 - ease) * 0.45,
        0.12
      );
      g.scale.setScalar(normScale * (0.94 + ease * 0.06));
    }
  });

  return (
    <group ref={groupRef} scale={normScale}>
      <primitive object={clonedScene} />
      {mode === "detail" && engraving && engraving.text.trim().length > 0 && (
        <BottleEngravingMesh
          fragranceId={def.id}
          engraving={engraving}
          revealTick={engravingRevealTick}
          reducedMotion={reducedMotion}
        />
      )}
    </group>
  );
}

interface DetailCameraRigProps {
  preset: CameraPreset;
  presetTick: number;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}

function DetailCameraRig({
  preset,
  presetTick,
  controlsRef,
}: DetailCameraRigProps) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(0.24, 0.08, 3.35));
  const targetLook = useRef(new THREE.Vector3(0, 0.0, 0));
  const animatingRef = useRef(false);

  useEffect(() => {
    if (preset === "detail") {
      targetPos.current.set(0.32, 0.46, 2.25);
      targetLook.current.set(0, 0.42, 0);
    } else if (preset === "engraving") {
      targetPos.current.set(0.08, -0.18, 2.55);
      targetLook.current.set(0, -0.22, 0);
    } else {
      targetPos.current.set(0.24, 0.08, 3.35);
      targetLook.current.set(0, 0.0, 0);
    }
    animatingRef.current = true;
  }, [preset, presetTick]);

  useFrame((_, delta) => {
    if (!animatingRef.current) return;
    const dt = Math.min(delta, 0.05);
    const alpha = 1 - Math.exp(-6.5 * dt);
    camera.position.lerp(targetPos.current, alpha);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(targetLook.current, alpha);
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(targetPos.current) < 0.015) {
      animatingRef.current = false;
    }
  });

  return null;
}

export interface ShopBottleViewerProps {
  def: ParfumDefinition;
  mode: "hover" | "detail";
  hoverPointerRef?: React.MutableRefObject<{ x: number; y: number; active: boolean }>;
  cameraPreset?: CameraPreset;
  presetTick?: number;
  switchDir?: -1 | 0 | 1;
  reducedMotion?: boolean;
  engraving?: EngravingSpec;
  engravingRevealTick?: number;
  className?: string;
}

export function ShopBottleViewer({
  def,
  mode,
  hoverPointerRef,
  cameraPreset = "front",
  presetTick = 0,
  switchDir = 0,
  reducedMotion = false,
  engraving,
  engravingRevealTick = 0,
  className = "",
}: ShopBottleViewerProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  return (
    <div className={`relative h-full w-full ${className}`}>
      <Canvas
        dpr={[1, 1.75]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.98,
        }}
        camera={{
          position: mode === "detail" ? [0.24, 0.08, 3.35] : [0.18, 0.06, 3.28],
          fov: 30,
          near: 0.1,
          far: 40,
        }}
        style={{ background: "transparent" }}
      >
        <ambientLight intensity={def.isDarkDetail && mode === "detail" ? 0.42 : 0.65} color="#FFFBF4" />
        <directionalLight
          position={[-3.2, 3.8, 3.4]}
          intensity={1.55}
          color="#FFF7EB"
        />
        <directionalLight
          position={[3.4, 2.2, 2.6]}
          intensity={0.75}
          color="#F5F7FF"
        />
        <directionalLight
          position={[0.4, 1.8, -3.5]}
          intensity={1.15}
          color="#FFE8C8"
        />

        {/* Soft vertical studio softbox strips for crisp luxury glass & cap speculars */}
        <Environment resolution={256} frames={1} environmentIntensity={0.82}>
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#FFF9F0"
            position={[-4, 1.2, 2]}
            rotation={[0, Math.PI / 2.6, 0]}
            scale={[2.2, 7, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.4}
            color="#F4F6FA"
            position={[4.2, 0.8, 1.8]}
            rotation={[0, -Math.PI / 2.6, 0]}
            scale={[2.0, 6.5, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            color="#FFE8C2"
            position={[0, 1.4, -4.5]}
            scale={[4, 5, 1]}
          />
          <Lightformer
            form="ring"
            intensity={1.1}
            color="#FFFDF8"
            position={[0, 5.5, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={5}
          />
        </Environment>

        <Suspense fallback={null}>
          <CalibratedParfumModel
            def={def}
            mode={mode}
            hoverPointerRef={hoverPointerRef}
            switchDir={switchDir}
            reducedMotion={reducedMotion}
            engraving={engraving}
            engravingRevealTick={engravingRevealTick}
          />
          {mode === "hover" &&
            FRAGRANCE_STAGES[def.id]?.botanicals.map((prop, idx) => (
              <StageBotanicalItem
                key={`${def.id}-bot-${idx}`}
                prop={prop}
                hoverPointerRef={hoverPointerRef}
                reducedMotion={reducedMotion}
              />
            ))}
          <ContactShadows
            frames={1}
            position={[0, mode === "detail" ? -0.82 : -0.78, 0]}
            opacity={def.isDarkDetail && mode === "detail" ? 0.45 : 0.22}
            scale={3.6}
            blur={2.4}
            far={2.2}
            color={def.isDarkDetail && mode === "detail" ? "#090605" : "#2A221B"}
          />
        </Suspense>

        {mode === "detail" && (
          <>
            <OrbitControls
              ref={controlsRef}
              enablePan={false}
              enableZoom={true}
              minDistance={2.15}
              maxDistance={4.7}
              minPolarAngle={Math.PI * 0.22}
              maxPolarAngle={Math.PI * 0.66}
              enableDamping={true}
              dampingFactor={0.075}
              rotateSpeed={0.78}
            />
            <DetailCameraRig
              preset={cameraPreset}
              presetTick={presetTick}
              controlsRef={controlsRef}
            />
          </>
        )}
      </Canvas>
    </div>
  );
}
