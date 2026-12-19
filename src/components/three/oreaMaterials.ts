"use client";

import * as THREE from "three";
import type { OreaFlavour } from "@/data/flavours";
import { createSloshLiquidMaterial } from "./sloshLiquidShader";

export interface FoilLabelTextureSet {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  metalnessMap: THREE.CanvasTexture;
}

const labelSetCache = new Map<string, FoilLabelTextureSet>();

/**
 * Generates a 2048x768 (2.67:1 wrap aspect, zero horizontal stretching)
 * synchronized PBR texture set for Bottle_Label:
 *  - map: rich matte cotton paper + crisp editorial typography
 *  - roughnessMap: matte paper (0.9) vs hot-stamped foil logo & frame (0.2)
 *  - metalnessMap: matte paper (0.0) vs hot-stamped foil logo & frame (0.9)
 */
export function createFlavourLabelTextureSet(
  flavour: OreaFlavour
): FoilLabelTextureSet | null {
  const cached = labelSetCache.get(flavour.id);
  if (cached) return cached;
  if (typeof document === "undefined") return null;

  const W = 2048;
  const H = 768;

  const colCanvas = document.createElement("canvas");
  colCanvas.width = W;
  colCanvas.height = H;
  const cCtx = colCanvas.getContext("2d");

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = W;
  roughCanvas.height = H;
  const rCtx = roughCanvas.getContext("2d");

  const metalCanvas = document.createElement("canvas");
  metalCanvas.width = W;
  metalCanvas.height = H;
  const mCtx = metalCanvas.getContext("2d");

  if (!cCtx || !rCtx || !mCtx) return null;

  // 1. Base cotton-paper fill across all 3 maps
  cCtx.fillStyle = flavour.labelHex;
  cCtx.fillRect(0, 0, W, H);

  // Cotton paper: roughness = 0.90 (rgb 230), metalness = 0.0 (rgb 0)
  rCtx.fillStyle = "rgb(230, 230, 230)";
  rCtx.fillRect(0, 0, W, H);

  mCtx.fillStyle = "rgb(0, 0, 0)";
  mCtx.fillRect(0, 0, W, H);

  // Subtle tactile cotton-paper grain on colour map
  cCtx.fillStyle = "rgba(250, 244, 238, 0.035)";
  for (let y = 0; y < H; y += 5) {
    cCtx.fillRect(0, y, W, 1);
  }
  cCtx.fillStyle = "rgba(0, 0, 0, 0.025)";
  for (let x = 0; x < W; x += 14) {
    cCtx.fillRect(x, 0, 1, H);
  }

  // Foil style constants: glossy metallic foil (roughness 0.2 -> rgb 51, metalness 0.9 -> rgb 230)
  const FOIL_COLOR = "#F3E4D2";
  const FOIL_ROUGH = "rgb(51, 51, 51)";
  const FOIL_METAL = "rgb(230, 230, 230)";

  // Helper to stroke/fill on all 3 maps simultaneously for hot-stamped foil elements
  const drawFoilStroke = (drawFn: (ctx: CanvasRenderingContext2D) => void) => {
    cCtx.strokeStyle = FOIL_COLOR;
    rCtx.strokeStyle = FOIL_ROUGH;
    mCtx.strokeStyle = FOIL_METAL;
    drawFn(cCtx);
    drawFn(rCtx);
    drawFn(mCtx);
  };

  const drawFoilFill = (drawFn: (ctx: CanvasRenderingContext2D) => void) => {
    cCtx.fillStyle = FOIL_COLOR;
    rCtx.fillStyle = FOIL_ROUGH;
    mCtx.fillStyle = FOIL_METAL;
    drawFn(cCtx);
    drawFn(rCtx);
    drawFn(mCtx);
  };

  // Continuous 360-degree top & bottom thin foil trim rules
  drawFoilStroke((ctx) => {
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 42);
    ctx.lineTo(W, 42);
    ctx.moveTo(0, H - 42);
    ctx.lineTo(W, H - 42);
    ctx.stroke();
  });

  // Front-center editorial frame (centered at u = 0.5 -> x = 1024, proportional 2:3 panel)
  const fw = 520;
  const fh = 620;
  const fx = Math.round((W - fw) / 2);
  const fy = Math.round((H - fh) / 2);
  const cx = W * 0.5;

  // Thin 1px hot-stamped metallic foil editorial border frame
  drawFoilStroke((ctx) => {
    ctx.lineWidth = 2.5;
    ctx.strokeRect(fx, fy, fw, fh);
  });
  cCtx.strokeStyle = "rgba(250, 244, 238, 0.25)";
  cCtx.lineWidth = 1;
  cCtx.strokeRect(fx + 10, fy + 10, fw - 20, fh - 20);

  // Micro eyebrow (matte ivory ink)
  cCtx.textAlign = "center";
  cCtx.textBaseline = "middle";
  cCtx.fillStyle = "rgba(250, 244, 238, 0.78)";
  cCtx.font = "500 15px 'Plus Jakarta Sans', system-ui, sans-serif";
  cCtx.fillText("BOTANICAL ELIXIRS", cx, fy + 58);

  // Hot-stamped metallic foil "ORÉA" serif wordmark!
  drawFoilFill((ctx) => {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "400 84px 'Cormorant Garamond', Georgia, serif";
    ctx.fillText("ORÉA", cx, fy + 144);
  });

  // Hot-stamped foil horizontal rule
  drawFoilFill((ctx) => {
    ctx.fillRect(cx - 120, fy + 206, 240, 2);
  });

  // Flavour Name in crisp warm ivory
  cCtx.fillStyle = "#FAF4EE";
  cCtx.font = "600 28px 'Cormorant Garamond', Georgia, serif";
  cCtx.fillText(flavour.name.toUpperCase(), cx, fy + 252);

  // Minimalist botanical emblem (foil ring + botanical stem/leaves + foil center diamond)
  drawFoilStroke((ctx) => {
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, fy + 344, 48, 0, Math.PI * 2);
    ctx.stroke();
  });

  cCtx.strokeStyle = "rgba(250, 244, 238, 0.55)";
  cCtx.lineWidth = 1.6;
  cCtx.beginPath();
  cCtx.moveTo(cx, fy + 312);
  cCtx.lineTo(cx, fy + 376);
  cCtx.moveTo(cx, fy + 350);
  cCtx.quadraticCurveTo(cx - 24, fy + 336, cx - 8, fy + 322);
  cCtx.moveTo(cx, fy + 350);
  cCtx.quadraticCurveTo(cx + 24, fy + 336, cx + 8, fy + 322);
  cCtx.stroke();

  drawFoilFill((ctx) => {
    ctx.beginPath();
    ctx.moveTo(cx, fy + 334);
    ctx.lineTo(cx + 7, fy + 344);
    ctx.lineTo(cx, fy + 354);
    ctx.lineTo(cx - 7, fy + 344);
    ctx.closePath();
    ctx.fill();
  });

  // Italic serif Tasting Notes (matte ivory)
  cCtx.fillStyle = "#FAF4EE";
  cCtx.font = "italic 400 20px 'Cormorant Garamond', Georgia, serif";
  cCtx.fillText(flavour.tastingNotesLine, cx, fy + 448);

  // Lower foil divider
  drawFoilFill((ctx) => {
    ctx.fillRect(cx - 120, fy + 494, 240, 2);
  });

  // Bottom specs
  cCtx.fillStyle = "#FAF4EE";
  cCtx.font = "500 15px 'Plus Jakarta Sans', system-ui, sans-serif";
  cCtx.fillText("330 ML  ·  SMALL BATCH", cx, fy + 536);

  cCtx.fillStyle = "rgba(250, 244, 238, 0.7)";
  cCtx.font = "400 13px 'Plus Jakarta Sans', system-ui, sans-serif";
  cCtx.fillText(`${flavour.batchNumber}  ·  COLD PRESSED`, cx, fy + 568);

  // Refined side editorial notes on left & right wrap wings (visible as bottle rotates!)
  cCtx.fillStyle = "rgba(250, 244, 238, 0.6)";
  cCtx.font = "400 26px 'Cormorant Garamond', Georgia, serif";
  cCtx.fillText("ORÉA", 360, H * 0.46);
  cCtx.font = "400 13px 'Plus Jakarta Sans', system-ui, sans-serif";
  cCtx.fillText("TASTE. CONSIDERED.", 360, H * 0.52);

  cCtx.font = "400 14px 'Plus Jakarta Sans', system-ui, sans-serif";
  cCtx.fillText("ZERO-PROOF BOTANICAL ELIXIR", W - 360, H * 0.48);
  cCtx.fillText("COLD-PRESSED AT 12°C · SERVE CHILLED", W - 360, H * 0.53);

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.flipY = false;
  map.anisotropy = 4;
  map.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.flipY = false;
  roughnessMap.anisotropy = 4;
  roughnessMap.needsUpdate = true;

  const metalnessMap = new THREE.CanvasTexture(metalCanvas);
  metalnessMap.colorSpace = THREE.NoColorSpace;
  metalnessMap.flipY = false;
  metalnessMap.anisotropy = 4;
  metalnessMap.needsUpdate = true;

  const set: FoilLabelTextureSet = { map, roughnessMap, metalnessMap };
  labelSetCache.set(flavour.id, set);
  return set;
}

