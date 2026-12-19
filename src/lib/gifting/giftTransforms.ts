import * as THREE from "three";

/**
 * Uniform presentation scale for the 30 ml gift-set bottles inside the
 * calibrated velvet cavities (3.16 x 1.58 x 0.62 box).
 * Preserves exact original bottle proportions without distortion.
 */
export const GIFT_BOTTLE_SCALE = 0.78;

/**
 * Exact hinge opening angle in degrees around local +X axis of Box_LidPivot.
 * Verified in Blender & Three.js Y-up export: -108° swings the lid up and back
 * cleanly behind the rear edge with zero bottle intersection.
 */
export const GIFT_LID_OPEN_ANGLE_DEG = -108;

export interface LidController {
  setProgress: (progress: number) => void;
  getProgress: () => number;
  closedQuaternion: THREE.Quaternion;
  openedQuaternion: THREE.Quaternion;
}

export function createLidController(
  pivot: THREE.Object3D,
  localAxis: THREE.Vector3 = new THREE.Vector3(1, 0, 0),
  signedAngleDegrees = GIFT_LID_OPEN_ANGLE_DEG
): LidController {
  const closed = pivot.quaternion.clone();

  const hingeRotation = new THREE.Quaternion().setFromAxisAngle(
    localAxis.clone().normalize(),
    THREE.MathUtils.degToRad(signedAngleDegrees)
  );

  const opened = closed.clone().multiply(hingeRotation);
  let currentProgress = 0;

  return {
    closedQuaternion: closed,
    openedQuaternion: opened,
    getProgress: () => currentProgress,
    setProgress(progress: number) {
      const t = THREE.MathUtils.clamp(progress, 0, 1);
      currentProgress = t;
      pivot.quaternion.slerpQuaternions(closed, opened, t);
    },
  };
}

/**
 * Converts a screen-space DOMRect (e.g. a clicked perfume thumbnail) into a
 * local 3D starting point inside `targetParent`, projected onto a plane
 * in front of the camera so the flying bottle visibly launches from the selector.
 */
export function projectNdcToParentLocal(
  ndcX: number,
  ndcY: number,
  camera: THREE.Camera,
  targetParent: THREE.Object3D,
  depthFromCamera = 3.2
): THREE.Vector3 {
  camera.updateMatrixWorld();
  targetParent.updateWorldMatrix(true, false);

  const rayOrigin = new THREE.Vector3();
  const rayDir = new THREE.Vector3(ndcX, ndcY, 0.5)
    .unproject(camera)
    .sub(camera.getWorldPosition(rayOrigin))
    .normalize();

  const worldPoint = rayOrigin.addScaledVector(rayDir, depthFromCamera);
  return targetParent.worldToLocal(worldPoint);
}
