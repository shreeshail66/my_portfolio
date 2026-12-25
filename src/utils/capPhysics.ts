export type CapShaderMode = 'twill' | 'holo' | 'pulse' | 'carbon';

export interface SpringScalar {
  value: number;
  velocity: number;
}

export interface CapPhysicsState {
  headYaw: SpringScalar;
  headPitch: SpringScalar;
  headRoll: SpringScalar;
  capYaw: SpringScalar;
  capPitch: SpringScalar;
  capRoll: SpringScalar;
  capLift: SpringScalar;
  capSlideX: SpringScalar;
  brimFlex: SpringScalar;
  windPhase: number;
  blinkTimer: number;
  blinkAmount: number;
  time: number;
  airborne: boolean;
}

export interface CapPhysicsInput {
  targetPointerX: number; // -1..1
  targetPointerY: number; // -1..1
  dragOffsetYaw: number;
  dragOffsetPitch: number;
  scrollProgress: number; // 0..1
  windStrength: number; // 0..1
}

export function createInitialCapPhysicsState(): CapPhysicsState {
  return {
    headYaw: { value: 0, velocity: 0 },
    headPitch: { value: 0, velocity: 0 },
    headRoll: { value: 0, velocity: 0 },
    capYaw: { value: 0, velocity: 0 },
    capPitch: { value: 0, velocity: 0 },
    capRoll: { value: 0, velocity: 0 },
    capLift: { value: 0, velocity: 0 },
    capSlideX: { value: 0, velocity: 0 },
    brimFlex: { value: 0, velocity: 0 },
    windPhase: 0,
    blinkTimer: 2.6,
    blinkAmount: 0,
    time: 0,
    airborne: false,
  };
}

export function stepSpring(
  spring: SpringScalar,
  target: number,
  stiffness: number,
  damping: number,
  dt: number
): void {
  const displacement = spring.value - target;
  const accel = -stiffness * displacement - damping * spring.velocity;
  spring.velocity += accel * dt;
  spring.value += spring.velocity * dt;
}

export function applyCapTipImpulse(state: CapPhysicsState, strength = 1): void {
  const s = Math.max(0.25, Math.min(2.0, strength));
  // Upward pop with a charismatic front-right tip and brief lag twist
  state.capLift.velocity += 2.35 * s;
  state.capPitch.velocity -= 4.2 * s;
  state.capRoll.velocity += 2.4 * s;
  state.capYaw.velocity += 1.6 * s;
  state.brimFlex.velocity += 3.8 * s;
  // Subtle sympathetic head nod
  state.headPitch.velocity += 1.3 * s;
  state.headRoll.velocity -= 0.7 * s;
  state.airborne = true;
}

export function applyWindGustImpulse(state: CapPhysicsState, direction = 1): void {
  const dir = direction >= 0 ? 1 : -1;
  state.capSlideX.velocity += 0.9 * dir;
  state.capRoll.velocity -= 3.2 * dir;
  state.capYaw.velocity += 2.2 * dir;
  state.capLift.velocity += 0.65;
  state.brimFlex.velocity += 4.5;
  state.headRoll.velocity -= 0.65 * dir;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function stepCapPhysics(
  state: CapPhysicsState,
  input: CapPhysicsInput,
  rawDt: number
): { speedMagnitude: number; isSettled: boolean } {
  // Fixed maximum substep for numerical stability on slow frames or software WebGL
  const dt = clamp(rawDt, 0.001, 0.045);
  state.time += dt;
  state.windPhase += dt * (1.8 + input.windStrength * 3.8);

  const px = clamp(input.targetPointerX, -1, 1);
  const py = clamp(input.targetPointerY, -1, 1);
  const sp = clamp(input.scrollProgress, 0, 1);

  // Idle subtle breathing & micro-sway
  const idleYaw = Math.sin(state.time * 0.55) * 0.035;
  const idlePitch = Math.cos(state.time * 0.72) * 0.02;
  const windWave =
    (Math.sin(state.windPhase) * 0.6 + Math.sin(state.windPhase * 2.3 + 1.1) * 0.4) *
    input.windStrength;

  // Target head pose tracks pointer + manual drag + gentle scroll look
  const targetHeadYaw = clamp(px * 0.42 + input.dragOffsetYaw + idleYaw + sp * 0.22, -0.95, 0.95);
  const targetHeadPitch = clamp(-py * 0.22 + input.dragOffsetPitch + idlePitch + sp * 0.08, -0.5, 0.45);
  const targetHeadRoll = clamp(-px * 0.085 - input.dragOffsetYaw * 0.08, -0.26, 0.26);

  stepSpring(state.headYaw, targetHeadYaw, 52, 11.5, dt);
  stepSpring(state.headPitch, targetHeadPitch, 48, 11.0, dt);
  stepSpring(state.headRoll, targetHeadRoll, 44, 10.5, dt);

  // Secondary physics: the cap follows the head with elastic lag & overshoot
  const capLagYaw = state.headYaw.velocity * 0.055;
  const capLagPitch = state.headPitch.velocity * 0.048;
  const capLagRoll = state.headRoll.velocity * 0.06;

  stepSpring(state.capYaw, -capLagYaw + windWave * 0.035, 78, 8.2, dt);
  stepSpring(state.capPitch, -capLagPitch - Math.abs(windWave) * 0.015, 85, 8.6, dt);
  stepSpring(state.capRoll, -capLagRoll + windWave * 0.04, 72, 7.8, dt);

  // Vertical lift spring clamped firmly against head crown floor (no clipping inside skull!)
  stepSpring(state.capLift, Math.max(0, windWave * 0.004), 92, 9.4, dt);
  if (state.capLift.value < 0) {
    state.capLift.value = 0;
    if (state.capLift.velocity < 0) {
      // Soft fabric thud bounce damping
      state.capLift.velocity *= -0.18;
      state.brimFlex.velocity -= 1.2;
    }
  }
  state.capLift.value = Math.min(state.capLift.value, 0.55);

  stepSpring(state.capSlideX, windWave * 0.012, 95, 10.5, dt);

  // Brim cloth micro-flex driven by angular speed and lift velocity
  const brimTarget =
    clamp(state.capLift.velocity * 0.08 + windWave * 0.055 + state.capPitch.velocity * 0.025, -0.35, 0.35);
  stepSpring(state.brimFlex, brimTarget, 110, 8.5, dt);

  // Periodic natural eye blink
  state.blinkTimer -= dt;
  if (state.blinkTimer <= 0) {
    state.blinkTimer = 2.8 + ((Math.sin(state.time * 12.7) * 0.5 + 0.5) * 2.6);
  }
  if (state.blinkTimer < 0.16) {
    const t = state.blinkTimer / 0.16;
    state.blinkAmount = Math.sin(t * Math.PI);
  } else {
    state.blinkAmount = 0;
  }

  state.airborne = state.capLift.value > 0.035 || Math.abs(state.capLift.velocity) > 0.12;

  const speedMagnitude = Math.min(
    1.5,
    Math.abs(state.capYaw.velocity) * 0.25 +
      Math.abs(state.capPitch.velocity) * 0.25 +
      Math.abs(state.capLift.velocity) * 0.45 +
      Math.abs(state.headYaw.velocity) * 0.15
  );

  const isSettled =
    !state.airborne &&
    speedMagnitude < 0.01 &&
    Math.abs(state.capYaw.value) < 0.002 &&
    Math.abs(state.capPitch.value) < 0.002;

  return { speedMagnitude, isSettled };
}
