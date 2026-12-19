"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { HeroAnimationState } from "@/components/hero/heroTypes";
import { PARFUM_COLLECTION } from "@/data/products/parfumCollection";
import { FRAGRANCE_WORLDS } from "@/data/products/fragranceWorlds";
import { smoothstep } from "./arcMath";

interface FragranceSprayProps {
  animRef: React.MutableRefObject<HeroAnimationState>;
  reducedMotion: boolean;
}

const VERT = /* glsl */ `
  attribute vec3 aVel;
  attribute float aSeed;
  attribute float aSize;
  attribute float aDelay;

  uniform float uSprayAge;
  uniform float uPixelRatio;
  uniform float uMistFade;

  varying float vAlpha;
  varying float vSeed;

  void main() {
    float age = max(0.0, uSprayAge - aDelay);
    // Physically motivated aerodynamic drag deceleration: x(t) = v0 * (1 - exp(-k*t)) / k
    float drag = 2.6;
    float travel = (1.0 - exp(-age * drag)) / drag;

    // Gentle seeded turbulence + upward micro-buoyancy
    float turbX = sin(aSeed * 43.1 + age * 3.8) * 0.14 * age * age;
    float turbY = cos(aSeed * 29.7 + age * 3.1) * 0.11 * age * age + 0.06 * age;
    float turbZ = sin(aSeed * 19.3 + age * 4.2) * 0.12 * age * age;

    vec3 pos = aVel * travel + vec3(turbX, turbY, turbZ);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float isAlive = step(0.001, age);
    float fadeIn = smoothstep(0.0, 0.08, age);
    float fadeOut = 1.0 - smoothstep(0.65, 1.25, age);
    vAlpha = isAlive * fadeIn * fadeOut * uMistFade;
    vSeed = aSeed;

    float sizeAtten = (aSize * (1.0 + age * 1.45)) * uPixelRatio * (38.0 / max(0.5, -mvPos.z));
    gl_PointSize = clamp(sizeAtten, 1.5, 42.0);
  }
`;

const FRAG = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  varying float vSeed;

  void main() {
    if (vAlpha <= 0.005) discard;
    vec2 uv = gl_PointCoord - 0.5;
    float r = length(uv);
    if (r > 0.5) discard;

    // Microscopic refractive droplet: bright specular core + soft translucent halo
    float core = smoothstep(0.5, 0.08, r);
    float glint = smoothstep(0.24, 0.0, length(uv - vec2(-0.11, 0.12)));
    vec3 col = mix(uColor, vec3(1.0, 0.99, 0.97), glint * 0.72 + core * 0.25);
    float alpha = core * core * vAlpha * (0.42 + 0.35 * fract(vSeed * 17.3));
    gl_FragColor = vec4(col, alpha);
  }
`;

/**
 * Deterministic GPU Shader Particle System emitting microscopic fragrance droplets
 * directly from the physical Spray_Emitter nozzle aperture (Phase 04-05: 36% -> 62% of Section 04).
 * 100% scroll-linked and deterministically reversible on upward scroll.
 */
export function FragranceSpray({ animRef, reducedMotion }: FragranceSprayProps) {
  const { gl, size, camera } = useThree();
  const pointsRef = useRef<THREE.Points>(null);

  const count = size.width < 768 ? 650 : 2400;

  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const sizes = new Float32Array(count);
    const delays = new Float32Array(count);

    // Deterministic LCG seeded PRNG
    let s = 918273;
    const rand = () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };

    for (let i = 0; i < count; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 0;

      // Conical spray jet forward (+Z toward camera) with subtle upward fan
      const coneAngle = Math.pow(rand(), 0.7) * 0.56;
      const phi = rand() * Math.PI * 2;
      const speed = 1.65 + rand() * 3.1;

      velocities[i * 3] = Math.sin(coneAngle) * Math.cos(phi) * speed;
      velocities[i * 3 + 1] = Math.sin(coneAngle) * Math.sin(phi) * speed + 0.24;
      velocities[i * 3 + 2] = Math.cos(coneAngle) * speed;

      seeds[i] = rand();
      sizes[i] = 0.55 + Math.pow(rand(), 2.2) * 2.4;
      delays[i] = rand() * 0.34;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aVel", new THREE.BufferAttribute(velocities, 3));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aDelay", new THREE.BufferAttribute(delays, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: {
        uSprayAge: { value: 0 },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
        uMistFade: { value: 0 },
        uColor: { value: new THREE.Color("#F5D79A") },
      },
    });

    return { geometry: geo, material: mat };
  }, [count, gl]);

  const tmpColor = useMemo(() => new THREE.Color(), []);
  const tmpProj = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const pts = pointsRef.current;
    if (!pts) return;
    const st = animRef.current;
    const s4 = st.s4Progress;
    const dt = Math.min(delta, 0.05);

    // Project live nozzle world position to screen space while cap is open (for interactive spray leader line)
    if (s4 >= 0.26 && s4 <= 0.85) {
      tmpProj
        .set(
          st.sprayEmitterWorld[0],
          st.sprayEmitterWorld[1],
          st.sprayEmitterWorld[2]
        )
        .project(camera);
      st.sprayNozzleScreen = {
        x: (tmpProj.x * 0.5 + 0.5) * size.width,
        y: (-tmpProj.y * 0.5 + 0.5) * size.height,
        visible: tmpProj.z < 1,
      };
    } else {
      st.sprayNozzleScreen.visible = false;
    }

    // Advance interactive spray burst age cleanly when active
    if (st.manualSprayBurstAge >= 0) {
      st.manualSprayBurstAge += dt;
      if (st.manualSprayBurstAge > 1.45 || s4 < 0.2 || s4 > 0.9) {
        st.manualSprayBurstAge = -1;
      }
    }

    // Automatic scroll-linked spray (Phase 04-05: 36% -> 62%) OR manual interactive burst
    const sprayIn = smoothstep(0.36, 0.4, s4);
    const sprayOut = 1 - smoothstep(0.55, 0.64, s4);
    const scrollVis = reducedMotion ? 0 : sprayIn * sprayOut;

    const manualActive = !reducedMotion && st.manualSprayBurstAge >= 0;
    const manualVis = manualActive
      ? smoothstep(0.0, 0.06, st.manualSprayBurstAge) *
        (1 - smoothstep(0.95, 1.42, st.manualSprayBurstAge))
      : 0;

    const vis = Math.max(scrollVis, manualVis);
    pts.visible = vis > 0.005;
    if (!pts.visible) return;

    // Anchor directly at the selected bottle's live physical Spray_Emitter world coordinate
    pts.position.set(
      st.sprayEmitterWorld[0],
      st.sprayEmitterWorld[1],
      st.sprayEmitterWorld[2]
    );

    const def = PARFUM_COLLECTION[st.s4SelectedIndex] ?? PARFUM_COLLECTION[0];
    const worldCfg = FRAGRANCE_WORLDS[def.id];
    tmpColor.set(worldCfg.mistColor);
    material.uniforms.uColor.value.copy(tmpColor);
    material.uniforms.uSprayAge.value = manualActive
      ? st.manualSprayBurstAge * 1.15
      : Math.max(0, (s4 - 0.36) * 4.4);
    material.uniforms.uMistFade.value = vis;
    material.uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2);
  });

  return <points ref={pointsRef} geometry={geometry} material={material} visible={false} frustumCulled={false} />;
}
