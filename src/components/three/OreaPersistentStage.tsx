"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF, Environment, Lightformer, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { useFlavour } from "@/context/FlavourContext";
import { DEFAULT_FLAVOUR, type OreaFlavour } from "@/data/flavours";
import {
  applyOreaBottleMaterials,
  createFlavourLabelTextureSet,
  type AppliedBottleHandles,
} from "./oreaMaterials";
import { LiquidSloshPhysics } from "./sloshLiquidShader";
import { ingredientsTimelineState } from "@/lib/ingredientsTimelineState";
import { heroAssemblyState } from "@/lib/heroAssemblyState";

const OREA_MODEL_PATH = "/models/orea-bottle-master.glb?v=4";

interface PoseTarget {
  x: number;
  y: number;
  scale: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  capLift: number;
  capTiltZ: number;
  capTiltX: number;
  floatAmp: number;
  mouseAmp: number;
  opacity: number;
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function lerpPose(a: PoseTarget, b: PoseTarget, t: number): PoseTarget {
  return {
    x: THREE.MathUtils.lerp(a.x, b.x, t),
    y: THREE.MathUtils.lerp(a.y, b.y, t),
    scale: THREE.MathUtils.lerp(a.scale, b.scale, t),
    rotX: THREE.MathUtils.lerp(a.rotX, b.rotX, t),
    rotY: THREE.MathUtils.lerp(a.rotY, b.rotY, t),
    rotZ: THREE.MathUtils.lerp(a.rotZ, b.rotZ, t),
    capLift: THREE.MathUtils.lerp(a.capLift, b.capLift, t),
    capTiltZ: THREE.MathUtils.lerp(a.capTiltZ, b.capTiltZ, t),
    capTiltX: THREE.MathUtils.lerp(a.capTiltX, b.capTiltX, t),
    floatAmp: THREE.MathUtils.lerp(a.floatAmp, b.floatAmp, t),
    mouseAmp: THREE.MathUtils.lerp(a.mouseAmp, b.mouseAmp, t),
    opacity: THREE.MathUtils.lerp(a.opacity, b.opacity, t),
  };
}

// Calibrated for full cap-to-base framing of the 18.5 cm museum-grade ORÉA bottle
const POSES: Record<string, PoseTarget> = {
  hero: {
    x: 0.0,
    y: -0.35,
    scale: 9.5,
    rotX: 0.02,
    rotY: 0.0,
    rotZ: 0.0,
    capLift: 0.0,
    capTiltZ: 0.0,
    capTiltX: 0.0,
    floatAmp: 0.0,
    mouseAmp: 0.0,
    opacity: 0.0, // Hidden atomically during Section 01 WebP pouring sequence
  },
  pourBegins: {
    x: 0.0,
    y: 0.02,
    scale: 14.4,
    rotX: 0.03,
    rotY: 0.31, // ~18° showcase rotation
    rotZ: 0.0,
    capLift: 0.0,
    capTiltZ: 0.0,
    capTiltX: 0.0,
    floatAmp: 0.3,
    mouseAmp: 0.2,
    opacity: 1.0,
  },
  anatomy: {
    x: 0.0,
    y: -0.45,
    scale: 7.5,
    rotX: 0.0,
    rotY: 0.0,
    rotZ: 0.0,
    capLift: 0.0,
    capTiltZ: 0.0,
    capTiltX: 0.0,
    floatAmp: 0.0,
    mouseAmp: 0.0,
    opacity: 0.0, // Section 03 owns its dedicated dark exploded-view canvas
  },
  botanical: {
    x: 0.0,
    y: 0.0,
    scale: 14.2,
    rotX: 0.03,
    rotY: -0.18,
    rotZ: -0.05,
    capLift: 0.0,
    capTiltZ: 0.0,
    capTiltX: 0.0,
    floatAmp: 0.35,
    mouseAmp: 0.22,
    opacity: 1.0,
  },
  ingredients: {
    x: 0.0,
    y: -0.22,
    scale: 11.8,
    rotX: 0.04,
    rotY: 0.0,
    rotZ: 0.0,
    capLift: 0.0,
    capTiltZ: 0.0,
    capTiltX: 0.0,
    floatAmp: 0.0,
    mouseAmp: 0.0,
    opacity: 1.0,
  },
  arc: {
    x: 0.0,
    y: -0.5,
    scale: 7.5,
    rotX: 0.0,
    rotY: 0.6,
    rotZ: 0.0,
    capLift: 0.0,
    capTiltZ: 0.0,
    capTiltX: 0.0,
    floatAmp: 0.0,
    mouseAmp: 0.0,
    opacity: 0.0,
  },
};

const SECTION_ORDER = [
  { id: "#sec-hero", pose: POSES.hero },
  { id: "#sec-pour-begins", pose: POSES.pourBegins },
  { id: "#sec-anatomy", pose: POSES.anatomy },
  { id: "#sec-botanical", pose: POSES.botanical },
  { id: "#sec-ingredients", pose: POSES.ingredients },
  { id: "#sec-arc", pose: POSES.arc },
];

function OreaBottleRig({
  poseRef,
  mouseRef,
  activeFlavour,
  containerRef,
}: {
  poseRef: React.MutableRefObject<PoseTarget>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  activeFlavour: OreaFlavour;
  containerRef: React.RefObject<HTMLDivElement | null>;
}) {
  const { scene } = useGLTF(OREA_MODEL_PATH);
  const rootGroupRef = useRef<THREE.Group | null>(null);
  const currentOpacityRef = useRef<number>(0.0);

  const sloshPhysics = useMemo(() => new LiquidSloshPhysics(), []);
  const worldPosVec = useMemo(() => new THREE.Vector3(), []);

  const { clonedScene, handles, capBaseY } = useMemo(() => {
    const clone = scene.clone(true);
    const applied = applyOreaBottleMaterials(clone, DEFAULT_FLAVOUR);
    const baseY = applied.capObj ? applied.capObj.position.y : 0.0465;
    return { clonedScene: clone, handles: applied, capBaseY: baseY };
  }, [scene]);

  // Smoothly update sloshing liquid colour, foil-embossed label maps, seal & cap on flavour switch
  useEffect(() => {
    const h = handles;
    if (!h) return;

    if (h.liquidMat) {
      const targetLiq = new THREE.Color(activeFlavour.liquidHex);
      gsap.to(h.liquidMat.uniforms.uLiquidColor.value, {
        r: targetLiq.r,
        g: targetLiq.g,
        b: targetLiq.b,
        duration: 0.65,
        ease: "power2.out",
      });
    }

    if (h.sealMat) {
      const targetSeal = new THREE.Color(activeFlavour.labelHex);
      gsap.to(h.sealMat.color, {
        r: targetSeal.r,
        g: targetSeal.g,
        b: targetSeal.b,
        duration: 0.65,
        ease: "power2.out",
      });
    }

    if (h.capMats.length > 0) {
      const targetCap = new THREE.Color(activeFlavour.capHex);
      h.capMats.forEach((m) => {
        gsap.to(m.color, {
          r: targetCap.r,
          g: targetCap.g,
          b: targetCap.b,
          duration: 0.65,
          ease: "power2.out",
        });
      });
    }

    if (h.labelMat) {
      const set = createFlavourLabelTextureSet(activeFlavour);
      if (set) {
        h.labelMat.map = set.map;
        h.labelMat.roughnessMap = set.roughnessMap;
        h.labelMat.metalnessMap = set.metalnessMap;
        h.labelMat.needsUpdate = true;
      }
    }
  }, [activeFlavour, handles]);

  useFrame((state, delta) => {
    const g = rootGroupRef.current;
    if (!g) return;

    const c = poseRef.current;
    const t = state.clock.getElapsedTime();
    const isIngredientsPinned = ingredientsTimelineState.isActive;
    const damp = 1 - Math.exp(-(isIngredientsPinned ? 12.0 : 7.0) * delta);

    const floatY = isIngredientsPinned ? 0 : Math.sin(t * 1.15) * 0.032 * c.floatAmp;
    const idleSpinY = isIngredientsPinned ? 0 : Math.sin(t * 0.42) * 0.075 * c.floatAmp;
    const mouseRotY = isIngredientsPinned ? 0 : mouseRef.current.x * 0.28 * c.mouseAmp;
    const mouseRotX = isIngredientsPinned ? 0 : mouseRef.current.y * 0.1 * c.mouseAmp;

    g.position.x = THREE.MathUtils.lerp(g.position.x, c.x, damp);
    g.position.y = THREE.MathUtils.lerp(g.position.y, c.y + floatY, damp);

    const nextScale = THREE.MathUtils.lerp(g.scale.x, Math.max(0.01, c.scale), damp);
    g.scale.setScalar(nextScale);

    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, c.rotX + mouseRotX, damp);
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, c.rotY + idleSpinY + mouseRotY, damp);
    g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, c.rotZ, damp);

