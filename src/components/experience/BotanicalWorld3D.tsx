"use client";

import React, { useMemo, useRef, Suspense } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { HeroAnimationState } from "@/components/hero/heroTypes";
import { PARFUM_COLLECTION } from "@/data/products/parfumCollection";
import { FRAGRANCE_WORLDS, NoteTier } from "@/data/products/fragranceWorlds";
import { smoothstep } from "./arcMath";

const PATHS = {
  blossom: "/models/ingredients/blossom.glb",
  petal: "/models/ingredients/petal.glb",
  leaf: "/models/ingredients/leaf.glb",
  wood: "/models/ingredients/wood.glb",
  "amber-crystal": "/models/ingredients/amber-crystal.glb",
  "pod-zest": "/models/ingredients/pod-zest.glb",
} as const;

interface BotanicalWorld3DProps {
  animRef: React.MutableRefObject<HeroAnimationState>;
  reducedMotion: boolean;
  loadBotanicals: boolean;
}

const PETAL_SEEDS = [
  { x: -1.9, y: 0.95, z: 0.75, sx: 0.52, rx: 0.4, ry: 0.8, layer: 1.0 },
  { x: 1.75, y: 0.72, z: 0.9, sx: 0.46, rx: -0.5, ry: 1.4, layer: 1.0 },
  { x: -1.45, y: -0.82, z: 0.55, sx: 0.44, rx: 0.7, ry: -0.6, layer: 0.6 },
  { x: 1.65, y: -0.92, z: 0.45, sx: 0.48, rx: -0.3, ry: 0.9, layer: 0.6 },
  { x: -2.35, y: 0.08, z: -0.55, sx: 0.42, rx: 0.2, ry: 2.1, layer: 0.35 },
  { x: 2.25, y: 0.22, z: -0.65, sx: 0.4, rx: -0.6, ry: -1.2, layer: 0.35 },
];

