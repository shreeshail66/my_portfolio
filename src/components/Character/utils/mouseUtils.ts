import * as THREE from 'three';

export const handleMouseMove = (
  event: MouseEvent,
  setMousePosition: (x: number, y: number) => void
) => {
  const mouseX = (event.clientX / window.innerWidth) * 2 - 1;
  const mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
  setMousePosition(mouseX, mouseY);
};

export const handleTouchMove = (
  event: TouchEvent,
  setMousePosition: (x: number, y: number) => void
) => {
  if (!event.touches[0]) return;
  const mouseX = (event.touches[0].clientX / window.innerWidth) * 2 - 1;
  const mouseY = -(event.touches[0].clientY / window.innerHeight) * 2 + 1;
  setMousePosition(mouseX, mouseY);
};

/**
 * Buttery frame-rate-independent damped head rotation tracking the visitor cursor.
 * Supports a smooth entrance lift offset from chin-down to straight-ahead looking.
 */
export const handleHeadRotation = (
  headBone: THREE.Object3D,
  mouseX: number,
  mouseY: number,
  delta: number,
  currentHead: { x: number; y: number },
  entrancePitchOffset = 0,
  trackingBlend = 1
) => {
  if (!headBone) return;

  if (window.scrollY < 320) {
    const targetY = THREE.MathUtils.clamp(mouseX * 0.36, -0.38, 0.38) * trackingBlend;
    const baseTargetX = THREE.MathUtils.clamp(-mouseY * 0.18 + 0.03, -0.18, 0.2);
    const targetX = THREE.MathUtils.lerp(0.03, baseTargetX, trackingBlend) + entrancePitchOffset;
    currentHead.y = THREE.MathUtils.damp(currentHead.y, targetY, 5.2, delta);
    currentHead.x = THREE.MathUtils.damp(currentHead.x, targetX, 5.2, delta);
    headBone.rotation.y = currentHead.y;
    headBone.rotation.x = currentHead.x;
  } else if (window.innerWidth > 1024) {
    currentHead.x = THREE.MathUtils.damp(currentHead.x, 0.05, 4.0, delta);
    currentHead.y = THREE.MathUtils.damp(currentHead.y, -0.12, 4.0, delta);
    headBone.rotation.x = currentHead.x;
    headBone.rotation.y = currentHead.y;
  }
};
