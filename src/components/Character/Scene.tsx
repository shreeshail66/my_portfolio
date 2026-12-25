import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import loadEncryptedCharacter, { type LoadedCharacterBundle } from './utils/character';
import setLighting from './utils/lighting';
import setAnimations from './utils/animationUtils';
import { handleHeadRotation, handleMouseMove, handleTouchMove } from './utils/mouseUtils';
import {
  applyCapTipImpulse,
  createInitialCapPhysicsState,
  stepCapPhysics,
} from '../../utils/capPhysics';

gsap.registerPlugin(ScrollTrigger);

interface SceneProps {
  onLoaded?: () => void;
  entered?: boolean;
  instant?: boolean;
}

export const Scene: React.FC<SceneProps> = ({
  onLoaded,
  entered = true,
  instant = false,
}) => {
  const canvasDiv = useRef<HTMLDivElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [capStateAttr, setCapStateAttr] = useState<'rest' | 'airborne'>('rest');
  const [tipCount, setTipCount] = useState(0);

  const physicsRef = useRef(createInitialCapPhysicsState());
  const onLoadedRef = useRef(onLoaded);
  const enteredRef = useRef(entered);
  const instantRef = useRef(instant);
  const liftStartRef = useRef<number | null>(instant ? 0 : null);
  const liftSettledRef = useRef(instant);

  useEffect(() => {
    onLoadedRef.current = onLoaded;
  }, [onLoaded]);

  useEffect(() => {
    enteredRef.current = entered;
    instantRef.current = instant;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (instant || prefersReduced) {
      liftStartRef.current = 0;
      liftSettledRef.current = true;
    } else if (entered && liftStartRef.current === null) {
      // Sync precisely with .hero-model-enter 1450ms opacity fade-in delay
      liftStartRef.current = performance.now() + 1450;
    }
  }, [entered, instant]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space' && window.scrollY < window.innerHeight * 0.65) {
        e.preventDefault();
        applyCapTipImpulse(physicsRef.current, 1.15);
        setTipCount((c) => c + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const container = canvasDiv.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const aspect = width / Math.max(1, height);

    const scene = new THREE.Scene();
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(14.5, aspect, 0.1, 1000);
    camera.position.set(0, 12.6, aspect < 0.85 ? 38.0 : 28.5);
    camera.lookAt(0, 12.1, 0);
    camera.zoom = aspect < 0.85 ? 1.02 : 1.06;
    camera.updateProjectionMatrix();

    const lighting = setLighting(scene);
    const clock = new THREE.Clock();

    let disposed = false;
    let frameId = 0;
    let bundle: LoadedCharacterBundle | null = null;
    let mixer: THREE.AnimationMixer | null = null;
    let triggerBrowRaise: ((active: boolean) => void) | null = null;
    let scrollTriggers: ScrollTrigger[] = [];

    const mouseTarget = { x: 0, y: 0 };
    const mouseSmooth = { x: 0, y: 0 };
    const HEAD_DOWN_OFFSET = 0.24;
    const NECK_DOWN_OFFSET = 0.12;
    const LIFT_DURATION_MS = 1800;
    const initialDown = !instantRef.current && !liftSettledRef.current;
    const currentHead = { x: initialDown ? 0.03 + HEAD_DOWN_OFFSET : 0.03, y: 0 };
    let neckRestX: number | null = null;
    const pointerNDC = new THREE.Vector2(99, 99);
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    let hoveringCap = false;
    let hoverVal = 0;
    let lastRay = 0;
    let lastAirborne = false;

    const onMouseMove = (event: MouseEvent) => {
      handleMouseMove(event, (x, y) => {
        mouseTarget.x = x;
        mouseTarget.y = y;
      });
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNDC.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onTouchMove = (event: TouchEvent) => {
      handleTouchMove(event, (x, y) => {
        mouseTarget.x = x;
        mouseTarget.y = y;
      });
    };

    const onClick = () => {
      if (hoveringCap) {
        applyCapTipImpulse(physicsRef.current, 1.2);
        setTipCount((c) => c + 1);
      }
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const a = w / Math.max(1, h);
      renderer.setSize(w, h);
      camera.aspect = a;
      camera.position.z = a < 0.85 ? 38.0 : 28.5;
      camera.zoom = a < 0.85 ? 1.02 : 1.06;
      camera.updateProjectionMatrix();
    };

    document.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('touchmove', onTouchMove, { passive: true });
    renderer.domElement.addEventListener('click', onClick);
    window.addEventListener('resize', onResize);

    loadEncryptedCharacter(renderer, scene, camera)
      .then((loadedBundle) => {
        if (disposed) {
          loadedBundle.capRig.dispose();
          URL.revokeObjectURL(loadedBundle.blobUrl);
          return;
        }
        bundle = loadedBundle;
        const anims = setAnimations(loadedBundle.gltf);
        mixer = anims.mixer;
        triggerBrowRaise = anims.triggerBrowRaise;

        lighting.turnOnLights();
        anims.startIntro();
        if (loadedBundle.neckBone) {
          neckRestX = loadedBundle.neckBone.rotation.x;
          if (!instantRef.current && !liftSettledRef.current) {
            loadedBundle.neckBone.rotation.x = neckRestX + NECK_DOWN_OFFSET;
          }
        }
        if (loadedBundle.headBone && !instantRef.current && !liftSettledRef.current) {
          loadedBundle.headBone.rotation.x = 0.03 + HEAD_DOWN_OFFSET;
        }
        setLoaded(true);
        // Compile shaders and paint the first 3D frame behind the preloader before signaling ready
        renderer.render(scene, camera);
        window.requestAnimationFrame(() => {
          if (!disposed) onLoadedRef.current?.();
        });

        const character = loadedBundle.gltf.scene;
        const { neckBone, monitor, screenLight } = loadedBundle;

        if (window.innerWidth > 1024) {
          const tl1 = gsap.timeline({
            scrollTrigger: {
              trigger: '#top-hero',
              start: 'top top',
              end: 'bottom top',
              scrub: 0.75,
              invalidateOnRefresh: true,
            },
          });
          tl1
            .fromTo(character.rotation, { y: 0 }, { y: 0.52, duration: 1 }, 0)
            .to(camera.position, { z: 26, y: 12.4 }, 0)
            .to('#character-stage-wrap', { x: '-31%', duration: 1 }, 0);

          const tl2 = gsap.timeline({
            scrollTrigger: {
              trigger: '#about',
              start: 'center 55%',
              end: 'bottom top',
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          });
          tl2
            .to(camera.position, { z: 66, y: 9.0, duration: 6, delay: 1, ease: 'power3.inOut' }, 0)
            .to('#character-stage-wrap', { x: '-22%', delay: 1, duration: 4 }, 0)
            .to(character.rotation, { y: 0.88, x: 0.04, delay: 2, duration: 3 }, 0);
          if (neckBone) {
            tl2.to(neckBone.rotation, { x: 0.14, delay: 1.5, duration: 3 }, 0);
          }
          if (monitor && monitor.material) {
            tl2.to(monitor.material as THREE.Material, { opacity: 1, duration: 0.8, delay: 2.5 }, 0);
          }
          if (screenLight && screenLight.material) {
            tl2.to(screenLight.material as THREE.Material, { opacity: 1, duration: 0.8, delay: 3.2 }, 0);
          }

          const tl3 = gsap.timeline({
            scrollTrigger: {
              trigger: '#what-i-do',
              start: 'top top',
              end: 'bottom top',
              scrub: 0.65,
              invalidateOnRefresh: true,
            },
          });
          tl3.to('#character-stage-wrap', { y: '-115%', opacity: 0, duration: 3, ease: 'none' }, 0);

          if (tl1.scrollTrigger) scrollTriggers.push(tl1.scrollTrigger);
          if (tl2.scrollTrigger) scrollTriggers.push(tl2.scrollTrigger);
          if (tl3.scrollTrigger) scrollTriggers.push(tl3.scrollTrigger);
        }
      })
      .catch((err) => {
        console.error('Unable to load 3D character model:', err);
        setErrorMsg('Unable to initialize the 3D character model in this browser.');
      });

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    };

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(0.05, clock.getDelta());
      const now = performance.now();

      // Smoothly damp pointer input for fluid head + cap tracking
      mouseSmooth.x = THREE.MathUtils.damp(mouseSmooth.x, mouseTarget.x, 6.0, delta);
      mouseSmooth.y = THREE.MathUtils.damp(mouseSmooth.y, mouseTarget.y, 6.0, delta);

      if (mixer) {
        mixer.update(delta);
      }

      if (bundle) {
        // Compute silky 0 -> 1 head & neck lift progress aligned with the 0% -> 100% opacity entrance
        const wasLifting = !liftSettledRef.current;
        let easedLift = 1;
        let justCompletedLift = false;
        if (wasLifting) {
          const liftStart = liftStartRef.current;
          if (liftStart === null || !enteredRef.current) {
            easedLift = 0;
          } else {
            const raw = THREE.MathUtils.clamp((now - liftStart) / LIFT_DURATION_MS, 0, 1);
            // Smooth balanced ease-in-out sine curve so the head lifts gracefully without snapping
            easedLift = 0.5 - Math.cos(raw * Math.PI) / 2;
            if (raw >= 1) {
              liftSettledRef.current = true;
              justCompletedLift = true;
            }
          }
        }

        const headOffset = (1 - easedLift) * HEAD_DOWN_OFFSET;
        const neckOffset = (1 - easedLift) * NECK_DOWN_OFFSET;
        if (bundle.neckBone && neckRestX !== null && window.scrollY < 320 && (wasLifting || justCompletedLift)) {
          bundle.neckBone.rotation.x = neckRestX + neckOffset;
        } else if (bundle.neckBone && neckRestX !== null && window.scrollY < 320 && neckOffset === 0) {
          bundle.neckBone.rotation.x = THREE.MathUtils.damp(
            bundle.neckBone.rotation.x,
            neckRestX,
            6.0,
            delta
          );
        }

        if (bundle.headBone) {
          if (wasLifting && window.scrollY < 320) {
            currentHead.x = 0.03 + headOffset;
            currentHead.y = THREE.MathUtils.lerp(
              0,
              THREE.MathUtils.clamp(mouseSmooth.x * 0.36, -0.38, 0.38),
              easedLift
            );
            bundle.headBone.rotation.x = currentHead.x;
            bundle.headBone.rotation.y = currentHead.y;
          } else {
            handleHeadRotation(
              bundle.headBone,
              mouseSmooth.x,
              mouseSmooth.y,
              delta,
              currentHead,
              headOffset,
              easedLift
            );
          }
        }
        container.parentElement?.setAttribute('data-head-lift', easedLift.toFixed(2));
        container.parentElement?.setAttribute('data-head-pitch', currentHead.x.toFixed(3));
        lighting.setPointLight(bundle.screenLight);

        if (now - lastRay > 100 && Math.abs(pointerNDC.x) <= 1 && Math.abs(pointerNDC.y) <= 1) {
          lastRay = now;
          raycaster.setFromCamera(pointerNDC, camera);
          const hits = raycaster.intersectObjects(bundle.capRig.hitMeshes, false);
          const isHit = hits.length > 0;
          if (isHit !== hoveringCap) {
            hoveringCap = isHit;
            renderer.domElement.style.cursor = isHit ? 'pointer' : 'default';
            triggerBrowRaise?.(isHit);
          }
        }

        hoverVal = THREE.MathUtils.damp(hoverVal, hoveringCap ? 1 : 0, 7, delta);

        const { speedMagnitude } = stepCapPhysics(
          physicsRef.current,
          {
            targetPointerX: mouseSmooth.x,
            targetPointerY: -mouseSmooth.y,
            dragOffsetYaw: 0,
            dragOffsetPitch: 0,
            scrollProgress: THREE.MathUtils.clamp(window.scrollY / Math.max(1, window.innerHeight), 0, 1),
            windStrength: 0.08,
          },
          delta
        );

        if (physicsRef.current.airborne !== lastAirborne) {
          lastAirborne = physicsRef.current.airborne;
          setCapStateAttr(physicsRef.current.airborne ? 'airborne' : 'rest');
        }

        const p = physicsRef.current;
        bundle.capMount.position.set(
          bundle.capRestPos.x + p.capSlideX.value * 0.35,
          bundle.capRestPos.y + p.capLift.value * 0.65,
          bundle.capRestPos.z
        );
        bundle.capMount.rotation.set(
          bundle.capRestRotX + p.capPitch.value * 0.72,
          p.capYaw.value * 0.68,
          p.capRoll.value * 0.68
        );

        bundle.capRig.uniforms.uTime.value = p.time;
        bundle.capRig.uniforms.uHover.value = hoverVal;
        bundle.capRig.uniforms.uVelocity.value = speedMagnitude;
        bundle.capRig.uniforms.uBrimFlex.value = p.brimFlex.value;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      scrollTriggers.forEach((t) => t.kill());
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('touchmove', onTouchMove);
      renderer.domElement.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
      if (bundle) {
        bundle.capRig.dispose();
        URL.revokeObjectURL(bundle.blobUrl);
      }
      scene.clear();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      id="character-stage-wrap"
      className="pointer-events-none fixed inset-0 z-[5] transition-opacity duration-500"
      data-testid="hero-3d-viewport"
      data-model-loaded={loaded ? 'true' : 'false'}
      data-cap-state={capStateAttr}
      data-tip-count={tipCount}
    >
      <div
        data-testid="hero-3d-entrance"
        className={`hero-model-enter ${entered ? 'hero-model-enter--entered' : ''} ${
          instant ? 'hero-instant' : ''
        } h-full w-full`}
      >
        <div
          ref={canvasDiv}
          className="pointer-events-auto h-full w-full"
          aria-label="Interactive 3D developer character wearing a shiny purple no-logo cap"
        />
      </div>

      {errorMsg && (
        <div className="pointer-events-none fixed inset-0 flex items-center justify-center p-6 text-center">
          <p className="rounded-xl border border-[#5B21B6]/50 bg-[#090414]/95 px-5 py-3 text-sm text-[#E9D5FF]">
            {errorMsg}
          </p>
        </div>
      )}
    </div>
  );
};

export default Scene;
