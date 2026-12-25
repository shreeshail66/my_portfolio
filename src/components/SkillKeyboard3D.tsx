import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { FileText, Hand } from 'lucide-react';
import type { TechTile } from '../data/portfolioData';
import { buildKeyboardChassis, KEYBOARD_KIT } from '../three/keyboardGeometry';
import { playKeyClickSound, preloadKeyClickSound } from '../utils/keyboardSound';
import { MaskHeading } from './MaskHeading';

interface SkillKeyboard3DProps {
  items: TechTile[];
  onOpenResume: () => void;
}

const KEYCAP_PALETTE: Record<string, string> = {
  python: '#31205E',
  javascript: '#3B2866',
  html: '#361B58',
  css: '#261C58',
  mv3: '#4B2386',
  streamlit: '#3E1B5E',
  sklearn: '#2F2168',
  pdfplumber: '#56249B',
  git: '#341A55',
  github: '#24143F',
  vscode: '#222159',
  pytest: '#2B2259',
  dbms: '#281648',
  os: '#331D5B',
  cn: '#2C1B55',
  oop: '#43207C',
};

const KEY_SHORTCUTS = [
  '1', '2', '3', '4',
  'Q', 'W', 'E', 'R',
  'A', 'S', 'D', 'F',
  'Z', 'X', 'C', 'V',
];

function rasterizeSvgToTexture(
  url: string,
  anisotropy: number
): Promise<THREE.Texture | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const size = 512;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(null);
        return;
      }
      ctx.clearRect(0, 0, size, size);

      const natW = img.naturalWidth || img.width || size;
      const natH = img.naturalHeight || img.height || size;
      const maxDim = size * 0.78;
      const scale = Math.min(maxDim / natW, maxDim / natH);
      const drawW = natW * scale;
      const drawH = natH * scale;
      const dx = (size - drawW) / 2;
      const dy = (size - drawH) / 2;

      ctx.drawImage(img, dx, dy, drawW, drawH);

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = anisotropy;
      tex.needsUpdate = true;
      resolve(tex);
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function isSoftwareRenderer(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (!dbg) return false;
    const rendererStr = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|Software|Subzero/i.test(rendererStr);
  } catch {
    return false;
  }
}

interface KeyRecord {
  index: number;
  skill: TechTile;
  hitMesh: THREE.Mesh;
  motionGroup: THREE.Group;
  material: THREE.MeshPhysicalMaterial;
  logoMaterial: THREE.MeshBasicMaterial | null;
  baseColor: THREE.Color;
  glowColor: THREE.Color;
  currentY: number;
  velocityY: number;
  pressed: boolean;
  pressTimer: number;
}

