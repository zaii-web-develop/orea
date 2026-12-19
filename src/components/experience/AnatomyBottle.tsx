"use client";

import React, { useMemo, useRef, useEffect } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF, ContactShadows } from "@react-three/drei";
import {
  HeroAnimationState,
  ANATOMY_ANNOTATIONS,
  AnatomyPartId,
} from "@/components/hero/heroTypes";
import { computeArcPose, getS4CapOpen, getS4NozzlePress } from "./arcMath";

const MODEL_PATH = "/models/orea-signature-anatomy.glb";

interface RestTransform {
  obj: THREE.Object3D;
  position: THREE.Vector3;
  quaternion: THREE.Quaternion;
  scale: THREE.Vector3;
  visible: boolean;
}

interface AnatomyBottleProps {
  animRef: React.MutableRefObject<HeroAnimationState>;
  onReady: () => void;
  reducedMotion: boolean;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-5, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Deterministic trapezoid curve: rises 0->1 over [in0, in1], holds at 1, returns 1->0 over [out0, out1].
 */
function phaseCurve(
  p: number,
  in0: number,
  in1: number,
  out0: number,
  out1: number
): number {
  if (p <= in0 || p >= out1) return 0;
  if (p < in1) return smoothstep(in0, in1, p);
  if (p > out0) return 1 - smoothstep(out0, out1, p);
  return 1;
}

export function AnatomyBottle({
  animRef,
  onReady,
  reducedMotion,
}: AnatomyBottleProps) {
  const { scene } = useGLTF(MODEL_PATH);
  const { camera, size } = useThree();

  // Nested transform groups preventing conflicting writes between scroll, arrival, and pointer interaction
  const scrollGroupRef = useRef<THREE.Group>(null);
  const entranceGroupRef = useRef<THREE.Group>(null);
  const interactionGroupRef = useRef<THREE.Group>(null);
  const shadowGroupRef = useRef<THREE.Group>(null);
  const readyFiredRef = useRef(false);

  // Reusable math objects (zero per-frame allocations)
  const tmpVec = useMemo(() => new THREE.Vector3(), []);
  const tmpQuat = useMemo(() => new THREE.Quaternion(), []);
  const tmpEuler = useMemo(() => new THREE.Euler(), []);
  const tmpCenter = useMemo(() => new THREE.Vector3(), []);
  const tmpTop = useMemo(() => new THREE.Vector3(), []);
  const tmpRight = useMemo(() => new THREE.Vector3(), []);

  // React 19 Strict Mode safe clone + exact restTransforms Map capture + calibrated materials
  const { clonedScene, restByName, modelBounds, mats } = useMemo(() => {
    const clone = scene.clone(true);

    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#fffefb"),
      roughness: 0.03,
      metalness: 0.0,
      transmission: 0.95,
      thickness: 0.18,
      ior: 1.515,
      reflectivity: 0.92,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      attenuationColor: new THREE.Color("#f7f1e6"),
      attenuationDistance: 2.6,
      envMapIntensity: 1.42,
      transparent: true,
      opacity: 1.0,
      depthWrite: false,
    });

    const elixirMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#dfa038"),
      attenuationColor: new THREE.Color("#b85f0e"),
      attenuationDistance: 0.46,
      emissive: new THREE.Color("#6e3608"),
      emissiveIntensity: 0.12,
      roughness: 0.024,
      metalness: 0.0,
      transmission: 0.46,
      thickness: 0.46,
      ior: 1.36,
      clearcoat: 0.78,
      clearcoatRoughness: 0.02,
      envMapIntensity: 1.28,
    });

    const meniscusMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#f2be5c"),
      emissive: new THREE.Color("#a86316"),
      emissiveIntensity: 0.16,
      roughness: 0.018,
      metalness: 0.05,
      clearcoat: 1.0,
      envMapIntensity: 1.45,
    });

    const capMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#dcba78"),
      metalness: 1.0,
      roughness: 0.25,
      envMapIntensity: 1.42,
    });

    const mirrorGoldMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#e5c282"),
      metalness: 0.98,
      roughness: 0.11,
      envMapIntensity: 1.48,
    });

    const linerMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ece6dc"),
      metalness: 0.0,
      roughness: 0.56,
      envMapIntensity: 0.75,
    });

    const pumpMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#d9c8ae"),
      metalness: 0.9,
      roughness: 0.24,
      envMapIntensity: 1.35,
    });

    const dipTubeMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#faf8f4"),
      roughness: 0.08,
      metalness: 0.0,
      transmission: 0.84,
      thickness: 0.025,
      ior: 1.46,
      transparent: true,
      opacity: 0.78,
      envMapIntensity: 1.15,
    });

    const inkMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#171412"),
      metalness: 0.04,
      roughness: 0.3,
      envMapIntensity: 0.55,
    });

    const apertureMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#141210"),
      metalness: 0.1,
      roughness: 0.45,
    });

    // Assign physically accurate materials first
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const k = mesh.name.toLowerCase();
        if (k.includes("bottle_body") || k.includes("crystal")) {
          mesh.material = crystalMat;
          mesh.renderOrder = 3;
        } else if (k.includes("bottle_liquid") || (k.includes("parfum") && !k.includes("eau"))) {
          mesh.material = elixirMat;
          mesh.renderOrder = 1;
        } else if (k.includes("meniscus")) {
          mesh.material = meniscusMat;
          mesh.renderOrder = 2;
        } else if (k.includes("crown")) {
          mesh.material = capMat;
          mesh.renderOrder = 2;
        } else if (k.includes("capliner")) {
          mesh.material = linerMat;
          mesh.renderOrder = 2;
        } else if (k.includes("aperture")) {
          mesh.material = apertureMat;
          mesh.renderOrder = 3;
        } else if (k.includes("pumpstem")) {
          mesh.material = pumpMat;
          mesh.renderOrder = 2;
        } else if (k.includes("diptube")) {
          mesh.material = dipTubeMat;
          mesh.renderOrder = 2;
        } else if (
          k.includes("nozzle") ||
          k.includes("atomizer") ||
          k.includes("ferrule") ||
          k.includes("lip") ||
          k.includes("rim") ||
          k.includes("bevel") ||
          k.includes("mirror")
        ) {
          mesh.material = mirrorGoldMat;
          mesh.renderOrder = 2;
        } else if (k.includes("logo") || k.includes("typography") || k.includes("or") || k.includes("eau")) {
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
    clone.updateMatrixWorld(true);

    // Capture exact immutable assembled restTransforms for every named component
    const byName = new Map<string, RestTransform>();
    clone.traverse((child) => {
      if (child.name) {
        byName.set(child.name, {
          obj: child,
          position: child.position.clone(),
          quaternion: child.quaternion.clone(),
          scale: child.scale.clone(),
          visible: child.visible,
        });
      }
    });

    return {
      clonedScene: clone,
      restByName: byName,
      modelBounds: {
        width: dim.x || 0.82,
        height: dim.y || 1.002,
        depth: dim.z || 0.44,
      },
      mats: {
        crystalMat,
        elixirMat,
        meniscusMat,
        capMat,
        mirrorGoldMat,
        pumpMat,
      },
    };
  }, [scene]);

  // Compute exact frustum-projected scale and vertical framing across all 7 responsive breakpoints
  const layout = useMemo(() => {
    const persp = camera as THREE.PerspectiveCamera;
    const fovRad = THREE.MathUtils.degToRad(persp.fov || 28);
    const camZ = 4.2;
    const visibleH = 2 * Math.tan(fovRad / 2) * camZ;
    const aspect = size.width / Math.max(1, size.height);
    const visibleW = visibleH * aspect;

    const isPortrait = aspect < 0.85;
    const isSmallMobile = size.width < 430;
    const isTabletPortrait = isPortrait && size.width >= 768;
    const isTabletLandscape = !isPortrait && size.width < 1200;

    // Hero height/width budgets reserving clean clearance for nav, Pure/Essence, and bottom-center "Scroll down"
    const heroHeightFraction = isSmallMobile
      ? 0.44
      : isTabletPortrait
      ? 0.54
      : isPortrait
      ? 0.46
      : isTabletLandscape
      ? 0.64
      : 0.70;
    const maxWidthFraction = isPortrait ? 0.76 : 0.46;

    const heroScale = Math.min(
      (visibleH * heroHeightFraction) / modelBounds.height,
      (visibleW * maxWidthFraction) / modelBounds.width
    );

    // Section 02 anatomy scale: fits full exploded assembly cleanly inside safe viewport height
    const anatomyHeightFraction = isPortrait ? 0.33 : 0.47;
    const anatomyScale = Math.min(
      (visibleH * anatomyHeightFraction) / modelBounds.height,
      (visibleW * 0.46) / modelBounds.width
    );

    // Section 03 carousel base scale (camera dollied back to 7.05 desktop / 7.9 mobile)
    const s3CamZ = isPortrait ? 7.9 : 7.05;
    const s3VisibleH = 2 * Math.tan(fovRad / 2) * s3CamZ;
    const s3Frac = isPortrait ? 0.37 : 0.44;
    const s3BaseScale = (s3VisibleH * s3Frac) / modelBounds.height;

    const projectedHeroH = modelBounds.height * heroScale;
    // Slight upward framing on desktop (-0.018 instead of -0.055) gives comfortable room above "Scroll down ↓"
    const heroRestY = isPortrait ? visibleH * 0.015 : -visibleH * 0.018;
    const anatomyCenterY = isPortrait ? visibleH * 0.065 : -visibleH * 0.015;
    const offscreenBottomY = -(visibleH * 0.5 + projectedHeroH * 0.62);
    const heroShadowY = heroRestY - projectedHeroH * 0.5 - 0.02;

    return {
      heroScale,
      anatomyScale,
      s3BaseScale,
      heroRestY,
      anatomyCenterY,
      offscreenBottomY,
      heroShadowY,
      isPortrait,
    };
  }, [camera, size.width, size.height, modelBounds.height, modelBounds.width]);

  useEffect(() => {
    animRef.current.signatureUuid = clonedScene.uuid;
    if (!readyFiredRef.current) {
      readyFiredRef.current = true;
      onReady();
    }
  }, [onReady, animRef, clonedScene.uuid]);

  useFrame((state, delta) => {
    const scrollGrp = scrollGroupRef.current;
    const entGrp = entranceGroupRef.current;
    const interGrp = interactionGroupRef.current;
    if (!scrollGrp || !entGrp || !interGrp) return;

    const st = animRef.current;
    const p = st.scrollProgress;
    const dt = Math.min(delta, 0.05);
    const damp = 1 - Math.exp(-dt * 6.5);
    const H = modelBounds.height;
    const sepMult = layout.isPortrait ? 0.78 : 1.0;

    // -------------------------------------------------------------------------
    // 1. ENTRANCE GROUP (Hero page-load arrival; smoothly blends to 1 if user scrolls early)
    // -------------------------------------------------------------------------
    const scrollOverride = smoothstep(0.0, 0.08, p);
    const rise = reducedMotion ? 1 : Math.max(st.bottleRise, scrollOverride);
    const entY = THREE.MathUtils.lerp(layout.offscreenBottomY, 0, rise);
    const entRotY = reducedMotion
      ? THREE.MathUtils.degToRad(4) * (1 - smoothstep(0.15, 0.25, p))
      : THREE.MathUtils.lerp(
          st.bottleRotY,
          0,
          smoothstep(0.15, 0.25, p)
        );
    const entRotZ = reducedMotion ? 0 : st.bottleRotZ * (1 - scrollOverride);
    const entScale = reducedMotion
      ? 1
      : THREE.MathUtils.lerp(st.bottleScale, 1, scrollOverride);

    entGrp.position.set(0, entY, 0);
    entGrp.rotation.set(0, entRotY, entRotZ);
    entGrp.scale.setScalar(entScale);

    // -------------------------------------------------------------------------
    // 2. SCROLL TRANSFORM GROUP (Hero -> Section 02 Center -> Section 03 3D Arc)
    // -------------------------------------------------------------------------
    const s3 = st.s3Progress;
    const s4 = st.s4Progress;
    const toCenter = smoothstep(0.15, 0.25, p);
    const toAnatomyScale = phaseCurve(p, 0.25, 0.35, 0.94, 1.0);
    const curvedX =
      Math.sin(toCenter * Math.PI) * 0.08 * (1 - smoothstep(0.25, 0.32, p));
    const s12Y = THREE.MathUtils.lerp(
      layout.heroRestY,
      layout.anatomyCenterY,
      toCenter
    );
    const s12Scale = THREE.MathUtils.lerp(
      layout.heroScale,
      layout.anatomyScale,
      toAnatomyScale
    );

    // Blend seamlessly into Section 03 orbital track (arcIndex = 0) & Section 04 isolation
    const arcBlend = smoothstep(0.05, 0.35, s3);
    const arcPose = computeArcPose(
      0,
      0,
      st.carouselIndex,
      s3,
      layout.isPortrait,
      s4,
      st.s4SelectedIndex
    );
    scrollGrp.visible = arcPose.visible;
    const isArcHovered = s3 >= 0.42 && s4 < 0.04 && st.hoveredBottleIndex === 0;
    const hoverLift = isArcHovered ? 0.07 : 0;
    const hoverScale = isArcHovered ? 1.038 : 1.0;

    const finalX = THREE.MathUtils.lerp(curvedX, arcPose.x, arcBlend);
    const finalY =
      THREE.MathUtils.lerp(s12Y, arcPose.y, arcBlend) + hoverLift * arcBlend;
    const finalZ = THREE.MathUtils.lerp(0, arcPose.z, arcBlend);
    const finalScale =
      THREE.MathUtils.lerp(
        s12Scale,
        layout.s3BaseScale * arcPose.scaleMult,
        arcBlend
      ) * hoverScale;

    scrollGrp.position.set(finalX, finalY, finalZ);
    scrollGrp.rotation.set(
      0,
      arcPose.presRotY * arcBlend,
      arcPose.tiltZ * arcBlend
    );
    scrollGrp.scale.setScalar(finalScale);

    // -------------------------------------------------------------------------
    // 3. POINTER INTERACTION GROUP (Hero/Anatomy gentle parallax OR Section 03 per-bottle yaw)
    // -------------------------------------------------------------------------
    const inArcInteractive = s3 >= 0.4 && s4 < 0.02;
    let targetInterY = 0;
    let targetInterX = 0;
    if (!reducedMotion) {
      if (inArcInteractive) {
        if (isArcHovered && !st.isCarouselDragging) {
          targetInterY = st.hoveredLocalX * THREE.MathUtils.degToRad(40);
          targetInterX = -st.hoveredLocalY * THREE.MathUtils.degToRad(4);
        }
      } else if (s4 < 0.02 && st.interactiveReady) {
        targetInterY = st.pointerX * THREE.MathUtils.degToRad(5);
        targetInterX = st.pointerY * THREE.MathUtils.degToRad(2);
      }
    }

    interGrp.rotation.y = THREE.MathUtils.damp(
      interGrp.rotation.y,
      targetInterY,
      inArcInteractive ? 7 : 6.5,
      dt
    );
    interGrp.rotation.x = THREE.MathUtils.damp(
      interGrp.rotation.x,
      targetInterX,
      6,
      dt
    );

    // Project neutral screen-space bounding box for Signature (arcIndex = 0) during Section 03
    if (s3 >= 0.35) {
      const neutralS = layout.s3BaseScale * arcPose.scaleMult;
      tmpCenter.set(arcPose.x, arcPose.y, arcPose.z).project(camera);
      tmpTop
        .set(
          arcPose.x,
          arcPose.y + modelBounds.height * neutralS * 0.5,
          arcPose.z
        )
        .project(camera);
      tmpRight
        .set(
          arcPose.x + modelBounds.width * neutralS * 0.5,
          arcPose.y,
          arcPose.z
        )
        .project(camera);
      const cx = (tmpCenter.x * 0.5 + 0.5) * size.width;
      const cy = (-tmpCenter.y * 0.5 + 0.5) * size.height;
      const halfH = Math.abs((-tmpTop.y * 0.5 + 0.5) * size.height - cy);
      const halfW = Math.abs((tmpRight.x * 0.5 + 0.5) * size.width - cx);
      st.carouselBounds[0] = {
        centerX: cx,
        centerY: cy,
        width: halfW * 2,
        height: halfH * 2,
        zDepth: tmpCenter.z,
        visible: tmpCenter.z < 1 && cx > -halfW && cx < size.width + halfW,
      };
    }

    // -------------------------------------------------------------------------
    // 4. DETERMINISTIC EXPLODED ANATOMY (Phases 04-10, strictly relative to restByName)
    // -------------------------------------------------------------------------
    const capT = phaseCurve(p, 0.35, 0.45, 0.96, 0.99);
    const atomT = phaseCurve(p, 0.45, 0.55, 0.94, 0.97);
    const pumpT = phaseCurve(p, 0.55, 0.65, 0.92, 0.95);
    const bodyT = phaseCurve(p, 0.65, 0.73, 0.90, 0.93);
    const fragT = phaseCurve(p, 0.73, 0.80, 0.90, 0.93);

    const setOffset = (
      name: string,
      dy: number,
      rotYDeg = 0,
      dz = 0
    ) => {
      const rest = restByName.get(name);
      if (!rest) return;
      rest.obj.position.set(
        rest.position.x,
        rest.position.y + dy * sepMult,
        rest.position.z + dz
      );
      if (rotYDeg !== 0) {
        tmpEuler.set(0, THREE.MathUtils.degToRad(rotYDeg), 0);
        tmpQuat.setFromEuler(tmpEuler);
        rest.obj.quaternion.copy(rest.quaternion).multiply(tmpQuat);
      } else {
        rest.obj.quaternion.copy(rest.quaternion);
      }
      rest.obj.scale.copy(rest.scale);
    };

    // Phase 04 (S02) OR Section 04 Cap Opening & Nozzle Spray Actuation when Signature is selected
    const s4CapOpen = s4 > 0.01 && st.s4SelectedIndex === 0 ? getS4CapOpen(s4) : 0;
    const s4NozzlePress =
      s4 > 0.01 && st.s4SelectedIndex === 0
        ? Math.max(getS4NozzlePress(s4), st.manualNozzlePress)
        : 0;

    // Interactive component inspection micro-transforms (disabled automatically during reassembly p > 0.87)
    const activeInspect =
      p > 0.36 && p < 0.87 && s3 < 0.02
        ? st.inspectedPart ?? st.hoveredPart
        : null;
    const capBoost = activeInspect === "cap" && !reducedMotion ? 1 : 0;
    const atomBoost = activeInspect === "atomizer" && !reducedMotion ? 1 : 0;
    const vesselBoost = activeInspect === "vessel" && !reducedMotion ? 1 : 0;
    const fragBoost = activeInspect === "fragrance" && !reducedMotion ? 1 : 0;

    const capRest = restByName.get("Bottle_Cap");
    if (capRest) {
      const capLiftY = (0.38 * H * capT + 0.34 * H * s4CapOpen) * sepMult;
      const capOutX = 0.24 * H * s4CapOpen;
      capRest.obj.position.set(
        capRest.position.x + capOutX,
        capRest.position.y + capLiftY,
        capRest.position.z - 0.12 * H * s4CapOpen
      );
      tmpEuler.set(
        0,
        THREE.MathUtils.degToRad(12 * capT + 14 * s4CapOpen + 10 * capBoost),
        THREE.MathUtils.degToRad(-12 * s4CapOpen)
      );
      tmpQuat.setFromEuler(tmpEuler);
      capRest.obj.quaternion.copy(capRest.quaternion).multiply(tmpQuat);
      capRest.obj.scale.copy(capRest.scale).multiplyScalar(1 + 0.05 * capBoost);
    }
    const linerRest = restByName.get("Bottle_CapLiner");
    if (linerRest) {
      linerRest.obj.visible = s4CapOpen < 0.02;
      linerRest.obj.position.set(
        linerRest.position.x,
        linerRest.position.y + 0.30 * H * capT * sepMult,
        linerRest.position.z
      );
      linerRest.obj.quaternion.copy(linerRest.quaternion);
      linerRest.obj.scale.copy(linerRest.scale);
    }

    // Phase 05: Nozzle (+0.215H in S02, micro -0.018H spray press in S04), Atomizer (+0.145H), Collar (+0.075H)
    setOffset(
      "Bottle_Nozzle",
      0.215 * H * atomT - 0.018 * H * s4NozzlePress,
      16 * atomBoost
    );
    setOffset("Bottle_Atomizer", 0.145 * H * atomT, 12 * atomBoost);
    setOffset("Bottle_Collar", 0.075 * H * atomT);

    // Update live Spray_Emitter world coordinate when Signature is the selected S04 bottle
    if (s4 > 0.25 && st.s4SelectedIndex === 0) {
      const noz = restByName.get("Bottle_Nozzle");
      if (noz) {
        clonedScene.updateMatrixWorld(true);
        tmpVec.set(0, 0.87, 0.07);
        noz.obj.localToWorld(tmpVec);
        st.sprayEmitterWorld = [tmpVec.x, tmpVec.y, tmpVec.z];
      }
    }

    // Phase 06: Internal Pump Stem & Dip Tube rising cleanly above the lowered glass shoulder
    // Keep internal mechanism hidden when assembled so the Hero & 100% bottle match OREA-Signature.blend identically
    const pumpRest = restByName.get("Bottle_PumpStem");
    const dipRest = restByName.get("Bottle_DipTube");
    if (pumpRest) pumpRest.obj.visible = pumpT > 0.015;
    if (dipRest) dipRest.obj.visible = pumpT > 0.015;
    setOffset("Bottle_PumpStem", 0.055 * H * pumpT);
    setOffset("Bottle_DipTube", 0.035 * H * pumpT);

    // Phase 07: Crystal Vessel (-0.12H, 12° Y presentation turn + 8° on inspection)
    setOffset("Bottle_Body", -0.12 * H * bodyT, 12 * bodyT + 8 * vesselBoost);

    // Phase 08: Golden Fragrance visualization (distinct internal elevation + damped surface shimmer)
    const rippleAmp = 0.004 * fragT + 0.005 * fragBoost;
    const rippleY =
      (fragT > 0.05 || fragBoost > 0) && !reducedMotion
        ? Math.sin(state.clock.elapsedTime * (fragBoost ? 3.2 : 2.2)) * rippleAmp
        : 0;
    setOffset(
      "Bottle_Liquid",
      -0.055 * H * bodyT + 0.025 * H * fragT,
      12 * bodyT + 8 * vesselBoost
    );
    setOffset(
      "Bottle_Meniscus",
      -0.055 * H * bodyT + 0.028 * H * fragT + rippleY,
      12 * bodyT + 8 * vesselBoost
    );

    // Technical clarity treatment for Phase 08: make glass slightly more ethereal so golden liquid pops
    const targetGlassOpacity = 1.0 - fragT * 0.34;
    mats.crystalMat.opacity = THREE.MathUtils.lerp(
      mats.crystalMat.opacity,
      targetGlassOpacity,
      damp
    );

    // Subtle hover emphasis on corresponding 3D component during exploded inspection
    const hov = st.hoveredPart;
    mats.capMat.envMapIntensity = THREE.MathUtils.lerp(
      mats.capMat.envMapIntensity,
      hov === "cap" ? 1.95 : 1.38,
      damp
    );
    mats.mirrorGoldMat.envMapIntensity = THREE.MathUtils.lerp(
      mats.mirrorGoldMat.envMapIntensity,
      hov === "atomizer" ? 2.05 : 1.48,
      damp
    );
    mats.pumpMat.envMapIntensity = THREE.MathUtils.lerp(
      mats.pumpMat.envMapIntensity,
      hov === "pump" ? 1.95 : 1.35,
      damp
    );
    mats.crystalMat.envMapIntensity = THREE.MathUtils.lerp(
      mats.crystalMat.envMapIntensity,
      hov === "vessel" ? 1.85 : 1.32,
      damp
    );
    mats.elixirMat.emissiveIntensity = THREE.MathUtils.lerp(
      mats.elixirMat.emissiveIntensity,
      hov === "fragrance" ? 0.28 : 0.1 + fragT * 0.1,
      damp
    );

    // -------------------------------------------------------------------------
    // 5. GROUND CONTACT SHADOW (softened -25%, fades gently during exploded & floating arc)
    // -------------------------------------------------------------------------
    if (shadowGroupRef.current) {
      const explodeShadowFade = 1 - phaseCurve(p, 0.32, 0.45, 0.90, 0.98) * 0.65;
      const arcShadowFade = 1 - smoothstep(0.32, 0.48, s3);
      shadowGroupRef.current.position.y =
        finalY - modelBounds.height * finalScale * 0.5 - 0.02;
      shadowGroupRef.current.visible =
        (reducedMotion ? 0.24 : st.shadowOpacity) *
          explodeShadowFade *
          arcShadowFade >
        0.01;
    }

    // -------------------------------------------------------------------------
    // 6. PROJECT 3D MESH ANCHORS -> 2D SCREEN PIXELS FOR SVG LEADER LINES
    // -------------------------------------------------------------------------
    if (p > 0.32 && p < 0.95) {
      clonedScene.updateMatrixWorld(true);
      for (const def of ANATOMY_ANNOTATIONS) {
        const rest = restByName.get(def.meshName);
        if (!rest) continue;
        tmpVec.set(def.localAnchor[0], def.localAnchor[1], def.localAnchor[2]);
        rest.obj.localToWorld(tmpVec);
        tmpVec.project(camera);
        const sx = (tmpVec.x * 0.5 + 0.5) * size.width;
        const sy = (-tmpVec.y * 0.5 + 0.5) * size.height;
        st.anchors[def.id as AnatomyPartId] = {
          x: sx,
          y: sy,
          visible: tmpVec.z < 1,
        };
      }
    }
  });

  return (
    <>
      <group
        ref={scrollGroupRef}
        position={[0, layout.heroRestY, 0]}
        scale={layout.heroScale}
      >
        <group
          ref={entranceGroupRef}
          position={[0, reducedMotion ? 0 : layout.offscreenBottomY, 0]}
          scale={reducedMotion ? 1 : 0.96}
        >
          <group ref={interactionGroupRef}>
            <primitive object={clonedScene} />
          </group>
        </group>
      </group>

      <group ref={shadowGroupRef} position={[0, layout.heroShadowY, 0]}>
        <ContactShadows
          frames={1}
          opacity={0.22}
          scale={3.6}
          blur={2.8}
          far={2.4}
          color="#2d241a"
        />
      </group>
    </>
  );
}

useGLTF.preload(MODEL_PATH);
