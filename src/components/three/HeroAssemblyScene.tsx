"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF, Environment, Lightformer, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { DEFAULT_FLAVOUR } from "@/data/flavours";
import { applyOreaBottleMaterials } from "./oreaMaterials";
import { heroAssemblyState } from "@/lib/heroAssemblyState";

export const HERO_MODEL_PATH = "/models/orea-citrus-nectar.glb";
const BOTTLE_SCALE = 17.5;
const GROUP_BASE_Y = -0.18;

const MAX_PARALLAX_Y = THREE.MathUtils.degToRad(2.0); // ±2° horizontal
const MAX_PARALLAX_X = THREE.MathUtils.degToRad(1.0); // ±1° vertical

interface PartRestTransform {
  obj: THREE.Object3D;
  restPos: THREE.Vector3;
  restQuat: THREE.Quaternion;
  restEuler: THREE.Euler;
  restOrder: THREE.EulerOrder;
  restScale: THREE.Vector3;
}

function captureRest(obj: THREE.Object3D | null): PartRestTransform | null {
  if (!obj) return null;
  return {
    obj,
    restPos: obj.position.clone(),
    restQuat: obj.quaternion.clone(),
    restEuler: obj.rotation.clone(),
    restOrder: obj.rotation.order,
    restScale: obj.scale.clone(),
  };
}

/**
 * Evaluates a cubic Bézier curve into `out` with zero allocations.
 */
function evalCubicBezier(
  t: number,
  p0x: number, p0y: number, p0z: number,
  p1x: number, p1y: number, p1z: number,
  p2x: number, p2y: number, p2z: number,
  p3x: number, p3y: number, p3z: number,
  out: THREE.Vector3
) {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  const c1 = 3 * uu * t;
  const c2 = 3 * u * tt;
  out.set(
    uuu * p0x + c1 * p1x + c2 * p2x + ttt * p3x,
    uuu * p0y + c1 * p1y + c2 * p2y + ttt * p3y,
    uuu * p0z + c1 * p1z + c2 * p2z + ttt * p3z
  );
}

/**
 * Maps master timeline progress (0..1) through piecewise-monotone camera spline
 * parameter so camera waypoints align accurately with Scenes 01–06 and hold 96%–100%.
 */
const CAM_PROGRESS_STOPS: [number, number][] = [
  [0.0, 0.0],
  [0.10, 0.125],
  [0.26, 0.25],
  [0.43, 0.375],
  [0.55, 0.50],
  [0.70, 0.625],
  [0.84, 0.75],
  [0.96, 1.0],
  [1.0, 1.0],
];

function mapProgressToSplineT(p: number): number {
  const clamped = Math.max(0, Math.min(1, p));
  for (let i = 0; i < CAM_PROGRESS_STOPS.length - 1; i++) {
    const [p0, t0] = CAM_PROGRESS_STOPS[i];
    const [p1, t1] = CAM_PROGRESS_STOPS[i + 1];
    if (clamped >= p0 && clamped <= p1) {
      if (p1 === p0) return t1;
      const local = (clamped - p0) / (p1 - p0);
      return t0 + (t1 - t0) * local;
    }
  }
  return 1.0;
}

export interface HeroAssemblySceneProps {
  pointerRef: React.MutableRefObject<{ x: number; y: number; active: boolean }>;
  onReady?: () => void;
}

