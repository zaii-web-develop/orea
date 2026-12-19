"use client";

import React, { useMemo, useRef, useEffect } from "react";
import * as THREE from "three";
import { useFrame, useLoader } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { FlavorConcept } from "@/data/products/oreaCollection";

const MODEL_PATH = "/models/orea-nextgen-bottle.glb";

interface RestTransform {
  obj: THREE.Object3D;
  pos: THREE.Vector3;
  quat: THREE.Quaternion;
  scale: THREE.Vector3;
}

interface NextGenBottleProps {
  flavor: FlavorConcept;
  explodeAmount?: number;
  capLift?: number;
  liveRef?: React.MutableRefObject<{
    explodeAmount: number;
    capLift: number;
  }>;
  scale?: number;
}

const EXPLODE_OFFSETS: Record<string, [number, number, number]> = {
  Bottle_Cap: [0, 1.08, 0],
  Bottle_CapLiner: [0, 0.72, 0],
  Bottle_Seal: [0, 0.42, 0],
  Bottle_Threads: [0, 0.16, 0],
  Bottle_Neck: [0, 0.14, 0],
  Bottle_Logo: [0, 0, 0.36],
  Bottle_Typography: [0, -0.04, 0.28],
  Bottle_Emboss: [0, 0.08, 0],
  Bottle_Liquid: [0, -0.18, 0],
  Bottle_Meniscus: [0, -0.14, 0],
  Bottle_BaseDetail: [0, -0.44, 0],
};