export const SkillKeyboard3D: React.FC<SkillKeyboard3DProps> = ({
  items,
  onOpenResume,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);

  const selectedRef = useRef<number>(0);
  const hoveredRef = useRef<number | null>(null);
  const keysRef = useRef<KeyRecord[]>([]);

  selectedRef.current = selectedIndex;
  hoveredRef.current = hoveredIndex;

  const activeIndex = hoveredIndex !== null ? hoveredIndex : selectedIndex;
  const activeSkill = items[activeIndex] ?? items[0];

  const triggerKeyPress = (index: number) => {
    const rec = keysRef.current[index];
    if (!rec) return;
    setSelectedIndex(index);
    rec.pressed = true;
    rec.pressTimer = 0.22;
    rec.velocityY -= 2.4;
    playKeyClickSound(index);
  };

  useEffect(() => {
    preloadKeyClickSound();
    const host = canvasHostRef.current;
    const sectionEl = containerRef.current;
    if (!host || !sectionEl) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const width = Math.max(host.clientWidth, 320);
    const height = Math.max(host.clientHeight, 360);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    const softwareGl = isSoftwareRenderer(renderer.getContext());
    renderer.setPixelRatio(softwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !softwareGl;
    if (!softwareGl) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    host.innerHTML = '';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
    camera.position.set(-3.75, 5.45, 6.2);
    camera.lookAt(0, -0.04, 0.04);

    // Balanced studio + royal-violet rim lighting
    const hemi = new THREE.HemisphereLight(0xf3e8ff, 0x120628, 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.55);
    keyLight.position.set(-5.5, 9, 4.5);
    if (!softwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 25;
      keyLight.shadow.camera.left = -6;
      keyLight.shadow.camera.right = 6;
      keyLight.shadow.camera.top = 6;
      keyLight.shadow.camera.bottom = -6;
      keyLight.shadow.bias = -0.0004;
    }
    scene.add(keyLight);

    const violetRim = new THREE.DirectionalLight(0xa855f7, 2.15);
    violetRim.position.set(6.5, 5.2, -5.0);
    scene.add(violetRim);

    const frontFill = new THREE.DirectionalLight(0xc4b5fd, 0.9);
    frontFill.position.set(2.5, 4.0, 6.5);
    scene.add(frontFill);

    const wellGlow = new THREE.PointLight(0x8b5cf6, 6.5, 10, 1.8);
    wellGlow.position.set(0, 0.95, 0);
    scene.add(wellGlow);

    // Root rotation & float groups
    const boardPivot = new THREE.Group();
    boardPivot.rotation.set(0.06, -0.18, 0);
    scene.add(boardPivot);

    const cols = 4;
    const rows = Math.ceil(items.length / cols);

    const chassis = buildKeyboardChassis(cols, rows);
    const keyboardCenterY = (KEYBOARD_KIT.keyY + KEYBOARD_KIT.keyTop) / 2;
    const layoutGroup = new THREE.Group();
    layoutGroup.position.set(0, -keyboardCenterY, 0);
    boardPivot.add(layoutGroup);

    // Matte obsidian-violet aluminum case shell
    const caseMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x120a24,
      roughness: 0.42,
      metalness: 0.42,
      clearcoat: 0.25,
      clearcoatRoughness: 0.35,
    });
    const shellMesh = new THREE.Mesh(chassis.shellGeometry, caseMaterial);
    shellMesh.receiveShadow = !softwareGl;
    shellMesh.castShadow = !softwareGl;
    layoutGroup.add(shellMesh);

    // Recessed deep switch plate
    const plateMaterial = new THREE.MeshStandardMaterial({
      color: 0x070312,
      roughness: 0.85,
      metalness: 0.25,
      emissive: 0x2e1065,
      emissiveIntensity: 0.42,
    });
    const plateMesh = new THREE.Mesh(chassis.plateGeometry, plateMaterial);
    plateMesh.receiveShadow = !softwareGl;
    layoutGroup.add(plateMesh);

    // Glowing violet inner bevel trim (zero z-fighting)
    const trimMaterial = new THREE.MeshStandardMaterial({
      color: 0xa78bfa,
      emissive: 0x7c3aed,
      emissiveIntensity: 0.72,
      roughness: 0.3,
      metalness: 0.55,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const trimMesh = new THREE.Mesh(chassis.accentStrip, trimMaterial);
    layoutGroup.add(trimMesh);

    // Soft feathered radial-gradient violet floor glow beneath the keyboard
    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = 256;
    glowCanvas.height = 256;
    const gctx = glowCanvas.getContext('2d');
    if (gctx) {
      const grad = gctx.createRadialGradient(128, 128, 12, 128, 128, 128);
      grad.addColorStop(0, 'rgba(139, 92, 246, 0.42)');
      grad.addColorStop(0.45, 'rgba(124, 58, 237, 0.18)');
      grad.addColorStop(0.75, 'rgba(88, 28, 135, 0.05)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      gctx.fillStyle = grad;
      gctx.fillRect(0, 0, 256, 256);
    }
    const glowTexture = new THREE.CanvasTexture(glowCanvas);
    glowTexture.colorSpace = THREE.SRGBColorSpace;

    const haloGeo = new THREE.PlaneGeometry(9.6, 9.6);
    haloGeo.rotateX(-Math.PI / 2);
    const haloMat = new THREE.MeshBasicMaterial({
      map: glowTexture,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    haloMesh.position.y = -0.22;
    layoutGroup.add(haloMesh);

    const texturesToDispose: THREE.Texture[] = [glowTexture];
    const geometriesToDispose: THREE.BufferGeometry[] = [
      chassis.shellGeometry,
      chassis.plateGeometry,
      chassis.accentStrip,
      haloGeo,
    ];
    const materialsToDispose: THREE.Material[] = [
      caseMaterial,
      plateMaterial,
      trimMaterial,
      haloMat,
    ];

    let disposed = false;
    let isVisible = true;
    let keyRecords: KeyRecord[] = [];
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(99, 99);

    // Smooth orbit/tilt state
    let targetRotX = 0.06;
    let targetRotY = -0.18;
    let curRotX = targetRotX;
    let curRotY = targetRotY;
    let isDragging = false;
    let dragMoved = false;
    let lastPtrX = 0;
    let lastPtrY = 0;

    const loader = new GLTFLoader();
    const anisotropy = softwareGl ? 1 : Math.min(4, renderer.capabilities.getMaxAnisotropy());

    loader.load(
      '/assets/keyboard/keycaps.glb',
      (gltf) => {
        if (disposed) return;

        let keycapGeo: THREE.BufferGeometry | null = null;
        gltf.scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh && obj.name === 'keycap') {
            keycapGeo = obj.geometry.clone();
          }
        });
        // Fallback if GLB node naming differs
        if (!keycapGeo) {
          gltf.scene.traverse((obj) => {
            if (!keycapGeo && obj instanceof THREE.Mesh) {
              keycapGeo = obj.geometry.clone();
            }
          });
        }
        if (!keycapGeo) return;

        geometriesToDispose.push(keycapGeo);

        const logoGeo = new THREE.PlaneGeometry(0.56, 0.56);
        geometriesToDispose.push(logoGeo);

        keyRecords = items.map((skill, index) => {
          const col = index % cols;
          const row = Math.floor(index / cols);

          const slotGroup = new THREE.Group();
          slotGroup.position.set(
            (col - (cols - 1) / 2) * KEYBOARD_KIT.pitch,
            KEYBOARD_KIT.keyY,
            (row - (rows - 1) / 2) * KEYBOARD_KIT.pitch
          );
          layoutGroup.add(slotGroup);

          const motionGroup = new THREE.Group();
          slotGroup.add(motionGroup);

          const hex = KEYCAP_PALETTE[skill.id] ?? '#2D1A54';
          const baseColor = new THREE.Color(hex);
          const glowColor = new THREE.Color('#7C3AED');

          const capMat = new THREE.MeshPhysicalMaterial({
            color: baseColor.clone(),
            roughness: 0.3,
            metalness: 0.14,
            clearcoat: 0.32,
            clearcoatRoughness: 0.28,
            emissive: new THREE.Color('#000000'),
            emissiveIntensity: 0,
          });
          materialsToDispose.push(capMat);

          const capMesh = new THREE.Mesh(keycapGeo!, capMat);
          capMesh.userData.keyIndex = index;
          capMesh.castShadow = !softwareGl;
          capMesh.receiveShadow = !softwareGl;
          motionGroup.add(capMesh);

          const logoMat = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.96,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -1,
            polygonOffsetUnits: -1,
          });
          materialsToDispose.push(logoMat);

          const logoMesh = new THREE.Mesh(logoGeo, logoMat);
          logoMesh.position.set(0, KEYBOARD_KIT.logoY, 0);
          logoMesh.rotation.x = -Math.PI / 2;
          logoMesh.userData.keyIndex = index;
          motionGroup.add(logoMesh);

          // Load crisp SVG texture onto keycap top
          rasterizeSvgToTexture(skill.icon, anisotropy).then((tex) => {
            if (disposed || !tex) return;
            texturesToDispose.push(tex);
            logoMat.map = tex;
            logoMat.needsUpdate = true;
          });

          return {
            index,
            skill,
            hitMesh: capMesh,
            motionGroup,
            material: capMat,
            logoMaterial: logoMat,
            baseColor,
            glowColor,
            currentY: 0,
            velocityY: 0,
            pressed: false,
            pressTimer: 0,
          };
        });

        keysRef.current = keyRecords;
        setLoaded(true);
      },
      undefined,
      (err) => {
        console.error('Failed to load keycaps.glb:', err);
      }
    );

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const pickKeyIndex = (): number | null => {
      if (!keyRecords.length) return null;
      raycaster.setFromCamera(pointerNdc, camera);
      const targets = keyRecords.map((k) => k.hitMesh);
      const hits = raycaster.intersectObjects(targets, false);
      if (hits.length === 0) return null;
      const idx = hits[0].object.userData.keyIndex;
      return typeof idx === 'number' ? idx : null;
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragMoved = false;
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;
      updatePointer(e);
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e);
      if (isDragging) {
        const dx = e.clientX - lastPtrX;
        const dy = e.clientY - lastPtrY;
        if (Math.abs(dx) + Math.abs(dy) > 3) dragMoved = true;
        lastPtrX = e.clientX;
        lastPtrY = e.clientY;
        targetRotY = THREE.MathUtils.clamp(targetRotY + dx * 0.006, -0.72, 0.52);
        targetRotX = THREE.MathUtils.clamp(targetRotX + dy * 0.005, -0.18, 0.34);
        renderer.domElement.style.cursor = 'grabbing';
        return;
      }

      const idx = pickKeyIndex();
      if (idx !== hoveredRef.current) {
        setHoveredIndex(idx);
      }
      renderer.domElement.style.cursor = idx !== null ? 'pointer' : 'grab';
    };

    const onPointerUp = () => {
      const wasDrag = dragMoved;
      isDragging = false;
      if (!wasDrag) {
        const idx = pickKeyIndex();
        if (idx !== null) {
          triggerKeyPress(idx);
        }
      }
      const idx = pickKeyIndex();
      renderer.domElement.style.cursor = idx !== null ? 'pointer' : 'grab';
    };

    const onPointerLeave = () => {
      isDragging = false;
      setHoveredIndex(null);
      pointerNdc.set(99, 99);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!isVisible) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      const upper = e.key.toUpperCase();
      const idx = KEY_SHORTCUTS.indexOf(upper);
      if (idx >= 0 && idx < items.length) {
        triggerKeyPress(idx);
      }
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('keydown', onKeyDown);

    const onResize = () => {
      const w = Math.max(host.clientWidth, 320);
      const h = Math.max(host.clientHeight, 360);
      camera.aspect = w / h;
      // Keep the 4x4 keyboard comfortably framed on narrow mobile screens
      const distFactor = w < 640 ? 1.28 : w < 900 ? 1.1 : 1.0;
      camera.position.set(-3.75 * distFactor, 5.45 * distFactor, 6.2 * distFactor);
      camera.lookAt(0, -0.04, 0.04);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    onResize();
    const ro = new ResizeObserver(onResize);
    ro.observe(host);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    io.observe(sectionEl);

    let rafId = 0;
    let prevTime = performance.now();
    let elapsed = 0;
    let fenceActive = false;

    const afterDraw = () => {
      if (!softwareGl) return;
      const gl2 = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl2.fenceSync === 'function') {
        const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (!sync) return;
        fenceActive = true;
        gl2.flush();
        const poll = () => {
          if (disposed) {
            gl2.deleteSync(sync);
            return;
          }
          const status = gl2.clientWaitSync(sync, 0, 0);
          if (status === gl2.TIMEOUT_EXPIRED) {
            window.setTimeout(poll, 16);
          } else {
            gl2.deleteSync(sync);
            fenceActive = false;
          }
        };
        window.setTimeout(poll, 16);
      }
    };

    const animate = (now: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      if (!isVisible || fenceActive) return;

      const dt = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;
      elapsed += dt;

      // Gentle breathing tilt when user isn't dragging
      const idleX = prefersReduced ? 0 : Math.sin(elapsed * 0.7) * 0.02;
      const idleY = prefersReduced ? 0 : Math.cos(elapsed * 0.5) * 0.035;
      curRotX += (targetRotX + idleX - curRotX) * Math.min(1, dt * 6);
      curRotY += (targetRotY + idleY - curRotY) * Math.min(1, dt * 6);
      boardPivot.rotation.x = curRotX;
      boardPivot.rotation.y = curRotY;

      // Subtle floating motion
      boardPivot.position.y = prefersReduced ? 0 : Math.sin(elapsed * 1.1) * 0.06;

      // Update keycap spring travel & emissive glow
      const hIdx = hoveredRef.current;
      const sIdx = selectedRef.current;

      for (const rec of keyRecords) {
        if (rec.pressTimer > 0) {
          rec.pressTimer = Math.max(0, rec.pressTimer - dt);
          if (rec.pressTimer === 0) rec.pressed = false;
        }

        const isHovered = hIdx === rec.index;
        const isSelected = sIdx === rec.index && hIdx === null;
        const targetY = rec.pressed
          ? -KEYBOARD_KIT.keyHeight * 0.58
          : isHovered
          ? 0.095
          : isSelected
          ? 0.045
          : 0;

        const stiffness = rec.pressed ? 240 : 160;
        const damping = 18;
        const force = (targetY - rec.currentY) * stiffness;
        rec.velocityY += (force - rec.velocityY * damping) * dt;
        rec.currentY += rec.velocityY * dt;
        rec.motionGroup.position.y = rec.currentY;

        const targetEmissive = rec.pressed
          ? 0.95
          : isHovered
          ? 0.65
          : isSelected
          ? 0.42
          : 0.06;

        rec.material.emissive.lerp(
          isHovered || isSelected || rec.pressed ? rec.glowColor : new THREE.Color(0x1f0a4a),
          Math.min(1, dt * 10)
        );
        rec.material.emissiveIntensity +=
          (targetEmissive - rec.material.emissiveIntensity) * Math.min(1, dt * 10);
      }

      renderer.render(scene, camera);
      afterDraw();
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('keydown', onKeyDown);

      keysRef.current = [];
      for (const tex of texturesToDispose) tex.dispose();
      for (const geo of geometriesToDispose) geo.dispose();
      for (const mat of materialsToDispose) mat.dispose();
      renderer.dispose();
      if (dom.parentNode === host) host.removeChild(dom);
    };
  }, [items]);

  return (
    <div
      ref={containerRef}
      className="space-y-10"
      data-keyboard-loaded={loaded ? 'true' : 'false'}
      data-active-skill={activeSkill?.name ?? ''}
    >
      {/* Top section heading with masked top-down line reveal */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-3">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-[#C4B5FD]">
            Tech Stack
          </p>
          <MaskHeading
            as="h2"
            className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold uppercase leading-[0.98] tracking-[-0.02em]"
            lines={[
              <span key="l1" className="text-white">
                Tools, languages &amp;
              </span>,
              <span
                key="l2"
                className="bg-gradient-to-r from-[#E9D5FF] via-[#A855F7] to-[#7C3AED] bg-clip-text text-transparent"
              >
                foundations
              </span>,
            ]}
          />
        </div>

        <button
          type="button"
          onClick={onOpenResume}
          className="btn-gradient-center self-start md:self-auto inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
        >
          <FileText className="h-3.5 w-3.5" />
          <span>Open full resume</span>
        </button>
      </div>

      {/* Main 3D keyboard stage + clean live skill readout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Interactive 3D mechanical keyboard canvas (4x4 keycaps.glb) */}
        <div className="relative lg:col-span-8 h-[390px] sm:h-[470px] lg:h-[520px] rounded-3xl border border-[#3B1A73]/65 bg-gradient-to-b from-[#090316]/90 via-[#05020C]/90 to-[#14072E]/85 overflow-hidden shadow-[0_24px_64px_-28px_rgba(124,58,237,0.6)]">
          <div ref={canvasHostRef} className="h-full w-full" aria-label="Interactive 3D skill keyboard" />

          {/* Subtle non-intrusive interaction hint at top corner */}
          <div className="pointer-events-none absolute top-4 left-5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#C4B5FD]/80">
            <Hand className="h-3.5 w-3.5 text-[#A855F7]" />
            <span>Hover, click, press keys or drag to tilt</span>
          </div>

          {!loaded && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#05020C]/70 font-mono text-xs uppercase tracking-[0.18em] text-[#C4B5FD]">
              Loading 3D Keyboard...
            </div>
          )}
        </div>

        {/* Right live readout panel */}
        <div className="lg:col-span-4">
          <article className="rounded-2xl border border-[#3B1A73]/80 bg-[#0B0518]/92 p-6 sm:p-8 space-y-5 shadow-[0_18px_48px_-24px_rgba(124,58,237,0.55)]">
            <div className="flex items-center justify-between gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#7C3AED]/55 bg-[#15082B] p-3">
                <img
                  src={activeSkill.icon}
                  alt={activeSkill.name}
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="text-right space-y-0.5">
                <span className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#C4B5FD]">
                  {activeSkill.role}
                </span>
                <span className="block font-mono text-xs text-[#A855F7]">
                  Key · {KEY_SHORTCUTS[activeIndex] ?? activeIndex + 1}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F3FF]">
                {activeSkill.name}
              </h3>
              <p className="text-sm sm:text-[15px] text-[#DDD6FE]/90 leading-relaxed">
                {activeSkill.usage}
              </p>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
};