    // Inject gentle liquid slosh impulse triggered by Section 05 cap unseal
    if (
      ingredientsTimelineState.pendingSloshX !== 0 ||
      ingredientsTimelineState.pendingSloshZ !== 0
    ) {
      sloshPhysics.addImpulse(
        ingredientsTimelineState.pendingSloshX,
        ingredientsTimelineState.pendingSloshZ
      );
      ingredientsTimelineState.pendingSloshX = 0;
      ingredientsTimelineState.pendingSloshZ = 0;
    }

    // Update real-time sloshing liquid physics
    g.getWorldPosition(worldPosVec);
    sloshPhysics.update(
      worldPosVec,
      g.rotation.z,
      g.rotation.y,
      delta,
      t,
      nextScale,
      handles.liquidMat ?? null
    );

    const cap = handles.capObj;
    if (cap) {
      cap.position.y = THREE.MathUtils.lerp(
        cap.position.y,
        capBaseY + c.capLift,
        damp
      );
      cap.rotation.z = THREE.MathUtils.lerp(cap.rotation.z, c.capTiltZ, damp);
      cap.rotation.x = THREE.MathUtils.lerp(cap.rotation.x, c.capTiltX, damp);
    }

    // Atomic handoff: while Section 01 Hero Assembly owns the stage, keep persistent bottle
    // strictly hidden (zero lerp tail, zero duplicate bottle, zero ghost shadows)
    if (heroAssemblyState.heroOwnsStage) {
      currentOpacityRef.current = 0;
      g.visible = false;
      if (containerRef.current) {
        containerRef.current.style.opacity = "0";
        containerRef.current.style.visibility = "hidden";
      }
      return;
    }

