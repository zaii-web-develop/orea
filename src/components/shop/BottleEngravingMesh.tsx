"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { ParfumId } from "@/data/products/parfumCollection";
import {
  BOTTLE_ENGRAVING_ANCHORS,
  EngravingSpec,
  getFinishDef,
  getFontDef,
} from "@/lib/engraving/engravingConfig";

interface BottleEngravingMeshProps {
  fragranceId: ParfumId;
  engraving?: EngravingSpec;
  revealTick?: number;
  reducedMotion?: boolean;
}

/**
 * Surface-conforming curved 3D metallic inscription attached directly inside
 * the rotating bottle's local transform hierarchy. Uses a high-resolution
 * CanvasTexture rendered onto a curvature-matched cylindrical patch with
 * polygonOffset (zero z-fighting, follows 360° bottle rotation accurately).
 */
export function BottleEngravingMesh({
  fragranceId,
  engraving,
  revealTick = 0,
  reducedMotion = false,
}: BottleEngravingMeshProps) {
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const revealProgRef = useRef(1);

  const anchor = BOTTLE_ENGRAVING_ANCHORS[fragranceId];
  const text = engraving?.text.trim() ?? "";
  const finish = getFinishDef(engraving?.finish ?? "champagne-gold");
  const font = getFontDef(engraving?.font ?? "classic-serif");

  // Trigger smooth left-to-right reveal animation when customer confirms preview
  useEffect(() => {
    if (revealTick > 0 && !reducedMotion) {
      revealProgRef.current = 0;
    } else {
      revealProgRef.current = 1;
    }
  }, [revealTick, reducedMotion]);

  // Build curved cylindrical surface patch conforming to this bottle's front glass radius
  const geometry = useMemo(() => {
    const r = anchor.curveRadius;
    const thetaLength = anchor.width / r;
    const geo = new THREE.CylinderGeometry(
      r,
      r,
      anchor.height,
      28,
      1,
      true,
      -thetaLength / 2,
      thetaLength
    );
    // Shift so the center of the front arc sits at local Z = 0
    geo.translate(0, 0, -r);
    return geo;
  }, [anchor.curveRadius, anchor.width, anchor.height]);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  // High-resolution metallic inscription CanvasTexture
  const texture = useMemo(() => {
    if (!text || typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Subtle hairline recessed bevel shadow for physical engraved depth
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = font.canvasFont;

    const displayText =
      font.id === "modern-minimal" ? text.toUpperCase() : text;

    // Draw with crisp tracking
    const drawTracked = (
      str: string,
      cx: number,
      cy: number,
      spacing: number,
      fillStyle: string
    ) => {
      ctx.fillStyle = fillStyle;
      if (spacing <= 0 || str.length <= 1) {
        ctx.fillText(str, cx, cy);
        return;
      }
      const chars = Array.from(str);
      const widths = chars.map((c) => ctx.measureText(c).width);
      const totalW =
        widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
      // Auto-fit within 86% of canvas width so text never clips
      const maxW = canvas.width * 0.86;
      const fitScale = totalW > maxW ? maxW / totalW : 1;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(fitScale, fitScale);
      let cursor = -totalW / 2;
      chars.forEach((ch, idx) => {
        const w = widths[idx];
        ctx.fillText(ch, cursor + w / 2, 0);
        cursor += w + spacing;
      });
      ctx.restore();
    };

    // Micro-engraved depth shadow
    drawTracked(
      displayText,
      canvas.width / 2,
      canvas.height / 2 + 3,
      font.letterSpacingPx,
      "rgba(20, 14, 10, 0.34)"
    );
    // Primary metallic foil inscription
    drawTracked(
      displayText,
      canvas.width / 2,
      canvas.height / 2,
      font.letterSpacingPx,
      finish.hex
    );

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }, [text, finish.hex, font.canvasFont, font.id, font.letterSpacingPx]);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  useFrame((_, delta) => {
    if (!meshRef.current || !matRef.current) return;
    const dt = Math.min(delta, 0.05);
    if (revealProgRef.current < 1) {
      revealProgRef.current = Math.min(1, revealProgRef.current + dt * 1.15);
      const ease = 1 - Math.pow(1 - revealProgRef.current, 3);
      matRef.current.opacity = ease;
      // Subtle metallic glint pulse during confirm reveal
      matRef.current.emissiveIntensity =
        Math.sin(revealProgRef.current * Math.PI) * 0.45;
      meshRef.current.scale.set(0.92 + ease * 0.08, 1, 1);
    } else {
      matRef.current.opacity = 1;
      matRef.current.emissiveIntensity = 0.08;
      meshRef.current.scale.set(1, 1, 1);
    }
  });

  if (!text || !texture) return null;

  return (
    <mesh
      ref={meshRef}
      name={anchor.anchorName}
      geometry={geometry}
      position={[0, anchor.y, anchor.z]}
      renderOrder={6}
    >
      <meshStandardMaterial
        ref={matRef}
        map={texture}
        color={finish.hex}
        emissive={finish.hex}
        emissiveIntensity={0.08}
        metalness={finish.metalness}
        roughness={finish.roughness}
        transparent
        alphaTest={0.04}
        depthWrite={false}
        polygonOffset
        polygonOffsetFactor={-2}
        polygonOffsetUnits={-2}
      />
    </mesh>
  );
}
