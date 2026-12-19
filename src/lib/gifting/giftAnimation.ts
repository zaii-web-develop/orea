import * as THREE from "three";
import gsap from "gsap";

export interface FlightOptions {
  lift?: number;
  duration?: number;
  startScale?: number;
  endScale?: number;
  reducedMotion?: boolean;
  onComplete?: () => void;
}

/**
 * Signature flying perfume choreography:
 * Smoothly lifts a 3D perfume bottle along a CubicBezierCurve3 that clears
 * the rigid ivory box wall, rotates smoothly toward the velvet slot orientation,
 * and descends precisely into the SlotAnchor resting transform.
 */
export function flyPerfumeToSlot(
  product: THREE.Object3D,
  slot: THREE.Object3D,
  options: FlightOptions = {}
): gsap.core.Tween {
  const {
    lift = 1.18,
    duration = 1.12,
    startScale,
    endScale,
    reducedMotion = false,
    onComplete,
  } = options;
  const parent = product.parent;

  if (!parent) {
    throw new Error("Perfume requires a parent transform");
  }

  parent.updateWorldMatrix(true, false);
  slot.updateWorldMatrix(true, false);
  product.updateWorldMatrix(true, false);

  const start = product.position.clone();
  const end = parent.worldToLocal(slot.getWorldPosition(new THREE.Vector3()));

  const startRotation = product.quaternion.clone();
  const parentRotation = parent.getWorldQuaternion(new THREE.Quaternion());
  const targetRotation = parentRotation
    .invert()
    .multiply(slot.getWorldQuaternion(new THREE.Quaternion()));

  if (reducedMotion) {
    product.position.copy(end);
    product.quaternion.copy(targetRotation);
    if (endScale !== undefined) product.scale.setScalar(endScale);
    return gsap.to({}, { duration: 0.01, onComplete });
  }

  // Up axis in box root local space (Three.js Y-up)
  const up = new THREE.Vector3(0, 1, 0);

  // Arc lifts gracefully above selection area and clears the rigid box front wall
  const controlA = start
    .clone()
    .lerp(end, 0.25)
    .addScaledVector(up, lift * 0.92);

  const controlB = end.clone().addScaledVector(up, lift);

  const curve = new THREE.CubicBezierCurve3(start, controlA, controlB, end);
  const progress = { value: 0 };

  return gsap.to(progress, {
    value: 1,
    duration,
    ease: "power2.inOut",
    onUpdate() {
      const t = progress.value;
      curve.getPoint(t, product.position);
      product.quaternion.slerpQuaternions(
        startRotation,
        targetRotation,
        THREE.MathUtils.smoothstep(t, 0.08, 0.88)
      );
      if (startScale !== undefined && endScale !== undefined) {
        product.scale.setScalar(
          THREE.MathUtils.lerp(
            startScale,
            endScale,
            THREE.MathUtils.smoothstep(t, 0, 0.55)
          )
        );
      }
    },
    onComplete() {
      product.position.copy(end);
      product.quaternion.copy(targetRotation);
      if (endScale !== undefined) product.scale.setScalar(endScale);
      onComplete?.();
    },
  });
}

/**
 * Controlled removal trajectory:
 * Lifts the bottle vertically clear of the velvet cavity walls, then glides
 * smoothly back toward the selection area before releasing the slot.
 */
export function returnPerfumeFromSlot(
  product: THREE.Object3D,
  targetLocalEnd: THREE.Vector3,
  options: FlightOptions = {}
): gsap.core.Tween {
  const { lift = 0.95, duration = 0.72, reducedMotion = false, onComplete } = options;

  if (reducedMotion) {
    const instant = gsap.to({}, { duration: 0.01, onComplete });
    return instant;
  }

  const start = product.position.clone();
  const startRotation = product.quaternion.clone();
  const uprightRotation = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(0, 0.25, 0)
  );

  const up = new THREE.Vector3(0, 1, 0);
  const controlA = start.clone().addScaledVector(up, lift);
  const controlB = start
    .clone()
    .lerp(targetLocalEnd, 0.72)
    .addScaledVector(up, lift * 0.65);

  const curve = new THREE.CubicBezierCurve3(
    start,
    controlA,
    controlB,
    targetLocalEnd
  );
  const progress = { value: 0 };
  const startScale = product.scale.x;

  return gsap.to(progress, {
    value: 1,
    duration,
    ease: "power2.inOut",
    onUpdate() {
      const t = progress.value;
      curve.getPoint(t, product.position);
      product.quaternion.slerpQuaternions(
        startRotation,
        uprightRotation,
        THREE.MathUtils.smoothstep(t, 0.1, 0.85)
      );
      const shrink = THREE.MathUtils.lerp(
        startScale,
        startScale * 0.55,
        THREE.MathUtils.smoothstep(t, 0.55, 1)
      );
      product.scale.setScalar(shrink);
    },
    onComplete() {
      onComplete?.();
    },
  });
}