function BotanicalModelsInner({
  animRef,
  reducedMotion,
}: Omit<BotanicalWorld3DProps, "loadBotanicals">) {
  const { camera, size } = useThree();

  const blossomGltf = useGLTF(PATHS.blossom);
  const petalGltf = useGLTF(PATHS.petal);
  const leafGltf = useGLTF(PATHS.leaf);
  const woodGltf = useGLTF(PATHS.wood);
  const resinGltf = useGLTF(PATHS["amber-crystal"]);
  const zestGltf = useGLTF(PATHS["pod-zest"]);

  const rootRef = useRef<THREE.Group>(null);
  const topGrpRef = useRef<THREE.Group>(null);
  const heartGrpRef = useRef<THREE.Group>(null);
  const baseGrpRef = useRef<THREE.Group>(null);
  const petalRefs = useRef<(THREE.Group | null)[]>([]);

  const tmpVec = useMemo(() => new THREE.Vector3(), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  // Safe React 19 Strict Mode clones + shared reusable PBR materials
  const assets = useMemo(() => {
    const matPetal = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#FDFBF5"),
      roughness: 0.36,
      metalness: 0.0,
      clearcoat: 0.25,
      clearcoatRoughness: 0.35,
      side: THREE.DoubleSide,
    });
    const matCore = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#E4B248"),
      roughness: 0.45,
    });
    const matSinglePetal = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#FBF7EC"),
      roughness: 0.34,
      side: THREE.DoubleSide,
    });
    const matLeaf = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#5D7242"),
      roughness: 0.32,
      clearcoat: 0.35,
      side: THREE.DoubleSide,
    });
    const matWood = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#7B4E2B"),
      roughness: 0.72,
      metalness: 0.04,
    });
    const matResin = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#D98E2B"),
      roughness: 0.14,
      transmission: 0.76,
      thickness: 0.45,
      ior: 1.54,
      clearcoat: 0.85,
      envMapIntensity: 1.4,
    });
    const matZest = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#D9A436"),
      roughness: 0.4,
      side: THREE.DoubleSide,
    });

    const cloneWithMat = (
      src: THREE.Object3D,
      matA: THREE.Material,
      matB?: THREE.Material
    ) => {
      const c = src.clone(true);
      c.traverse((ch) => {
        if ((ch as THREE.Mesh).isMesh) {
          const m = ch as THREE.Mesh;
          if (matB && m.name.toLowerCase().includes("core")) {
            m.material = matB;
          } else {
            m.material = matA;
          }
        }
      });
      return c;
    };

    return {
      blossom: cloneWithMat(blossomGltf.scene, matPetal, matCore),
      leaf: cloneWithMat(leafGltf.scene, matLeaf),
      wood: cloneWithMat(woodGltf.scene, matWood),
      resin: cloneWithMat(resinGltf.scene, matResin),
      zest: cloneWithMat(zestGltf.scene, matZest),
      petals: PETAL_SEEDS.map(() => cloneWithMat(petalGltf.scene, matSinglePetal)),
      mats: { matPetal, matCore, matSinglePetal, matLeaf, matWood, matResin, matZest },
    };
  }, [
    blossomGltf.scene,
    petalGltf.scene,
    leafGltf.scene,
    woodGltf.scene,
    resinGltf.scene,
    zestGltf.scene,
  ]);

  useFrame((state, delta) => {
    const root = rootRef.current;
    if (!root) return;

    const st = animRef.current;
    const s4 = st.s4Progress;
    const s5 = st.s5Progress;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const isMobile = size.width < 768;

    // Botanical world emerges in Phase 06 (57% -> 72%) and glides outward cleanly in Section 05 Phase 01 (0% -> 15%)
    const worldIn = smoothstep(0.55, 0.70, s4) * (1 - smoothstep(0.0, 0.15, s5));
    root.visible = worldIn > 0.005;
    if (!root.visible) return;

    // Update botanical material colors smoothly to match the active fragrance world
    const def = PARFUM_COLLECTION[st.s4SelectedIndex] ?? PARFUM_COLLECTION[0];
    const cfg = FRAGRANCE_WORLDS[def.id];
    const lerpCol = (mat: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial, hex: string) => {
      tmpColor.set(hex);
      mat.color.lerp(tmpColor, 1 - Math.exp(-dt * 8));
    };
    lerpCol(assets.mats.matPetal, cfg.botanicalColors.blossomPetal);
    lerpCol(assets.mats.matCore, cfg.botanicalColors.blossomCore);
    lerpCol(assets.mats.matSinglePetal, cfg.botanicalColors.petalAccent);
    lerpCol(assets.mats.matLeaf, cfg.botanicalColors.leaf);
    lerpCol(assets.mats.matWood, cfg.botanicalColors.wood);
    lerpCol(assets.mats.matResin, cfg.botanicalColors.resin);
    lerpCol(assets.mats.matZest, cfg.botanicalColors.zest);

    // Phase 07 sequential note focus boosts (Top: 72-77%, Heart: 77-82%, Base: 82-86%)
    const beautyT = smoothstep(0.86, 0.95, s4);
    const spreadX = isMobile ? 0.62 : 1.0;
    const baseScale = isMobile ? 0.74 : 1.05;

    const px = !reducedMotion && !isMobile ? st.pointerX : 0;
    const py = !reducedMotion && !isMobile ? st.pointerY : 0;

    // 1. TOP NOTE botanical (upper-left arc -> beauty upper-left)
    if (topGrpRef.current) {
      const enter = smoothstep(0.56, 0.69, s4);
      const hov = st.hoveredNote === "top";
      const focusZ = smoothstep(0.71, 0.75, s4) * (1 - smoothstep(0.77, 0.81, s4)) * 0.42;
      const x = THREE.MathUtils.lerp(-3.4 * spreadX, (-1.38 + beautyT * 0.14) * spreadX, enter) + px * 0.12;
      const y = THREE.MathUtils.lerp(1.4, 0.68 - beautyT * 0.08, enter) - py * 0.08 + (reducedMotion ? 0 : Math.sin(t * 0.9) * 0.035);
      const z = THREE.MathUtils.lerp(-1.2, 0.28 + focusZ, enter);
      topGrpRef.current.position.set(x, y, z);
      topGrpRef.current.rotation.set(
        0.35 + (reducedMotion ? 0 : Math.sin(t * 0.5) * 0.08),
        s4 * 2.2 + (hov ? px * 0.35 : 0),
        0.25
      );
      const sc = baseScale * (0.4 + 0.6 * enter) * (hov ? 1.06 : 1.0);
      topGrpRef.current.scale.setScalar(sc);

      tmpVec.set(x, y, z).project(camera);
      st.noteAnchors.top = {
        x: (tmpVec.x * 0.5 + 0.5) * size.width,
        y: (-tmpVec.y * 0.5 + 0.5) * size.height,
        visible: tmpVec.z < 1 && enter > 0.4,
      };
    }

    // 2. HEART NOTE botanical (right sculptural blossom -> beauty right)
    if (heartGrpRef.current) {
      const enter = smoothstep(0.59, 0.72, s4);
      const hov = st.hoveredNote === "heart";
      const focusZ = smoothstep(0.76, 0.80, s4) * (1 - smoothstep(0.82, 0.86, s4)) * 0.42;
      const x = THREE.MathUtils.lerp(3.5 * spreadX, (1.42 - beautyT * 0.12) * spreadX, enter) + px * 0.16;
      const y = THREE.MathUtils.lerp(0.9, 0.18 + beautyT * 0.08, enter) - py * 0.1 + (reducedMotion ? 0 : Math.cos(t * 0.85) * 0.035);
      const z = THREE.MathUtils.lerp(-0.9, 0.36 + focusZ, enter);
      heartGrpRef.current.position.set(x, y, z);
      heartGrpRef.current.rotation.set(
        0.55 + (reducedMotion ? 0 : Math.cos(t * 0.45) * 0.07),
        -s4 * 1.9 + (hov ? px * 0.35 : 0),
        -0.18
      );
      const sc = baseScale * 1.15 * (0.4 + 0.6 * enter) * (hov ? 1.06 : 1.0);
      heartGrpRef.current.scale.setScalar(sc);

      tmpVec.set(x, y, z).project(camera);
      st.noteAnchors.heart = {
        x: (tmpVec.x * 0.5 + 0.5) * size.width,
        y: (-tmpVec.y * 0.5 + 0.5) * size.height,
        visible: tmpVec.z < 1 && enter > 0.4,
      };
    }

    // 3. BASE NOTE botanical (lower-left grounded resin/wood -> beauty lower-left)
    if (baseGrpRef.current) {
      const enter = smoothstep(0.62, 0.74, s4);
      const hov = st.hoveredNote === "base";
      const focusZ = smoothstep(0.81, 0.84, s4) * (1 - smoothstep(0.86, 0.90, s4)) * 0.42;
      const x = THREE.MathUtils.lerp(-2.6 * spreadX, (-1.28 + beautyT * 0.1) * spreadX, enter) + px * 0.08;
      const y = THREE.MathUtils.lerp(-1.9, -0.68 + beautyT * 0.06, enter) - py * 0.05 + (reducedMotion ? 0 : Math.sin(t * 0.7 + 1.2) * 0.025);
      const z = THREE.MathUtils.lerp(-1.1, 0.24 + focusZ, enter);
      baseGrpRef.current.position.set(x, y, z);
      baseGrpRef.current.rotation.set(
        0.25,
        s4 * 1.6 + (hov ? px * 0.35 : 0),
        -0.32
      );
      const sc = baseScale * 1.08 * (0.4 + 0.6 * enter) * (hov ? 1.06 : 1.0);
      baseGrpRef.current.scale.setScalar(sc);

      tmpVec.set(x, y, z).project(camera);
      st.noteAnchors.base = {
        x: (tmpVec.x * 0.5 + 0.5) * size.width,
        y: (-tmpVec.y * 0.5 + 0.5) * size.height,
        visible: tmpVec.z < 1 && enter > 0.4,
      };
    }

    // 4. Lightweight tumbling foreground/midground/background petals with layered parallax
    PETAL_SEEDS.forEach((seed, idx) => {
      const grp = petalRefs.current[idx];
      if (!grp) return;
      if (isMobile && idx >= 3) {
        grp.visible = false;
        return;
      }
      grp.visible = true;
      const enter = smoothstep(0.57 + idx * 0.015, 0.72 + idx * 0.015, s4);
      const parallaxGain = seed.layer * 0.22;
      grp.position.set(
        seed.x * spreadX * (1.5 - 0.5 * enter) + px * parallaxGain,
        seed.y + (1 - enter) * 0.5 - py * parallaxGain * 0.7 + (reducedMotion ? 0 : Math.sin(t * 0.8 + idx) * 0.045),
        seed.z
      );
      grp.rotation.set(
        seed.rx + (reducedMotion ? 0 : t * 0.22 + s4 * 1.5),
        seed.ry + (reducedMotion ? 0 : t * 0.28),
        idx * 0.7
      );
      grp.scale.setScalar(seed.sx * enter * (isMobile ? 0.78 : 1.0));
    });
  });

  const handleHover = (tier: NoteTier | null) => {
    animRef.current.hoveredNote = tier;
  };

  return (
    <group ref={rootRef} visible={false}>
      {/* Top Note Sculpted Botanical (Zest / Leaf / Crystal) */}
      <group
        ref={topGrpRef}
        onPointerOver={() => handleHover("top")}
        onPointerOut={() => handleHover(null)}
      >
        <primitive object={assets.zest} />
      </group>

      {/* Heart Note Sculpted Botanical (Multi-Petal Blossom + Leaf) */}
      <group
        ref={heartGrpRef}
        onPointerOver={() => handleHover("heart")}
        onPointerOut={() => handleHover(null)}
      >
        <primitive object={assets.blossom} />
        <group position={[0.26, -0.22, -0.08]} rotation={[0.3, 0.4, -0.6]} scale={0.75}>
          <primitive object={assets.leaf} />
        </group>
      </group>

      {/* Base Note Sculpted Botanical (Faceted Translucent Resin + Organic Wood) */}
      <group
        ref={baseGrpRef}
        onPointerOver={() => handleHover("base")}
        onPointerOut={() => handleHover(null)}
      >
        <primitive object={assets.resin} />
        <group position={[0.22, -0.14, -0.12]} rotation={[0.5, 0.8, 0.9]} scale={0.68}>
          <primitive object={assets.wood} />
        </group>
      </group>

      {/* Tumbling Layered Petals */}
      {assets.petals.map((petalObj, idx) => (
        <group
          key={idx}
          ref={(el) => {
            petalRefs.current[idx] = el;
          }}
        >
          <primitive object={petalObj} />
        </group>
      ))}
    </group>
  );
}

export function BotanicalWorld3D({
  animRef,
  reducedMotion,
  loadBotanicals,
}: BotanicalWorld3DProps) {
  if (!loadBotanicals) return null;
  return (
    <Suspense fallback={null}>
      <BotanicalModelsInner animRef={animRef} reducedMotion={reducedMotion} />
    </Suspense>
  );
}
