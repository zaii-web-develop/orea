"use client";

import React, { useRef, useState, useEffect, Suspense } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, ContactShadows } from "@react-three/drei";
import { useExperience } from "@/context/ExperienceContext";
import { NextGenBottle } from "./NextGenBottle";

function PersistentStage() {
  const { activeFlavor, stateRef, reducedMotion } = useExperience();
  const rigRef = useRef<THREE.Group>(null);
  const liveBottleRef = useRef({ explodeAmount: 0, capLift: 0 });
  const visibleRef = useRef(true);

  useFrame((state, delta) => {
    const rig = rigRef.current;
    if (!rig) return;

    const live = stateRef.current;
    const dt = Math.min(delta, 0.05);
    const k = reducedMotion ? 1 : 1 - Math.exp(-dt * 6.5);

    // Atomic visibility gating — zero overlap with dedicated 3D/Canvas chapters
    if (visibleRef.current !== live.showPersistentBottle) {
      visibleRef.current = live.showPersistentBottle;
      rig.visible = live.showPersistentBottle;
    }

    if (!live.showPersistentBottle) return;

    const t = state.clock.elapsedTime;
    const floatY = reducedMotion ? 0 : Math.sin(t * 1.15) * 0.04;
    const idleSpin =
      reducedMotion || live.activeChapter === "anatomy"
        ? 0
        : Math.sin(t * 0.55) * 0.09;

    rig.position.x = THREE.MathUtils.lerp(rig.position.x, live.targetPos[0], k);
    rig.position.y = THREE.MathUtils.lerp(
      rig.position.y,
      live.targetPos[1] + floatY,
      k
    );
    rig.position.z = THREE.MathUtils.lerp(rig.position.z, live.targetPos[2], k);

    rig.rotation.x = THREE.MathUtils.lerp(rig.rotation.x, live.targetRot[0], k);
    rig.rotation.y = THREE.MathUtils.lerp(
      rig.rotation.y,
      live.targetRot[1] + idleSpin,
      k
    );
    rig.rotation.z = THREE.MathUtils.lerp(rig.rotation.z, live.targetRot[2], k);

    const s = THREE.MathUtils.lerp(rig.scale.x, live.targetScale, k);
    rig.scale.setScalar(s);

    liveBottleRef.current.explodeAmount = THREE.MathUtils.lerp(
      liveBottleRef.current.explodeAmount,
      live.anatomyExplode,
      k
    );
    liveBottleRef.current.capLift = THREE.MathUtils.lerp(
      liveBottleRef.current.capLift,
      live.capLift,
      k
    );
  });

  return (
    <>
      <ambientLight intensity={0.42} color="#fffaf2" />
      <directionalLight
        position={[-4.5, 6.2, 5.2]}
        intensity={1.7}
        color="#fff8ee"
      />
      <directionalLight
        position={[4.2, 3.0, -3.5]}
        intensity={1.15}
        color={activeFlavor.accent}
      />
      <pointLight
        position={[0, 1.5, -3.2]}
        intensity={1.4}
        distance={10}
        color={activeFlavor.liquid.color}
      />

      <Environment resolution={512}>
        {/* Left Key Vertical Softbox */}
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#fffaf2"
          position={[-5.2, 1.2, 3.0]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[1.8, 7.5, 1]}
        />
        {/* Right Narrow Glass-Edge Strip */}
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#fff5e6"
          position={[5.0, 1.0, 2.2]}
          rotation={[0, -Math.PI / 2.6, 0]}
          scale={[0.7, 7.2, 1]}
        />
        {/* Overhead Beauty Light for Cap Flutes */}
        <Lightformer
          form="rect"
          intensity={2.1}
          color="#ffffff"
          position={[0, 6.0, 1.2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[4.5, 2.5, 1]}
        />
        {/* Warm Rear Rim Light for Nectar Depth */}
        <Lightformer
          form="rect"
          intensity={2.8}
          color={activeFlavor.accent}
          position={[0.6, 0.8, -5.0]}
          rotation={[0, 0, 0]}
          scale={[3.2, 6.0, 1]}
        />
        {/* Subtle Frontal Fill for Direct-on-Glass Typography */}
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#fffdf9"
          position={[0, 0.4, 6.5]}
          rotation={[0, Math.PI, 0]}
          scale={[4.0, 3.0, 1]}
        />
      </Environment>

      <group ref={rigRef} position={[0, -1.35, 0]}>
        <NextGenBottle flavor={activeFlavor} liveRef={liveBottleRef} />
      </group>

      <ContactShadows
        position={[0, -1.62, 0]}
        opacity={0.28}
        scale={6.5}
        blur={2.1}
        far={4.2}
        color="#211814"
      />
    </>
  );
}

export function ExperienceCanvas() {
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl2") || c.getContext("webgl");
      if (!gl) setWebglReady(false);
    } catch {
      setWebglReady(false);
    }
  }, []);

  if (!webglReady) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-20"
      aria-hidden="true"
    >
      <Canvas
        dpr={[1, 2]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
        camera={{
          position: [0, 0.15, 7.2],
          fov: 30,
          near: 0.1,
          far: 80,
        }}
      >
        <Suspense fallback={null}>
          <PersistentStage />
        </Suspense>
      </Canvas>
    </div>
  );
}
