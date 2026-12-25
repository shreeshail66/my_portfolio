import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialCapPhysicsState,
  applyCapTipImpulse,
  applyWindGustImpulse,
  stepCapPhysics,
} from './capPhysics';

test('initial cap physics state rests cleanly on head', () => {
  const state = createInitialCapPhysicsState();
  assert.equal(state.capLift.value, 0);
  assert.equal(state.airborne, false);
  assert.equal(state.headYaw.value, 0);
});

test('cap tip impulse lifts cap airborne and settles smoothly back to zero without clipping', () => {
  const state = createInitialCapPhysicsState();
  applyCapTipImpulse(state, 1.2);
  assert.equal(state.airborne, true);
  assert.ok(state.capLift.velocity > 0);

  let maxLift = 0;
  for (let i = 0; i < 40; i++) {
    stepCapPhysics(
      state,
      {
        targetPointerX: 0,
        targetPointerY: 0,
        dragOffsetYaw: 0,
        dragOffsetPitch: 0,
        scrollProgress: 0,
        windStrength: 0,
      },
      0.016
    );
    maxLift = Math.max(maxLift, state.capLift.value);
    assert.ok(state.capLift.value >= 0, 'cap must never penetrate downward into skull');
    assert.ok(state.capLift.value <= 0.55, 'cap lift must stay bounded');
  }
  assert.ok(maxLift > 0.08, 'cap should visibly lift during tip impulse');

  // Settle over extended time
  for (let i = 0; i < 240; i++) {
    stepCapPhysics(
      state,
      {
        targetPointerX: 0,
        targetPointerY: 0,
        dragOffsetYaw: 0,
        dragOffsetPitch: 0,
        scrollProgress: 0,
        windStrength: 0,
      },
      0.016
    );
  }
  assert.ok(state.capLift.value < 0.01, 'cap should return to rest on crown');
  assert.equal(state.airborne, false);
});

test('head tracks pointer direction with bounded rotation and secondary cap lag', () => {
  const state = createInitialCapPhysicsState();
  for (let i = 0; i < 60; i++) {
    stepCapPhysics(
      state,
      {
        targetPointerX: 1,
        targetPointerY: -0.5,
        dragOffsetYaw: 0,
        dragOffsetPitch: 0,
        scrollProgress: 0,
        windStrength: 0,
      },
      0.016
    );
  }
  assert.ok(state.headYaw.value > 0.3, 'head should turn toward positive X pointer');
  assert.ok(state.headYaw.value <= 0.95, 'head yaw remains clamped');
  assert.ok(state.headPitch.value > 0.05, 'head should pitch upward when pointer Y is negative');
});

test('wind gust impulse deflects cap laterally and triggers brim flex', () => {
  const state = createInitialCapPhysicsState();
  applyWindGustImpulse(state, 1);
  stepCapPhysics(
    state,
    {
      targetPointerX: 0,
      targetPointerY: 0,
      dragOffsetYaw: 0,
      dragOffsetPitch: 0,
      scrollProgress: 0,
      windStrength: 0.4,
    },
    0.02
  );
  assert.ok(Math.abs(state.capSlideX.value) > 0);
  assert.ok(Math.abs(state.brimFlex.velocity) > 0);
});