    // Zero ghost bottle: hide Three.js group & DOM container completely when faded below 0.015
    currentOpacityRef.current = THREE.MathUtils.lerp(
      currentOpacityRef.current,
      c.opacity,
      damp
    );
    const op = currentOpacityRef.current;
    g.visible = op >= 0.015;
    if (containerRef.current) {
      containerRef.current.style.opacity = op < 0.015 ? "0" : op.toFixed(3);
      containerRef.current.style.visibility = op < 0.015 ? "hidden" : "visible";
    }
  });

  return (
    <group ref={rootGroupRef} scale={POSES.hero.scale} visible={true}>
      <primitive object={clonedScene} />
    </group>
  );
}

export function OreaPersistentStage() {
  const { activeFlavour } = useFlavour();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const rimLightRef = useRef<THREE.PointLight | null>(null);
  const poseRef = useRef<PoseTarget>({ ...POSES.hero });

  useEffect(() => {
    if (!rimLightRef.current) return;
    const target = new THREE.Color(activeFlavour.liquidHex);
    gsap.to(rimLightRef.current.color, {
      r: target.r,
      g: target.g,
      b: target.b,
      duration: 0.75,
      ease: "power2.out",
    });
  }, [activeFlavour]);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMouseMove);
  }, []);

  useEffect(() => {
    const computePoseFromScroll = () => {
      // Atomic hide while Section 01 WebP pouring sequence owns the stage
      if (heroAssemblyState.heroOwnsStage) {
        poseRef.current = { ...POSES.hero };
        return;
      }

      const lockedScale = POSES.ingredients.scale;
      const dynamicIngredientsPose: PoseTarget = {
        ...POSES.ingredients,
        rotY: ingredientsTimelineState.rotY,
        capLift: ingredientsTimelineState.capLiftWorld / lockedScale,
        capTiltZ: ingredientsTimelineState.capTiltZ,
        capTiltX: ingredientsTimelineState.capTiltX,
      };

      // While Section 05 Opening Ritual is pinned, lock bottle dead-center with zero vertical drift
      if (ingredientsTimelineState.isActive) {
        poseRef.current = dynamicIngredientsPose;
        return;
      }

      const vh = window.innerHeight || 800;
      const viewCenter = vh * 0.5;

      const entries: { centerY: number; pose: PoseTarget }[] = [];
      for (const s of SECTION_ORDER) {
        const el = document.querySelector(s.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        entries.push({
          centerY: rect.top + rect.height * 0.5,
          pose: s.id === "#sec-ingredients" ? dynamicIngredientsPose : s.pose,
        });
      }

      if (entries.length === 0) return;
      if (viewCenter <= entries[0].centerY) {
        poseRef.current = { ...entries[0].pose };
        return;
      }
      const last = entries[entries.length - 1];
      if (viewCenter >= last.centerY) {
        poseRef.current = { ...last.pose };
        return;
      }

      for (let i = 0; i < entries.length - 1; i++) {
        const a = entries[i];
        const b = entries[i + 1];
        if (viewCenter >= a.centerY && viewCenter <= b.centerY) {
          const t = smoothstep(a.centerY, b.centerY, viewCenter);
          poseRef.current = lerpPose(a.pose, b.pose, t);
          return;
        }
      }
    };

    computePoseFromScroll();
    window.addEventListener("scroll", computePoseFromScroll, { passive: true });
    window.addEventListener("resize", computePoseFromScroll, { passive: true });
    gsap.ticker.add(computePoseFromScroll);

    return () => {
      window.removeEventListener("scroll", computePoseFromScroll);
      window.removeEventListener("resize", computePoseFromScroll);
      gsap.ticker.remove(computePoseFromScroll);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={{ opacity: 0, visibility: "hidden" }}
      className="pointer-events-none fixed inset-0 z-20 h-screen w-screen will-change-[opacity]"
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.04, 5.4], fov: 35 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.8} color="#FAF4EE" />
          <directionalLight position={[4, 6, 5]} intensity={1.6} color="#FFFBF6" />
          <directionalLight position={[-4, 2.5, -3]} intensity={0.85} color="#F5E8DC" />
          <pointLight
            ref={rimLightRef}
            position={[2.2, 0.5, -2.0]}
            intensity={2.6}
            distance={8}
            color={activeFlavour.liquidHex}
          />

          {/* 512 Studio Softbox HDRI with tall vertical Lightformers for crisp glass & foil glints */}
          <Environment resolution={512} frames={1}>
            <group>
              <Lightformer
                form="rect"
                intensity={2.4}
                color="#FFFDF9"
                position={[0, 5.5, 1.2]}
                rotation={[Math.PI / 2, 0, 0]}
                scale={[8, 6, 1]}
              />
              {/* Tall vertical left softbox strip */}
              <Lightformer
                form="rect"
                intensity={3.6}
                color="#FFFFFF"
                position={[-4.8, 1.0, 2.6]}
                rotation={[0, Math.PI / 2.5, 0]}
                scale={[1.4, 9.5, 1]}
              />
              {/* Tall vertical right softbox strip */}
              <Lightformer
                form="rect"
                intensity={3.0}
                color="#FFF3E6"
                position={[4.8, 1.0, 2.4]}
                rotation={[0, -Math.PI / 2.5, 0]}
                scale={[1.4, 9.5, 1]}
              />
              {/* Warm studio back rim */}
              <Lightformer
                form="rect"
                intensity={2.2}
                color="#FFDCC0"
                position={[0, 0.4, -5.2]}
                rotation={[0, 0, 0]}
                scale={[5.5, 6.5, 1]}
              />
            </group>
          </Environment>

          <ContactShadows
            position={[0, -1.62, 0]}
            opacity={0.24}
            scale={4.4}
            blur={2.5}
            far={3.2}
            resolution={256}
            frames={1}
            color="#1F1512"
          />

          <OreaBottleRig
            poseRef={poseRef}
            mouseRef={mouseRef}
            activeFlavour={activeFlavour}
            containerRef={containerRef}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}

useGLTF.preload(OREA_MODEL_PATH);