export interface AppliedBottleHandles {
  glassMat: THREE.MeshPhysicalMaterial | null;
  liquidMat: THREE.ShaderMaterial | null;
  capMats: THREE.MeshStandardMaterial[];
  sealMat: THREE.MeshStandardMaterial | null;
  labelMat: THREE.MeshStandardMaterial | null;
  capObj: THREE.Object3D | null;
}

/**
 * Applies photorealistic crystal glass, real-time sloshing liquid ShaderMaterial,
 * matte-satin tamper-evident neck seal, gleaming brushed metal cap, and
 * hot-stamped metallic-foil cotton-paper label PBR maps.
 */
export function applyOreaBottleMaterials(
  clonedScene: THREE.Object3D,
  flavour: OreaFlavour
): AppliedBottleHandles {
  const handles: AppliedBottleHandles = {
    glassMat: null,
    liquidMat: null,
    capMats: [],
    sealMat: null,
    labelMat: null,
    capObj: null,
  };

  const labelSet = createFlavourLabelTextureSet(flavour);
  const labelMeshes: THREE.Mesh[] = [];

  clonedScene.traverse((child) => {
    const n = child.name.toLowerCase();
    if (n.includes("cap")) {
      handles.capObj = child;
    }

    if (!(child as THREE.Mesh).isMesh) return;
    const mesh = child as THREE.Mesh;

    if (n.includes("body") || n.includes("glass")) {
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#ffffff"),
        transmission: 0.94,
        thickness: 0.045,
        ior: 1.46,
        roughness: 0.025,
        metalness: 0.0,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        envMapIntensity: 2.0,
      });
      mesh.material = glassMat;
      handles.glassMat = glassMat;
    } else if (n.includes("liquid")) {
      const sloshMat = createSloshLiquidMaterial(flavour.liquidHex);
      mesh.material = sloshMat;
      handles.liquidMat = sloshMat;
    } else if (n.includes("seal")) {
      const sealMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(flavour.labelHex),
        roughness: 0.55,
        metalness: 0.25,
        envMapIntensity: 1.15,
      });
      mesh.material = sealMat;
      handles.sealMat = sealMat;
    } else if (n.includes("label")) {
      const labelMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color("#ffffff"),
        map: labelSet?.map ?? null,
        roughnessMap: labelSet?.roughnessMap ?? null,
        metalnessMap: labelSet?.metalnessMap ?? null,
        roughness: 1.0,
        metalness: 1.0,
        envMapIntensity: 1.8,
        side: THREE.FrontSide,
      });
      mesh.material = labelMat;
      handles.labelMat = labelMat;
      labelMeshes.push(mesh);
    } else if (n.includes("cap") || n.includes("collar")) {
      const capMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(flavour.capHex),
        metalness: 0.96,
        roughness: 0.16,
        envMapIntensity: 1.85,
      });
      mesh.material = capMat;
      handles.capMats.push(capMat);
    }
  });

  // Add a clean dark matte inner backing behind Bottle_Label so reversed label
  // typography never bleeds through the crystal glass from behind.
  for (const labelMesh of labelMeshes) {
    if (labelMesh.getObjectByName("Bottle_Label_InnerBacking")) continue;
    const backingMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#1A1311"),
      roughness: 0.96,
      metalness: 0.0,
      envMapIntensity: 0.25,
      side: THREE.BackSide,
    });
    const backingMesh = new THREE.Mesh(labelMesh.geometry, backingMat);
    backingMesh.name = "Bottle_Label_InnerBacking";
    backingMesh.scale.set(0.996, 1.0, 0.996);
    labelMesh.add(backingMesh);
  }

  return handles;
}
