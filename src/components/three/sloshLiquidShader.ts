"use client";

import * as THREE from "three";

const SLOSH_VERTEX_SHADER = /* glsl */ `
  varying vec3 vRelWorld;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vec3 bottleCenter = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    vRelWorld = worldPos.xyz - bottleCenter;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const SLOSH_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uLiquidColor;
  uniform vec2 uWobble;
  uniform float uTime;
  uniform float uFillLevel;
  uniform float uBottleScale;
  uniform float uOpacity;

  varying vec3 vRelWorld;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;

  void main() {
    float safeScale = max(uBottleScale, 0.05);
    float sloshEnergy = clamp(length(uWobble) * 3.2, 0.0, 1.0);

    // Subtle traveling surface ripples driven by spring slosh energy
    float waveFreq = 22.0 / safeScale;
    float ripple = sin(vRelWorld.x * waveFreq + uTime * 5.6)
                 * cos(vRelWorld.z * waveFreq - uTime * 4.7)
                 * (0.0024 * safeScale)
                 * (0.18 + sloshEnergy * 0.82);

    // Dynamic world-space tilted sloshing plane
    float planeY = uFillLevel * safeScale
                 + vRelWorld.x * uWobble.x
                 + vRelWorld.z * uWobble.y
                 + ripple;

    float distFromPlane = vRelWorld.y - planeY;
    if (distFromPlane > 0.0) discard;

    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(vViewDir);
    if (!gl_FrontFacing) N = -N;

    float ndotv = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv, 2.3);

    // Studio key & fill light directions
    vec3 L1 = normalize(vec3(0.55, 0.72, 0.65));
    vec3 L2 = normalize(vec3(-0.65, 0.35, 0.55));
    float diff1 = max(dot(N, L1), 0.0);
    float diff2 = max(dot(N, L2), 0.0);

    // Specular studio sheen
    vec3 H1 = normalize(L1 + V);
    float spec = pow(max(dot(N, H1), 0.0), 42.0) * 0.48;

    // Delicate luminous meniscus ring where liquid meets the inner glass wall
    float meniscusBand = 1.0 - smoothstep(0.0, 0.0042 * safeScale, abs(distFromPlane));

    vec3 deepEdge = uLiquidColor * 0.38;
    vec3 luminousCore = uLiquidColor * 1.24 + vec3(0.05, 0.03, 0.02);

    vec3 finalCol;
    if (gl_FrontFacing) {
      // Liquid body: darker jewel-toned Fresnel edges, warm luminous center
      vec3 bodyCol = mix(luminousCore, deepEdge, fresnel * 0.78);
      bodyCol *= (0.72 + diff1 * 0.36 + diff2 * 0.18);
      // Bright meniscus line right along the sloshing rim
      vec3 meniscusGlow = mix(uLiquidColor * 1.45, vec3(1.0, 0.96, 0.90), 0.38);
      finalCol = mix(bodyCol, meniscusGlow, meniscusBand * 0.68) + vec3(spec);
    } else {
      // Exposed sloshing top surface (back-face of clipped cylinder): brighter with rim highlight
      vec3 topSurf = mix(uLiquidColor * 1.32, vec3(1.0, 0.95, 0.88), 0.24);
      vec3 topRim = mix(uLiquidColor * 1.55, vec3(1.0, 0.97, 0.92), 0.45);
      finalCol = mix(topSurf, topRim, meniscusBand * 0.72) + vec3(spec * 0.6);
    }

    gl_FragColor = vec4(finalCol, uOpacity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function createSloshLiquidMaterial(liquidHex: string): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: SLOSH_VERTEX_SHADER,
    fragmentShader: SLOSH_FRAGMENT_SHADER,
    side: THREE.DoubleSide,
    transparent: false,
    uniforms: {
      uLiquidColor: { value: new THREE.Color(liquidHex) },
      uWobble: { value: new THREE.Vector2(0, 0) },
      uTime: { value: 0 },
      // 0.015 in bottle-local meters (~78% interior height inside the 18.5cm flacon)
      uFillLevel: { value: 0.016 },
      uBottleScale: { value: 16.0 },
      uOpacity: { value: 1.0 },
    },
  });
}

/**
 * Damped spring-oscillator physics driving real-time liquid sloshing from
 * linear velocity (drag/scroll) and angular velocity (tilt/cursor rotation).
 */
export class LiquidSloshPhysics {
  private wobbleX = 0;
  private wobbleZ = 0;
  private velWobbleX = 0;
  private velWobbleZ = 0;

  private prevPos = new THREE.Vector3();
  private prevRotZ = 0;
  private prevRotY = 0;
  private initialized = false;

  /**
   * Injects a gentle external slosh impulse (e.g. when unsealing the cap).
   */
  public addImpulse(ix: number, iz: number) {
    this.velWobbleX = THREE.MathUtils.clamp(this.velWobbleX + ix, -3.5, 3.5);
    this.velWobbleZ = THREE.MathUtils.clamp(this.velWobbleZ + iz, -3.5, 3.5);
  }

  public update(
    worldPos: THREE.Vector3,
    rotZ: number,
    rotY: number,
    delta: number,
    elapsedTime: number,
    bottleScale: number,
    mat: THREE.ShaderMaterial | null
  ) {
    if (!mat) return;

    const dt = Math.min(Math.max(delta, 0.001), 0.05);

    if (!this.initialized) {
      this.prevPos.copy(worldPos);
      this.prevRotZ = rotZ;
      this.prevRotY = rotY;
      this.initialized = true;
    }

    // Track world-space linear velocity and angular velocity
    const velX = (worldPos.x - this.prevPos.x) / dt;
    const velY = (worldPos.y - this.prevPos.y) / dt;
    const rotVelZ = (rotZ - this.prevRotZ) / dt;
    const rotVelY = (rotY - this.prevRotY) / dt;

    this.prevPos.copy(worldPos);
    this.prevRotZ = rotZ;
    this.prevRotY = rotY;

    // Impulse forces from horizontal drag, vertical scroll, tilt, and Y-spin
    const impulseX = THREE.MathUtils.clamp(-velX * 0.045 - rotVelZ * 0.32, -1.8, 1.8);
    const impulseZ = THREE.MathUtils.clamp(velY * 0.025 + rotVelY * 0.16, -1.5, 1.5);

    // Damped spring-oscillator (stiffness = 14.0, damping ~ 0.92 per 60fps frame)
    const stiffness = 14.0;
    const dampingFactor = Math.pow(0.92, dt * 60);

    // Slight gravity-leveling equilibrium when bottle is tilted
    const targetEqX = THREE.MathUtils.clamp(Math.sin(rotZ) * 0.22, -0.25, 0.25);

    this.velWobbleX += (-(this.wobbleX - targetEqX) * stiffness + impulseX * 6.5) * dt;
    this.velWobbleZ += (-this.wobbleZ * stiffness + impulseZ * 6.5) * dt;

    this.velWobbleX *= dampingFactor;
    this.velWobbleZ *= dampingFactor;

    this.wobbleX = THREE.MathUtils.clamp(this.wobbleX + this.velWobbleX * dt, -0.48, 0.48);
    this.wobbleZ = THREE.MathUtils.clamp(this.wobbleZ + this.velWobbleZ * dt, -0.48, 0.48);

    // Feed shader uniforms
    mat.uniforms.uWobble.value.set(this.wobbleX, this.wobbleZ);
    mat.uniforms.uTime.value = elapsedTime;
    mat.uniforms.uBottleScale.value = bottleScale;
  }
}
