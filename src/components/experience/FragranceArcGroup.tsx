"use client";

import React, { useMemo, useRef, Suspense } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { HeroAnimationState } from "@/components/hero/heroTypes";
import {
  PARFUM_COLLECTION,
  ParfumDefinition,
} from "@/data/products/parfumCollection";
import { computeArcPose, getS4CapOpen, getS4NozzlePress } from "./arcMath";

interface SingleArcParfumProps {
  def: ParfumDefinition;
  animRef: React.MutableRefObject<HeroAnimationState>;
  reducedMotion: boolean;
}

function SingleArcParfum({ def, animRef, reducedMotion }: SingleArcParfumProps) {
  const { scene } = useGLTF(def.modelPath!);
  const { camera, size } = useThree();

  const carouselPoseRef = useRef<THREE.Group>(null);
  const pointerPoseRef = useRef<THREE.Group>(null);

  const tmpCenter = useMemo(() => new THREE.Vector3(), []);
  const tmpTop = useMemo(() => new THREE.Vector3(), []);
  const tmpRight = useMemo(() => new THREE.Vector3(), []);
  const tmpEmitter = useMemo(() => new THREE.Vector3(), []);
  const tmpQuat = useMemo(() => new THREE.Quaternion(), []);
  const tmpEuler = useMemo(() => new THREE.Euler(), []);

  // Clone safely + apply authentic per-fragrance materials + capture real cap/atomizer rest poses for S04!
  const { clonedScene, normScale, normWidth, normHeight, mats, capNodes, atomizerNode } = useMemo(() => {
    const clone = scene.clone(true);
    const pal = def.palette;

    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(pal.glassTint),
      roughness: 0.028,
      metalness: 0.0,
      transmission: 0.94,
      thickness: 0.14,
      ior: 1.51,
      reflectivity: 0.86,
      clearcoat: 0.92,
      clearcoatRoughness: 0.022,
      attenuationColor: new THREE.Color(pal.glassTint),
      attenuationDistance: 2.8,
      envMapIntensity: 1.28,
      transparent: true,
      opacity: 1.0,
      depthWrite: false,
    });

    const elixirMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(pal.liquidColor),
      attenuationColor: new THREE.Color(pal.liquidAttenuation),
      attenuationDistance: 0.52,
      emissive: new THREE.Color(pal.liquidEmissive),
      emissiveIntensity: 0.12,
      roughness: 0.025,
      metalness: 0.0,
      transmission: 0.42,
      thickness: 0.44,
      ior: 1.36,
      clearcoat: 0.7,
      clearcoatRoughness: 0.025,
      envMapIntensity: 1.18,
    });

    const capMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(pal.capColor),
      metalness: pal.capMetalness,
      roughness: pal.capRoughness,
      envMapIntensity: 1.36,
    });

    const mirrorMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(pal.mirrorColor),
      metalness: 0.96,
      roughness: 0.12,
      envMapIntensity: 1.46,
    });

    const inkMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(pal.inkColor),
      metalness: pal.inkColor === "#e6c580" ? 0.6 : 0.05,
      roughness: 0.28,
      envMapIntensity: 0.7,
    });

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const k = mesh.name.toLowerCase();
        if (k.includes("crystal")) {
          mesh.material = crystalMat;
          mesh.renderOrder = 3;
        } else if (k.includes("parfum") && !k.includes("eau")) {
          mesh.material = elixirMat;
          mesh.renderOrder = 1;
        } else if (
          k.includes("crown") ||
          k.includes("silk") ||
          k.includes("onyx") ||
          k.includes("disc") ||
          k.includes("core")
        ) {
          mesh.material = capMat;
          mesh.renderOrder = 2;
        } else if (
          k.includes("ferrule") ||
          k.includes("atomizer") ||
          k.includes("lip") ||
          k.includes("rim") ||
          k.includes("inlay") ||
          k.includes("bevel")
        ) {
          mesh.material = mirrorMat;
          mesh.renderOrder = 2;
        } else {
          // 3D ORÉA + fragrance name + EAU DE PARFUM lettering meshes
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

    // Normalize apparent height to match Signature (~1.002) while preserving exact proportions
    const targetH = 1.002;
    const s = targetH / Math.max(0.1, dim.y);

    // Capture cap pivot / cap mesh rest transforms & atomizer node so ANY selected bottle opens its real cap in S04
    const caps: { obj: THREE.Object3D; pos: THREE.Vector3; quat: THREE.Quaternion }[] = [];
    let atom: { obj: THREE.Object3D; pos: THREE.Vector3 } | null = null;
    clone.traverse((child) => {
      const k = child.name.toLowerCase();
      if (k.includes("cap_pivot") || k.includes("cap pivot")) {
        caps.push({ obj: child, pos: child.position.clone(), quat: child.quaternion.clone() });
      } else if (k.includes("atomizer")) {
        atom = { obj: child, pos: child.position.clone() };
      }
    });
    if (caps.length === 0) {
      clone.traverse((child) => {
        const k = child.name.toLowerCase();
        if (
          (child as THREE.Mesh).isMesh &&
          (k.includes("crown") || k.includes("silk") || k.includes("onyx") || k.includes("disc") || k.includes("core") || k.includes("inlay"))
        ) {
          caps.push({ obj: child, pos: child.position.clone(), quat: child.quaternion.clone() });
        }
      });
    }

    return {
      clonedScene: clone,
      normScale: s,
      normWidth: dim.x * s,
      normHeight: dim.y * s,
      mats: { crystalMat, capMat, mirrorMat },
      capNodes: caps,
      atomizerNode: atom as { obj: THREE.Object3D; pos: THREE.Vector3 } | null,
    };
  }, [scene, def.palette]);

  // Match Signature's desktop/mobile base scale in Section 03
  const baseScale = useMemo(() => {
    const persp = camera as THREE.PerspectiveCamera;
    const fovRad = THREE.MathUtils.degToRad(persp.fov || 28);
    const isPortrait = size.width / Math.max(1, size.height) < 0.85;
    const refCamZ = isPortrait ? 7.9 : 7.05;
    const visibleH = 2 * Math.tan(fovRad / 2) * refCamZ;
    const frac = isPortrait ? 0.39 : 0.44;
    return (visibleH * frac) / 1.002;
  }, [camera, size.width, size.height]);

  useFrame((_, delta) => {
    const cGrp = carouselPoseRef.current;
    const pGrp = pointerPoseRef.current;
    if (!cGrp || !pGrp) return;

    const st = animRef.current;
    const dt = Math.min(delta, 0.05);
    const isPortrait = size.width / Math.max(1, size.height) < 0.85;

    const pose = computeArcPose(
      def.arcIndex,
      def.staggerRing,
      st.carouselIndex,
      st.s3Progress,
      isPortrait,
      st.s4Progress,
      st.s4SelectedIndex
    );

    cGrp.visible = pose.visible;
    if (!pose.visible) {
      st.carouselBounds[def.arcIndex] = {
        centerX: 0,
        centerY: 0,
        width: 0,
        height: 0,
        zDepth: 99,
        visible: false,
      };
      return;
    }

    const isHovered =
      st.s4Progress < 0.04 && st.hoveredBottleIndex === def.arcIndex;

    // 1. CarouselPose: orbital X/Y/Z, radial tilt, presentation Y, depth scale
    const hoverLift = isHovered ? 0.07 : 0;
    const hoverScale = isHovered ? 1.038 : 1.0;

    cGrp.position.set(pose.x, pose.y + hoverLift, pose.z);
    cGrp.rotation.set(0, pose.presRotY, pose.tiltZ);
    const finalScale = baseScale * pose.scaleMult * hoverScale * normScale;
    cGrp.scale.setScalar(finalScale);

    // Animate real cap opening & atomizer compression when THIS bottle is the selected S04 bottle
    const isS4Active =
      st.s4Progress > 0.01 && st.s4SelectedIndex === def.arcIndex;
    const s4CapOpen = isS4Active ? getS4CapOpen(st.s4Progress) : 0;
    const s4NozzlePress = isS4Active
      ? Math.max(getS4NozzlePress(st.s4Progress), st.manualNozzlePress)
      : 0;

    for (const c of capNodes) {
      c.obj.position.set(
        c.pos.x + 0.24 * s4CapOpen,
        c.pos.y + 0.34 * s4CapOpen,
        c.pos.z - 0.12 * s4CapOpen
      );
      tmpEuler.set(
        0,
        THREE.MathUtils.degToRad(14 * s4CapOpen),
        THREE.MathUtils.degToRad(-12 * s4CapOpen)
      );
      tmpQuat.setFromEuler(tmpEuler);
      c.obj.quaternion.copy(c.quat).multiply(tmpQuat);
    }
    if (atomizerNode) {
      atomizerNode.obj.position.set(
        atomizerNode.pos.x,
        atomizerNode.pos.y - 0.018 * s4NozzlePress,
        atomizerNode.pos.z
      );
    }
    if (isS4Active && st.s4Progress > 0.25) {
      cGrp.updateMatrixWorld(true);
      tmpEmitter.set(0, 0.38, 0.08);
      cGrp.localToWorld(tmpEmitter);
      st.sprayEmitterWorld = [tmpEmitter.x, tmpEmitter.y, tmpEmitter.z];
    }

    // 2. PointerPose: independent cursor-left / cursor-right rotation ONLY for this hovered bottle
    // Strictly separated from selection and smoothly neutralized when entering Section 04
    const targetYaw =
      !reducedMotion && isHovered && !st.isCarouselDragging && st.s4Progress < 0.02
        ? st.hoveredLocalX * THREE.MathUtils.degToRad(40)
        : 0;
    const targetPitch =
      !reducedMotion && isHovered && !st.isCarouselDragging && st.s4Progress < 0.02
        ? -st.hoveredLocalY * THREE.MathUtils.degToRad(4)
        : 0;

    pGrp.rotation.y = THREE.MathUtils.damp(pGrp.rotation.y, targetYaw, 7.5, dt);
    pGrp.rotation.x = THREE.MathUtils.damp(pGrp.rotation.x, targetPitch, 6.5, dt);

    // Subtle hover & active-selection metallic cap highlight emphasis
    const isCenterLocked =
      st.s3Progress >= 0.4 &&
      st.s4Progress < 0.02 &&
      st.carouselActiveIndex === def.arcIndex;
    mats.capMat.envMapIntensity = THREE.MathUtils.damp(
      mats.capMat.envMapIntensity,
      isHovered ? 1.82 : isCenterLocked ? 1.56 : 1.32,
      6,
      dt
    );
    mats.crystalMat.envMapIntensity = THREE.MathUtils.damp(
      mats.crystalMat.envMapIntensity,
      isHovered ? 1.65 : isCenterLocked ? 1.44 : 1.24,
      6,
      dt
    );

    // 3. Project neutral screen-space bounding box (stable regardless of yaw rotation)
    const neutralWorldScale = baseScale * pose.scaleMult;
    tmpCenter.set(pose.x, pose.y, pose.z).project(camera);
    tmpTop
      .set(pose.x, pose.y + normHeight * neutralWorldScale * 0.5, pose.z)
      .project(camera);
    tmpRight
      .set(pose.x + normWidth * neutralWorldScale * 0.5, pose.y, pose.z)
      .project(camera);

    const cx = (tmpCenter.x * 0.5 + 0.5) * size.width;
    const cy = (-tmpCenter.y * 0.5 + 0.5) * size.height;
    const halfH = Math.abs((-tmpTop.y * 0.5 + 0.5) * size.height - cy);
    const halfW = Math.abs((tmpRight.x * 0.5 + 0.5) * size.width - cx);

    st.carouselBounds[def.arcIndex] = {
      centerX: cx,
      centerY: cy,
      width: halfW * 2,
      height: halfH * 2,
      zDepth: tmpCenter.z,
      visible: tmpCenter.z < 1 && cx > -halfW && cx < size.width + halfW,
    };
  });

  return (
    <group ref={carouselPoseRef} visible={false}>
      <group ref={pointerPoseRef}>
        <primitive object={clonedScene} />
      </group>
    </group>
  );
}

interface FragranceArcGroupProps {
  animRef: React.MutableRefObject<HeroAnimationState>;
  reducedMotion: boolean;
  loadAdditional: boolean;
}

/**
 * Mounts the 6 additional original ORÉA perfume GLB models progressively after Hero load
 * (Signature is NEVER duplicated — it stays mounted in AnatomyBottle!).
 */
export function FragranceArcGroup({
  animRef,
  reducedMotion,
  loadAdditional,
}: FragranceArcGroupProps) {
  if (!loadAdditional) return null;

  const additional = PARFUM_COLLECTION.filter((p) => p.modelPath !== null);

  return (
    <group name="AdditionalFragranceGroup">
      {additional.map((def) => (
        <Suspense key={def.id} fallback={null}>
          <SingleArcParfum
            def={def}
            animRef={animRef}
            reducedMotion={reducedMotion}
          />
        </Suspense>
      ))}
    </group>
  );
}