export function HeroAssemblyScene({ pointerRef, onReady }: HeroAssemblySceneProps) {
  const { scene } = useGLTF(HERO_MODEL_PATH);
  const { camera, gl, size } = useThree();

  const parallaxGroupRef = useRef<THREE.Group | null>(null);
  const productGroupRef = useRef<THREE.Group | null>(null);
  const shadowGroupRef = useRef<THREE.Group | null>(null);
  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);
  const rimLightRef = useRef<THREE.PointLight | null>(null);

  // Pre-allocated scratch vectors (zero per-frame GC allocations)
  const scratchCamPos = useMemo(() => new THREE.Vector3(), []);
  const scratchCamTarget = useMemo(() => new THREE.Vector3(), []);
  const scratchBezier = useMemo(() => new THREE.Vector3(), []);
  const smoothParallax = useRef({ x: 0, y: 0 });

  // CatmullRomCurve3 camera path & look-at target splines covering all 6 scenes (0% -> 96% -> 100% hold)
  const { camPosCurve, camTargetCurve } = useMemo(() => {
    const posCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0.75, 0.62, 12.1),  // 0%   — Elevated exploded three-quarter view
        new THREE.Vector3(0.42, 0.36, 10.8),  // 10%  — Gentle forward dolly
        new THREE.Vector3(-0.32, -0.04, 9.7), // 26%  — Glass vessel tracking shot
        new THREE.Vector3(0.52, 0.08, 9.0),   // 43%  — Amber nectar detail perspective
        new THREE.Vector3(0.24, -0.10, 7.6),  // 55%  — Luxury label macro push-in (razor-sharp)
        new THREE.Vector3(-0.36, 0.90, 8.2),  // 70%  — Elevated neck & seal framing
        new THREE.Vector3(0.22, 0.72, 8.6),   // 84%  — Precision copper cap closure detail
        new THREE.Vector3(0.0, 0.10, 10.4),   // 96%–100% — Wide editorial hero reveal & hold
      ],
      false,
      "centripetal",
      0.5
    );

    const targetCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0.0, 0.24, 0.0),   // 0%
        new THREE.Vector3(0.0, 0.12, 0.0),   // 10%
        new THREE.Vector3(0.0, -0.18, 0.0),  // 26%
        new THREE.Vector3(0.0, -0.06, 0.0),  // 43%
        new THREE.Vector3(0.02, -0.18, 0.0), // 55%
        new THREE.Vector3(0.0, 0.62, 0.0),   // 70%
        new THREE.Vector3(0.0, 0.52, 0.0),   // 84%
        new THREE.Vector3(0.0, -0.12, 0.0),  // 96%–100%
      ],
      false,
      "centripetal",
      0.5
    );

    return { camPosCurve: posCurve, camTargetCurve: targetCurve };
  }, []);

  // Clone model safely, preserve exact product identity, and capture immutable assembled rest transforms
  const { clonedScene, handles, parts } = useMemo(() => {
    const clone = scene.clone(true);
    const applied = applyOreaBottleMaterials(clone, DEFAULT_FLAVOUR);

    // Maximize anisotropic filtering for razor-sharp ORÉA foil lettering during macro push-in
    const maxAniso = Math.min(16, gl.capabilities.getMaxAnisotropy());
    if (applied.labelMat) {
      if (applied.labelMat.map) {
        applied.labelMat.map.anisotropy = maxAniso;
        applied.labelMat.map.needsUpdate = true;
      }
      if (applied.labelMat.roughnessMap) {
        applied.labelMat.roughnessMap.anisotropy = maxAniso;
      }
      if (applied.labelMat.metalnessMap) {
        applied.labelMat.metalnessMap.anisotropy = maxAniso;
      }
    }

    if (applied.liquidMat) {
      applied.liquidMat.transparent = true;
    }

    let bodyObj: THREE.Object3D | null = null;
    let liquidObj: THREE.Object3D | null = null;
    let labelObj: THREE.Object3D | null = null;
    let sealObj: THREE.Object3D | null = null;
    let capObj: THREE.Object3D | null = null;

    clone.traverse((child) => {
      if (child.name === "Bottle_Body") bodyObj = child;
      else if (child.name === "Bottle_Liquid") liquidObj = child;
      else if (child.name === "Bottle_Label") labelObj = child;
      else if (child.name === "Bottle_Seal") sealObj = child;
      else if (child.name === "Bottle_Cap") capObj = child;
    });

    return {
      clonedScene: clone,
      handles: applied,
      parts: {
        body: captureRest(bodyObj),
        liquid: captureRest(liquidObj),
        label: captureRest(labelObj),
        seal: captureRest(sealObj),
        cap: captureRest(capObj),
      },
    };
  }, [scene, gl]);

  // Signal ready once model clone & materials are prepared; dispose hero-owned materials on unmount
  useEffect(() => {
    onReady?.();
    return () => {
      handles.glassMat?.dispose();
      handles.liquidMat?.dispose();
      handles.sealMat?.dispose();
      handles.labelMat?.dispose();
      handles.capMats.forEach((m) => m.dispose());
    };
  }, [handles, onReady]);

  useFrame((state, delta) => {
    const pg = parallaxGroupRef.current;
    const g = productGroupRef.current;
    if (!pg || !g) return;

    const s = heroAssemblyState;

    // Atomic visibility: hide Hero bottle immediately when Section 01 has unpinned into Section 02
    const isHeroVisible = s.heroOwnsStage;
    pg.visible = isHeroVisible;
    if (shadowGroupRef.current) {
      shadowGroupRef.current.visible = isHeroVisible && s.shadowOpacity > 0.005;
    }
    if (!isHeroVisible) return;

    const invS = 1 / BOTTLE_SCALE;
    const isMobile = size.width < 640;
    const isTablet = size.width >= 640 && size.width < 1024;
    const lateralScale = isMobile ? 0.56 : isTablet ? 0.78 : 1.0;
    const camZOffset = isMobile ? 3.2 : isTablet ? 1.5 : 0.0;

    // 1. Desktop Pointer Parallax on separate parent group (disabled on mobile/touch)
    const targetPx =
      !isMobile && pointerRef.current.active
        ? pointerRef.current.y * MAX_PARALLAX_X * s.parallaxWeight
        : 0;
    const targetPy =
      !isMobile && pointerRef.current.active
        ? pointerRef.current.x * MAX_PARALLAX_Y * s.parallaxWeight
        : 0;
    const damp = 1 - Math.exp(-5.5 * Math.min(delta, 0.05));
    smoothParallax.current.x = THREE.MathUtils.lerp(smoothParallax.current.x, targetPx, damp);
    smoothParallax.current.y = THREE.MathUtils.lerp(smoothParallax.current.y, targetPy, damp);
    pg.rotation.set(smoothParallax.current.x, smoothParallax.current.y, 0);

    // 2. Deterministic whole-product orientation
    g.position.set(0, GROUP_BASE_Y, 0);
    g.rotation.set(s.groupRotX, s.groupRotY, s.groupRotZ);

    // 3. Bottle_Body
    if (parts.body) {
      parts.body.obj.position.set(
        parts.body.restPos.x,
        parts.body.restPos.y + s.bodyOffsetY * invS,
        parts.body.restPos.z
      );
      parts.body.obj.quaternion.copy(parts.body.restQuat);
      parts.body.obj.scale.copy(parts.body.restScale);
    }

    // 4. Bottle_Liquid + deterministic damped surface wave (Scene 03)
    if (parts.liquid) {
      parts.liquid.obj.position.set(
        parts.liquid.restPos.x,
        parts.liquid.restPos.y + s.liquidOffsetY * invS,
        parts.liquid.restPos.z
      );
      parts.liquid.obj.quaternion.copy(parts.liquid.restQuat);
      parts.liquid.obj.scale.set(
        parts.liquid.restScale.x,
        parts.liquid.restScale.y * s.liquidScaleY,
        parts.liquid.restScale.z
      );

      if (handles.liquidMat) {
        handles.liquidMat.uniforms.uOpacity.value = s.liquidOpacity;
        handles.liquidMat.uniforms.uBottleScale.value = BOTTLE_SCALE;
        handles.liquidMat.uniforms.uTime.value = state.clock.getElapsedTime();

        // Deterministic damped slosh driven strictly by Scene 03 local progress (perfectly reversible)
        const u = s.liquidWaveProgress;
        if (u > 0.001 && u < 0.999) {
          const envelope = Math.exp(-4.6 * u) * Math.sin(u * Math.PI);
          const wx = Math.sin(u * Math.PI * 3.5) * 0.14 * envelope;
          const wz = Math.cos(u * Math.PI * 2.5) * 0.09 * envelope;
          handles.liquidMat.uniforms.uWobble.value.set(wx, wz);
        } else {
          handles.liquidMat.uniforms.uWobble.value.set(0, 0);
        }
      }
    }

    // 5. Bottle_Label along smooth 3D cubic Bézier trajectory (zero distortion/stretch)
    if (parts.label) {
      const bt = s.labelBezierT;
      if (bt >= 0.9999) {
        parts.label.obj.position.copy(parts.label.restPos);
        parts.label.obj.quaternion.copy(parts.label.restQuat);
      } else {
        evalCubicBezier(
          bt,
          0.8 * lateralScale, 0.0, 1.6 * lateralScale,
          0.56 * lateralScale, 0.04, 1.08 * lateralScale,
          0.16 * lateralScale, 0.01, 0.30 * lateralScale,
          0.0, 0.0, 0.0,
          scratchBezier
        );
        parts.label.obj.position.set(
          parts.label.restPos.x + scratchBezier.x * invS,
          parts.label.restPos.y + scratchBezier.y * invS,
          parts.label.restPos.z + scratchBezier.z * invS
        );
        parts.label.obj.rotation.order = parts.label.restOrder;
        parts.label.obj.rotation.set(
          parts.label.restEuler.x,
          parts.label.restEuler.y + 0.45 * (1 - bt),
          parts.label.restEuler.z
        );
      }
      parts.label.obj.scale.copy(parts.label.restScale);
    }

    // 6. Bottle_Seal
    if (parts.seal) {
      parts.seal.obj.position.set(
        parts.seal.restPos.x,
        parts.seal.restPos.y + s.sealOffsetY * invS,
        parts.seal.restPos.z
      );
      parts.seal.obj.quaternion.copy(parts.seal.restQuat);
      parts.seal.obj.scale.copy(parts.seal.restScale);
    }

    // 7. Bottle_Cap (explicit accumulated 270° twist around exact physical neck axis)
    if (parts.cap) {
      parts.cap.obj.position.set(
        parts.cap.restPos.x,
        parts.cap.restPos.y + s.capOffsetY * invS,
        parts.cap.restPos.z
      );
      if (Math.abs(s.capTwistY) < 0.0005 && Math.abs(s.capTiltZ) < 0.0005) {
        parts.cap.obj.quaternion.copy(parts.cap.restQuat);
      } else {
        parts.cap.obj.rotation.order = "YXZ";
        parts.cap.obj.rotation.set(
          parts.cap.restEuler.x,
          parts.cap.restEuler.y + s.capTwistY,
          parts.cap.restEuler.z + s.capTiltZ
        );
      }
      parts.cap.obj.scale.copy(parts.cap.restScale);
    }

    // 8. Cinematic CatmullRomCurve3 Camera Choreography
    const splineT = mapProgressToSplineT(s.progress);
    camPosCurve.getPoint(splineT, scratchCamPos);
    camTargetCurve.getPoint(splineT, scratchCamTarget);
    camera.position.set(
      scratchCamPos.x * lateralScale,
      scratchCamPos.y,
      scratchCamPos.z + camZOffset
    );
    camera.lookAt(scratchCamTarget);

    // 9. Subtle synchronized studio lighting modulation (natural moving reflections)
    if (keyLightRef.current) {
      const a = s.studioLightPhase;
      keyLightRef.current.position.set(
        -4.2 * Math.cos(a) - 1.2 * Math.sin(a),
        6.2,
        5.2 * Math.cos(a) + 1.5 * Math.sin(a)
      );
    }
    if (rimLightRef.current) {
      rimLightRef.current.intensity = s.rimIntensity;
    }

    // 10. Grounding ContactShadows opacity
    if (shadowGroupRef.current && shadowGroupRef.current.visible) {
      shadowGroupRef.current.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mat = (child as THREE.Mesh).material as THREE.Material & {
            opacity?: number;
          };
          if (mat && typeof mat.opacity === "number") {
            mat.opacity = s.shadowOpacity;
          }
        }
      });
    }
  });

  return (
    <>
      {/* Restrained warm-neutral studio lights */}
      <ambientLight intensity={0.72} color="#FAF4EE" />
      <directionalLight
        ref={keyLightRef}
        position={[-4.2, 6.2, 5.2]}
        intensity={1.55}
        color="#FFFDF8"
      />
      <directionalLight position={[4.8, 2.8, 3.2]} intensity={0.72} color="#F7EBDE" />
      <pointLight
        ref={rimLightRef}
        position={[0.4, 0.3, -2.8]}
        intensity={2.3}
        distance={9}
        color="#F08A38"
      />

      {/* 7-Element Studio Photography Environment (Static 512 HDRI for 60fps performance) */}
      <Environment resolution={512} frames={1}>
        <group>
          {/* 1. Large upper-left rectangular key softbox */}
          <Lightformer
            form="rect"
            intensity={2.6}
            color="#FFFDF9"
            position={[-4.2, 4.4, 3.4]}
            rotation={[0.45, Math.PI / 4, 0]}
            scale={[5.2, 4.2, 1]}
          />
          {/* 2. Tall narrow left glass-edge strip light */}
          <Lightformer
            form="rect"
            intensity={3.9}
            color="#FFFFFF"
            position={[-5.6, 0.8, 1.8]}
            rotation={[0, Math.PI / 2.3, 0]}
            scale={[0.85, 11.0, 1]}
          />
          {/* 3. Tall right-side reflection strip */}
          <Lightformer
            form="rect"
            intensity={3.1}
            color="#FFF4E8"
            position={[5.5, 0.8, 2.2]}
            rotation={[0, -Math.PI / 2.4, 0]}
            scale={[1.1, 10.5, 1]}
          />
          {/* 4. Warm rear rim light for amber liquid */}
          <Lightformer
            form="rect"
            intensity={2.8}
            color="#FFD5A3"
            position={[0, 0.4, -5.6]}
            rotation={[0, 0, 0]}
            scale={[4.8, 6.2, 1]}
          />
          {/* 5. Overhead softbox for brushed rose-copper cap highlights */}
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#FFFDF9"
            position={[0, 6.4, 0.8]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[6.5, 5.0, 1]}
          />
          {/* 6. Subtle frontal fill for crimson label readability */}
          <Lightformer
            form="rect"
            intensity={0.95}
            color="#FAF4EE"
            position={[0, 0.2, 6.5]}
            rotation={[0, Math.PI, 0]}
            scale={[6.0, 4.5, 1]}
          />
          {/* 7. Controlled dark negative-fill reflection cards for crisp glass contours */}
          <Lightformer
            form="rect"
            intensity={0.08}
            color="#1A1412"
            position={[-6.2, 0.4, -1.8]}
            rotation={[0, Math.PI / 1.7, 0]}
            scale={[1.8, 10.0, 1]}
          />
          <Lightformer
            form="rect"
            intensity={0.08}
            color="#1A1412"
            position={[6.2, 0.4, -1.8]}
            rotation={[0, -Math.PI / 1.7, 0]}
            scale={[1.8, 10.0, 1]}
          />
        </group>
      </Environment>

      {/* Isolated Pointer Parallax Parent -> Product Group */}
      <group ref={parallaxGroupRef}>
        <group ref={productGroupRef} position={[0, GROUP_BASE_Y, 0]} scale={BOTTLE_SCALE}>
          <primitive object={clonedScene} />
        </group>
      </group>

      {/* Natural soft studio grounding shadow beneath the crystal base */}
      <group ref={shadowGroupRef} visible={false}>
        <ContactShadows
          position={[0, -1.92, 0]}
          opacity={0.28}
          scale={5.4}
          blur={2.4}
          far={3.6}
          resolution={512}
          frames={1}
          color="#1F1512"
        />
      </group>
    </>
  );
}

useGLTF.preload(HERO_MODEL_PATH);
