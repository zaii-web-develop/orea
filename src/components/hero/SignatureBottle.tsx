"use client";

import React, { useMemo, useRef, useEffect } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF, ContactShadows } from "@react-three/drei";
import { HeroAnimationState } from "./heroTypes";

const MODEL_PATH = "/models/orea-signature.glb";

interface SignatureBottleProps {
  animRef: React.MutableRefObject<HeroAnimationState>;
  onReady: () => void;
  reducedMotion: boolean;
}

export function SignatureBottle({
  animRef,
  onReady,
  reducedMotion,
}: SignatureBottleProps) {
  const { scene } = useGLTF(MODEL_PATH);
  const { camera, size } = useThree();

  // Nested transform groups so entrance timeline & pointer interaction never overwrite each other
  const entranceGroupRef = useRef<THREE.Group>(null);
  const interactionGroupRef = useRef<THREE.Group>(null);
  const shadowGroupRef = useRef<THREE.Group>(null);
  const readyFiredRef = useRef(false);

  // React 19 Strict Mode safe clone + physically calibrated materials + exact bounding box
  const { clonedScene, modelBounds } = useMemo(() => {
    const clone = scene.clone(true);

    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#fffefb"),
      roughness: 0.024,
      metalness: 0.0,
      transmission: 0.96,
      thickness: 0.16,
      ior: 1.51,
      reflectivity: 0.92,
      clearcoat: 1.0,
      clearcoatRoughness: 0.015,
      attenuationColor: new THREE.Color("#f9f3e8"),
      attenuationDistance: 2.8,
      envMapIntensity: 1.5,
      transparent: true,
      opacity: 1.0,
      depthWrite: false,
    });

    const elixirMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#e8a23a"),
      attenuationColor: new THREE.Color("#c86810"),
      attenuationDistance: 0.48,
      emissive: new THREE.Color("#7a3c06"),
      emissiveIntensity: 0.14,
      roughness: 0.02,
      metalness: 0.0,
      transmission: 0.44,
      thickness: 0.46,
      ior: 1.36,
      clearcoat: 0.8,
      clearcoatRoughness: 0.02,
      envMapIntensity: 1.35,
    });

    const capMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#e4ba72"),
      metalness: 0.94,
      roughness: 0.24,
      envMapIntensity: 1.65,
    });

    const mirrorGoldMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ecc47e"),
      metalness: 1.0,
      roughness: 0.09,
      envMapIntensity: 1.75,
    });

    const inkMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#161210"),
      metalness: 0.05,
      roughness: 0.28,
      envMapIntensity: 0.6,
    });

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const k = mesh.name.toLowerCase();
        if (k.includes("crystal")) {
          mesh.material = crystalMat;
          mesh.renderOrder = 3;
        } else if (k.includes("parfum") && !k.includes("eau")) {
          mesh.material = elixirMat;
          mesh.renderOrder = 1;
        } else if (k.includes("crown")) {
          mesh.material = capMat;
          mesh.renderOrder = 2;
        } else if (
          k.includes("mirror") ||
          k.includes("ferrule") ||
          k.includes("atomizer") ||
          k.includes("lip") ||
          k.includes("rim") ||
          k.includes("bevel")
        ) {
          mesh.material = mirrorGoldMat;
          mesh.renderOrder = 2;
        } else if (k.includes("or") || k.includes("eau")) {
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

    // Recenter model so its geometric center sits at local (0, 0, 0)
    clone.position.set(-center.x, -center.y, -center.z);

    return {
      clonedScene: clone,
      modelBounds: {
        width: dim.x || 0.82,
        height: dim.y || 1.08,
        depth: dim.z || 0.44,
      },
    };
  }, [scene]);

  // Compute exact frustum-projected scale and offscreen start Y for any viewport (desktop & mobile)
  const layout = useMemo(() => {
    const persp = camera as THREE.PerspectiveCamera;
    const fovRad = THREE.MathUtils.degToRad(persp.fov || 30);
    const camZ = persp.position.z || 4.2;
    const visibleH = 2 * Math.tan(fovRad / 2) * camZ;
    const aspect = size.width / Math.max(1, size.height);
    const visibleW = visibleH * aspect;

    const isPortrait = aspect < 0.85;
    // Target projected height: 74%–78% on desktop, 58%–62% on portrait mobile
    const targetHeightFraction = isPortrait ? 0.58 : 0.75;
    const maxWidthFraction = isPortrait ? 0.74 : 0.48;

    const scaleByH = (visibleH * targetHeightFraction) / modelBounds.height;
    const scaleByW = (visibleW * maxWidthFraction) / modelBounds.width;
    const finalScale = Math.min(scaleByH, scaleByW);

    const projectedH = modelBounds.height * finalScale;
    // Target vertical visual center: 56% from top -> -0.06 * visibleH in NDC-to-world
    const restY = isPortrait ? -visibleH * 0.04 : -visibleH * 0.055;
    // Completely below visible viewport edge with margin
    const offscreenBottomY = -(visibleH * 0.5 + projectedH * 0.62);
    const shadowY = restY - projectedH * 0.5 - 0.02;

    return {
      finalScale,
      restY,
      offscreenBottomY,
      shadowY,
      projectedH,
    };
  }, [camera, size.width, size.height, modelBounds.height, modelBounds.width]);

  useEffect(() => {
    if (!readyFiredRef.current) {
      readyFiredRef.current = true;
      onReady();
    }
  }, [onReady]);

  useFrame((_, delta) => {
    const ent = entranceGroupRef.current;
    const inter = interactionGroupRef.current;
    if (!ent || !inter) return;

    const st = animRef.current;
    const dt = Math.min(delta, 0.05);
    const damp = 1 - Math.exp(-dt * 6.5);

    // 1. Entrance group (purely driven by GSAP timeline / reducedMotion)
    const rise = reducedMotion ? 1 : st.bottleRise;
    const y = THREE.MathUtils.lerp(layout.offscreenBottomY, layout.restY, rise);
    const s = layout.finalScale * (reducedMotion ? 1 : st.bottleScale);

    ent.position.set(0, y, 0);
    ent.rotation.set(
      0,
      reducedMotion ? THREE.MathUtils.degToRad(4) : st.bottleRotY,
      reducedMotion ? 0 : st.bottleRotZ
    );
    ent.scale.setScalar(s);

    // 2. Nested pointer interaction group (activates smoothly after entrance completes)
    const maxHoriz = THREE.MathUtils.degToRad(5);
    const maxVert = THREE.MathUtils.degToRad(2);
    const targetInterY =
      !reducedMotion && st.interactiveReady ? st.pointerX * maxHoriz : 0;
    const targetInterX =
      !reducedMotion && st.interactiveReady ? st.pointerY * maxVert : 0;

    inter.rotation.y = THREE.MathUtils.lerp(inter.rotation.y, targetInterY, damp);
    inter.rotation.x = THREE.MathUtils.lerp(inter.rotation.x, targetInterX, damp);

    // 3. Ground contact shadow group
    if (shadowGroupRef.current) {
      shadowGroupRef.current.position.y = layout.shadowY;
      shadowGroupRef.current.visible = (reducedMotion ? 1 : st.shadowOpacity) > 0.01;
    }
  });

  return (
    <>
      <group
        ref={entranceGroupRef}
        position={[0, reducedMotion ? layout.restY : layout.offscreenBottomY, 0]}
        scale={layout.finalScale * (reducedMotion ? 1 : 0.96)}
      >
        <group ref={interactionGroupRef}>
          <primitive object={clonedScene} />
        </group>
      </group>

      <group ref={shadowGroupRef} position={[0, layout.shadowY, 0]}>
        <ContactShadows
          opacity={0.34}
          scale={3.6}
          blur={2.4}
          far={2.4}
          color="#2a2117"
        />
      </group>
    </>
  );
}

useGLTF.preload(MODEL_PATH);