export function NextGenBottle({
  flavor,
  explodeAmount = 0,
  capLift = 0,
  liveRef,
  scale = 1,
}: NextGenBottleProps) {
  const { scene } = useGLTF(MODEL_PATH);
  const groupRef = useRef<THREE.Group>(null);

  const labelTex = useLoader(
    THREE.TextureLoader,
    `/products/label-${flavor.id}.png`
  );
  const typoTex = useLoader(
    THREE.TextureLoader,
    `/products/typo-${flavor.id}.png`
  );

  useEffect(() => {
    [labelTex, typoTex].forEach((tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.flipY = false;
      tex.anisotropy = 8;
      tex.needsUpdate = true;
    });
  }, [labelTex, typoTex]);

  // React 19 Strict Mode safe clone & rest transform capture
  const { clonedScene, restParts, mats } = useMemo(() => {
    const clone = scene.clone(true);
    const parts: Record<string, RestTransform> = {};

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#ffffff"),
      roughness: 0.025,
      metalness: 0.0,
      transmission: 0.94,
      thickness: 0.045,
      ior: 1.48,
      reflectivity: 0.9,
      clearcoat: 0.85,
      clearcoatRoughness: 0.02,
      transparent: true,
      opacity: 1,
      envMapIntensity: 1.45,
      depthWrite: false,
    });

    const innerGlassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#faf7f2"),
      roughness: 0.04,
      metalness: 0.0,
      transmission: 0.9,
      thickness: 0.025,
      ior: 1.48,
      transparent: true,
      opacity: 0.45,
      envMapIntensity: 1.1,
      depthWrite: false,
    });

    const liquidMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(flavor.liquid.color),
      attenuationColor: new THREE.Color(flavor.liquid.attenuationColor),
      attenuationDistance: flavor.liquid.attenuationDistance,
      emissive: new THREE.Color(flavor.liquid.emissive),
      emissiveIntensity: 0.14,
      roughness: flavor.liquid.roughness,
      metalness: 0.0,
      transmission: 0.42,
      thickness: 0.65,
      ior: flavor.liquid.ior,
      clearcoat: 0.6,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1.25,
    });

    const meniscusMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(flavor.liquid.color),
      emissive: new THREE.Color(flavor.liquid.color),
      emissiveIntensity: 0.18,
      roughness: 0.02,
      metalness: 0.05,
      clearcoat: 1.0,
      envMapIntensity: 1.6,
    });

    const capMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(flavor.cap.color),
      metalness: flavor.cap.metalness,
      roughness: flavor.cap.roughness,
      envMapIntensity: 1.4,
    });

    const sealMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#221915"),
      metalness: 0.08,
      roughness: 0.62,
    });

    const linerMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ede8df"),
      metalness: 0.0,
      roughness: 0.55,
    });

    const baseRingMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(flavor.cap.color),
      metalness: 0.92,
      roughness: 0.26,
    });

    const logoMat = new THREE.MeshStandardMaterial({
      roughness: 0.42,
      metalness: 0.08,
      transparent: true,
      side: THREE.FrontSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });

    const typoMat = new THREE.MeshStandardMaterial({
      roughness: 0.28,
      metalness: 0.45,
      transparent: true,
      side: THREE.FrontSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });

    const dropletMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#ffffff"),
      roughness: 0.015,
      transmission: 0.92,
      ior: 1.333,
      thickness: 0.015,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.65,
    });

    clone.traverse((child) => {
      if (child.name) {
        parts[child.name] = {
          obj: child,
          pos: child.position.clone(),
          quat: child.quaternion.clone(),
          scale: child.scale.clone(),
        };
      }
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        switch (mesh.name) {
          case "Bottle_Body":
          case "Bottle_Neck":
          case "Bottle_Threads":
          case "Bottle_Emboss":
            mesh.material = glassMat;
            mesh.renderOrder = 3;
            break;
          case "Bottle_InnerCavity":
            mesh.material = innerGlassMat;
            mesh.renderOrder = 2;
            break;
          case "Bottle_Liquid":
            mesh.material = liquidMat;
            mesh.renderOrder = 1;
            break;
          case "Bottle_Meniscus":
            mesh.material = meniscusMat;
            mesh.renderOrder = 2;
            break;
          case "Bottle_Cap":
            mesh.material = capMat;
            break;
          case "Bottle_CapLiner":
            mesh.material = linerMat;
            break;
          case "Bottle_Seal":
            mesh.material = sealMat;
            break;
          case "Bottle_BaseDetail":
            mesh.material = baseRingMat;
            break;
          case "Bottle_Logo":
            mesh.material = logoMat;
            mesh.renderOrder = 4;
            break;
          case "Bottle_Typography":
            mesh.material = typoMat;
            mesh.renderOrder = 4;
            break;
          case "Bottle_Condensation":
            mesh.material = dropletMat;
            mesh.renderOrder = 5;
            break;
        }
      }
    });

    return {
      clonedScene: clone,
      restParts: parts,
      mats: {
        liquidMat,
        meniscusMat,
        capMat,
        baseRingMat,
        logoMat,
        typoMat,
      },
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene]);

  // Update textures cleanly when flavor changes
  useEffect(() => {
    mats.logoMat.map = labelTex;
    mats.logoMat.needsUpdate = true;
    mats.typoMat.map = typoTex;
    mats.typoMat.needsUpdate = true;
  }, [labelTex, typoTex, mats]);

  // Smoothly interpolate liquid & cap metal colors + apply explode / capLift transforms
  const tmpLiquid = useMemo(() => new THREE.Color(), []);
  const tmpAtten = useMemo(() => new THREE.Color(), []);
  const tmpEmissive = useMemo(() => new THREE.Color(), []);
  const tmpCap = useMemo(() => new THREE.Color(), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const lerpRate = 1 - Math.exp(-dt * 7.5);

    tmpLiquid.set(flavor.liquid.color);
    tmpAtten.set(flavor.liquid.attenuationColor);
    tmpEmissive.set(flavor.liquid.emissive);
    tmpCap.set(flavor.cap.color);

    mats.liquidMat.color.lerp(tmpLiquid, lerpRate);
    mats.liquidMat.attenuationColor.lerp(tmpAtten, lerpRate);
    mats.liquidMat.emissive.lerp(tmpEmissive, lerpRate);
    mats.meniscusMat.color.lerp(tmpLiquid, lerpRate);
    mats.meniscusMat.emissive.lerp(tmpLiquid, lerpRate);
    mats.capMat.color.lerp(tmpCap, lerpRate);
    mats.capMat.roughness = THREE.MathUtils.lerp(
      mats.capMat.roughness,
      flavor.cap.roughness,
      lerpRate
    );
    mats.baseRingMat.color.lerp(tmpCap, lerpRate);

    const exp = liveRef ? liveRef.current.explodeAmount : explodeAmount;
    const lift = liveRef ? liveRef.current.capLift : capLift;

    for (const [name, rest] of Object.entries(restParts)) {
      const off = EXPLODE_OFFSETS[name];
      let dx = off ? off[0] * exp : 0;
      let dy = off ? off[1] * exp : 0;
      let dz = off ? off[2] * exp : 0;

      if (name === "Bottle_Cap") {
        dy += lift;
        rest.obj.rotation.y = lift * 1.4 + exp * 0.45;
      } else if (name === "Bottle_CapLiner") {
        dy += lift * 0.88;
      }

      rest.obj.position.set(
        rest.pos.x + dx,
        rest.pos.y + dy,
        rest.pos.z + dz
      );
    }
  });

  return (
    <group ref={groupRef} scale={scale}>
      <primitive object={clonedScene} />
    </group>
  );
}

useGLTF.preload(MODEL_PATH);
