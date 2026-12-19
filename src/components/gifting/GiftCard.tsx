"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";

interface GiftCardProps {
  recipient: string;
  message: string;
  /** 0 = hidden, 1 = presented beside box, 2 = tucked into packaging */
  mode: "hidden" | "presenting" | "tucked";
  reducedMotion?: boolean;
}

function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export function GiftCard({
  recipient,
  message,
  mode,
  reducedMotion = false,
}: GiftCardProps) {
  const { scene } = useGLTF("/models/gifting/orea-giftcard.glb");
  const groupRef = useRef<THREE.Group>(null);

  const clonedCard = useMemo(() => scene.clone(true), [scene]);

  // High-resolution safe CanvasTexture for live handwritten personalization
  const { canvas, texture } = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 668;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return { canvas: c, texture: t };
  }, []);

  useEffect(() => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Warm ivory cotton stationery background
    ctx.fillStyle = "#F5EFE4";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle paper grain dots
    ctx.fillStyle = "rgba(180, 155, 125, 0.05)";
    for (let i = 0; i < 600; i++) {
      const x = (i * 197) % canvas.width;
      const y = (i * 353) % canvas.height;
      ctx.fillRect(x, y, 2, 2);
    }

    // Thin champagne-gold hairline frame
    ctx.strokeStyle = "rgba(199, 165, 107, 0.65)";
    ctx.lineWidth = 3;
    ctx.strokeRect(42, 42, canvas.width - 84, canvas.height - 84);

    // Embossed ORÉA monogram header
    ctx.fillStyle = "#B58E52";
    ctx.textAlign = "center";
    ctx.font = "500 32px Georgia, serif";
    ctx.fillText("O R É A", canvas.width / 2, 118);

    // Small gold rule
    ctx.fillStyle = "rgba(199, 165, 107, 0.55)";
    ctx.fillRect(canvas.width / 2 - 44, 140, 88, 2);

    // Recipient line
    const cleanRecipient = recipient.trim();
    ctx.fillStyle = "#2E151B";
    ctx.font = "italic 44px 'Pinyon Script', Georgia, cursive";
    ctx.fillText(
      cleanRecipient ? `For ${cleanRecipient},` : "For someone unforgettable,",
      canvas.width / 2,
      235
    );

    // Handwritten personal message with safe wrapping & readable margins
    const cleanMessage = message.trim();
    const displayMessage =
      cleanMessage ||
      "Three fragrances chosen with care — a little piece of you, beautifully wrapped.";

    ctx.fillStyle = cleanMessage ? "#2B141A" : "rgba(75, 42, 48, 0.45)";
    ctx.font = "italic 34px Georgia, serif";
    const lines = wrapCanvasLines(ctx, displayMessage, canvas.width - 210, 4);
    const startY = 320;
    const lineHeight = 56;
    lines.forEach((line, idx) => {
      ctx.fillText(line, canvas.width / 2, startY + idx * lineHeight);
    });

    // Bottom subtle signature
    ctx.fillStyle = "#A48049";
    ctx.font = "400 18px sans-serif";
    ctx.fillText("HAUTE PARFUMERIE · PARIS", canvas.width / 2, canvas.height - 76);

    texture.needsUpdate = true;
  }, [canvas, texture, recipient, message]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  useFrame((_, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);
    const alpha = reducedMotion ? 1 : 1 - Math.exp(-5.5 * dt);

    let targetPos = new THREE.Vector3(1.55, -0.35, 0.95);
    let targetRot = new THREE.Euler(-0.35, -0.32, 0.05);
    let targetScale = 0.001;

    if (mode === "presenting") {
      // Rises gracefully beside the open gift box, completely clear of the box rim
      targetPos.set(1.42, 1.05, 0.96);
      targetRot.set(-0.34, -0.32, -0.02);
      targetScale = 1.08;
    } else if (mode === "tucked") {
      // Slides smoothly flat onto the velvet interior right before lid closes
      targetPos.set(0.0, 0.44, 0.05);
      targetRot.set(-Math.PI / 2, 0, 0);
      targetScale = 0.88;
    }

    g.position.lerp(targetPos, alpha);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetRot.x, alpha);
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetRot.y, alpha);
    g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, targetRot.z, alpha);
    const nextScale = THREE.MathUtils.lerp(g.scale.x, targetScale, alpha);
    g.scale.setScalar(nextScale);
    g.visible = nextScale > 0.015;
  });

  return (
    <group ref={groupRef} scale={0.001} visible={false}>
      {/* Rotate exported Y-up GLB card +90deg around X so it stands upright matching the XY text plane */}
      <primitive object={clonedCard} rotation={[Math.PI / 2, 0, 0]} />
      {/* Live CanvasTexture overlay positioned cleanly on the front face (+Z = 0.01) */}
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[0.8, 0.52]} />
        <meshStandardMaterial
          map={texture}
          roughness={0.72}
          metalness={0.04}
        />
      </mesh>
    </group>
  );
}

useGLTF.preload("/models/gifting/orea-giftcard.glb");
