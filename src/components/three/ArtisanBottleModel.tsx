"use client";

import React, { useMemo, useEffect, useRef } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";

const MODEL_PATH = "/models/artisan-bottle.glb";

interface ArtisanBottleModelProps {
  glassColor?: string;
  capColor?: string;
  editionTitle?: string;
  editionBatch?: string;
  editionAccent?: string;
  scale?: number;
}

function createEditorialLabelTexture(
  title: string,
  batch: string,
  accentHex: string
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;

  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Warm cream cotton-rag paper ground (#F4EFE6)
  ctx.fillStyle = "#F4EFE6";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle top & bottom editorial borders
  ctx.strokeStyle = "#D8D4CA";
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

  // Center front panel (UV u=0.5 is front center of the 344-degree wrap)
  const cx = canvas.width * 0.5;

  // Top micro eyebrow
  ctx.fillStyle = "#5C5852";
  ctx.font = "500 16px Inter, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("SMALL-BATCH BOTANICALS  ·  ATELIER", cx, 98);

  // Brand wordmark
  ctx.fillStyle = "#161513";
  ctx.font = "500 76px Georgia, serif";
  ctx.fillText("S O L I S", cx, 196);

  // Refined crimson-terracotta hairline divider
  ctx.fillStyle = accentHex;
  ctx.fillRect(cx - 42, 224, 84, 3);

  // Edition title
  ctx.fillStyle = "#161513";
  ctx.font = "italic 400 36px Georgia, serif";
  ctx.fillText(title, cx, 286);

  // Specs hairline box
  ctx.strokeStyle = "#161513";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(cx - 170, 326, 340, 62);

  ctx.fillStyle = "#161513";
  ctx.font = "500 17px Inter, system-ui, sans-serif";
  ctx.fillText(`BATCH ${batch}   |   330 ML   |   HAND-PRESSED`, cx, 363);

  // Footer note
  ctx.fillStyle = "#7A756D";
  ctx.font = "400 14px Inter, system-ui, sans-serif";
  ctx.fillText("COLD MACERATED BOTANICAL ELIXIR · SERVE CHILLED", cx, 434);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export function ArtisanBottleModel({
  glassColor = "#9E3412",
  capColor = "#C8A878",
  editionTitle = "Blood Orange & Thyme",
  editionBatch = "042",
  editionAccent = "#B83227",
  scale = 11.5,
}: ArtisanBottleModelProps) {
  const { scene } = useGLTF(MODEL_PATH);
  const glassMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const capMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const labelMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  // Clone scene & materials per instance so multiple canvases don't collide
  const clonedScene = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map((m) => m.clone());
        } else if (mesh.material) {
          mesh.material = mesh.material.clone();
        }

        const mat = mesh.material as THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial;
        if (mesh.name.includes("Glass") || mat.name.includes("AmberGlass")) {
          const phys = mat as THREE.MeshPhysicalMaterial;
          phys.transmission = 0.88;
          phys.roughness = 0.06;
          phys.ior = 1.52;
          phys.thickness = 0.22;
          phys.attenuationDistance = 1.8;
          phys.attenuationColor = new THREE.Color(glassColor);
          phys.color = new THREE.Color(glassColor);
          phys.envMapIntensity = 1.65;
          phys.clearcoat = 0.4;
          phys.clearcoatRoughness = 0.06;
          phys.needsUpdate = true;
          glassMatRef.current = phys;
        } else if (mesh.name.includes("Cap") || mat.name.includes("Bronze")) {
          mat.metalness = 1.0;
          mat.roughness = 0.25;
          mat.color = new THREE.Color(capColor);
          mat.envMapIntensity = 1.25;
          mat.needsUpdate = true;
          capMatRef.current = mat;
        } else if (mesh.name.includes("Label") || mat.name.includes("Paper")) {
          mat.roughness = 0.85;
          mat.metalness = 0.0;
          mat.color = new THREE.Color("#FFFFFF");
          mat.needsUpdate = true;
          labelMatRef.current = mat;
        }
      }
    });
    return clone;
  }, [scene]);

  // Smoothly animate glass & cap tint on edition change
  useEffect(() => {
    if (glassMatRef.current) {
      const target = new THREE.Color(glassColor);
      gsap.to(glassMatRef.current.color, {
        r: target.r,
        g: target.g,
        b: target.b,
        duration: 0.75,
        ease: "power2.out",
      });
      if (glassMatRef.current.attenuationColor) {
        gsap.to(glassMatRef.current.attenuationColor, {
          r: target.r,
          g: target.g,
          b: target.b,
          duration: 0.75,
          ease: "power2.out",
        });
      }
    }
    if (capMatRef.current) {
      const targetCap = new THREE.Color(capColor);
      gsap.to(capMatRef.current.color, {
        r: targetCap.r,
        g: targetCap.g,
        b: targetCap.b,
        duration: 0.75,
        ease: "power2.out",
      });
    }
  }, [glassColor, capColor]);

  // Apply crisp editorial label texture
  useEffect(() => {
    const mat = labelMatRef.current;
    if (!mat) return;
    const tex = createEditorialLabelTexture(editionTitle, editionBatch, editionAccent);
    if (!tex) return;
    tex.flipY = false;
    mat.map = tex;
    mat.needsUpdate = true;

    return () => {
      mat.map = null;
      tex.dispose();
    };
  }, [editionTitle, editionBatch, editionAccent, clonedScene]);

  // Bottle is 0.24m tall (Y: 0 -> 0.24). Scaled by 11.5 = 2.76 units tall.
  // Offset Y by -0.12 * scale (-1.38) to center vertically at origin.
  return (
    <group position={[0, -0.12 * scale, 0]} scale={scale}>
      <primitive object={clonedScene} />
    </group>
  );
}

useGLTF.preload(MODEL_PATH);
