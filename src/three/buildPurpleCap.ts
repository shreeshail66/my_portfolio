import * as THREE from 'three';

export interface PurpleCapRig {
  group: THREE.Group;
  uniforms: {
    uTime: { value: number };
    uHover: { value: number };
    uVelocity: { value: number };
    uBrimFlex: { value: number };
  };
  hitMeshes: THREE.Object3D[];
  dispose: () => void;
}

function createPurpleTwillCanvas(size = 256, mode: 'color' | 'bump' | 'roughness'): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  if (mode === 'color') {
    ctx.fillStyle = '#331263';
  } else if (mode === 'bump') {
    ctx.fillStyle = '#808080';
  } else {
    ctx.fillStyle = '#9e9e9e';
  }
  ctx.fillRect(0, 0, size, size);

  const step = 4;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const diag = (x + y) % (step * 4);
      const isWarp = diag < step * 2;
      const noise = ((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1 + 1) % 1;

      if (mode === 'color') {
        // Deep royal violet satin-twill cotton blend matching the uploaded palette
        const r = (isWarp ? 78 : 52) + Math.floor((noise - 0.5) * 14);
        const g = (isWarp ? 30 : 18) + Math.floor((noise - 0.5) * 8);
        const b = (isWarp ? 148 : 106) + Math.floor((noise - 0.5) * 20);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x, y, step, step - 1);
      } else if (mode === 'bump') {
        const lum = (isWarp ? 205 : 85) + Math.floor((noise - 0.5) * 26);
        ctx.fillStyle = `rgb(${lum},${lum},${lum})`;
        ctx.fillRect(x, y, step, step - 1);
      } else {
        // Slightly satin roughness (lower on warp threads so edges catch specular shine!)
        const lum = (isWarp ? 96 : 148) + Math.floor((noise - 0.5) * 20);
        ctx.fillStyle = `rgb(${lum},${lum},${lum})`;
        ctx.fillRect(x, y, step, step - 1);
      }
    }
  }
  return canvas;
}

function buildCurvedVisorGeometry(
  halfWidth = 0.94,
  length = 1.08,
  segU = 34,
  segV = 18
): { visorGeo: THREE.BufferGeometry; rimCurve: THREE.CatmullRomCurve3 } {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const getPoint = (u: number, v: number, yOff: number) => {
    const widthProfile = Math.sqrt(Math.max(0.08, 1 - Math.pow(v, 2.2) * 0.68));
    const x = u * halfWidth * widthProfile;

    // Emerge strictly from the OUTER front edge of the cap crown so zero forehead skin clips through
    const rearTuck = -0.24 * Math.pow(Math.abs(u), 2.1) * (1 - v);
    const z = 0.86 + v * length + rearTuck;

    // Smooth curved baseball bill lifted cleanly above forehead and eyebrows
    const archDrop = -0.095 * Math.pow(u, 2) * (0.45 + 0.55 * v);
    const forwardSlope = -0.06 * v - 0.015 * Math.pow(v, 2.0);
    const thickness = THREE.MathUtils.lerp(0.052, 0.028, v);

    return { x, y: archDrop + forwardSlope + yOff * thickness, z };
  };

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    for (let iu = 0; iu <= segU; iu++) {
      const u = (iu / segU) * 2 - 1;
      const p = getPoint(u, v, 0.5);
      positions.push(p.x, p.y, p.z);
      uvs.push(iu / segU, v);
    }
  }

  const row = segU + 1;
  const topCount = (segV + 1) * row;

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    for (let iu = 0; iu <= segU; iu++) {
      const u = (iu / segU) * 2 - 1;
      const p = getPoint(u, v, -0.5);
      positions.push(p.x, p.y, p.z);
      uvs.push(iu / segU, v);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * row + iu;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = topCount + iv * row + iu;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }
  for (let iu = 0; iu < segU; iu++) {
    const tA = segV * row + iu;
    const tB = tA + 1;
    const bA = topCount + segV * row + iu;
    const bB = bA + 1;
    indices.push(tA, bA, tB, tB, bA, bB);
  }
  for (let iv = 0; iv < segV; iv++) {
    const lTA = iv * row;
    const lTB = (iv + 1) * row;
    indices.push(lTA, topCount + lTA, lTB, lTB, topCount + lTA, topCount + lTB);

    const rTA = iv * row + segU;
    const rTB = (iv + 1) * row + segU;
    indices.push(rTA, rTB, topCount + rTA, topCount + rTA, rTB, topCount + rTB);
  }
  for (let iu = 0; iu < segU; iu++) {
    indices.push(iu, iu + 1, topCount + iu, topCount + iu, iu + 1, topCount + iu + 1);
  }

  const visorGeo = new THREE.BufferGeometry();
  visorGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  visorGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  visorGeo.setIndex(indices);
  visorGeo.computeVertexNormals();

  const rimPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 16; i++) {
    const p = getPoint(-1, i / 16, 0);
    rimPts.push(new THREE.Vector3(p.x, p.y, p.z));
  }
  for (let i = 1; i < 18; i++) {
    const p = getPoint((i / 18) * 2 - 1, 1, 0);
    rimPts.push(new THREE.Vector3(p.x, p.y, p.z));
  }
  for (let i = 16; i >= 0; i--) {
    const p = getPoint(1, i / 16, 0);
    rimPts.push(new THREE.Vector3(p.x, p.y, p.z));
  }

  return { visorGeo, rimCurve: new THREE.CatmullRomCurve3(rimPts) };
}

function buildCapCrownGeometry(rx = 1.0, ry = 0.9, rz = 1.08): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 56, 32, 0, Math.PI * 2, 0, Math.PI * 0.52);
  const pos = geo.attributes.position as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const angle = Math.atan2(x, z);
    const panelWave = Math.abs(Math.sin(angle * 3.0)) * 0.018 * (1 - y * 0.65);

    const frontFactor = THREE.MathUtils.clamp((z - 0.1) * 1.25, 0, 1);
    const crownRaise = frontFactor * (1 - y) * 0.06;

    x *= rx + panelWave;
    z *= rz + panelWave + frontFactor * 0.035;
    y = y * ry + crownRaise;

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a clean, realistic, NO-LOGO royal purple baseball cap with glossy
 * shiny Fresnel lavender-violet edges that blend seamlessly into the purple HDR scene.
 */
export function buildPurpleShinyCap(renderer: THREE.WebGLRenderer): PurpleCapRig {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  const colorMap = track(new THREE.CanvasTexture(createPurpleTwillCanvas(256, 'color')));
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(4, 3);
  colorMap.anisotropy = maxAniso;

  const bumpMap = track(new THREE.CanvasTexture(createPurpleTwillCanvas(256, 'bump')));
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(4, 3);
  bumpMap.anisotropy = maxAniso;

  const roughMap = track(new THREE.CanvasTexture(createPurpleTwillCanvas(256, 'roughness')));
  roughMap.wrapS = roughMap.wrapT = THREE.RepeatWrapping;
  roughMap.repeat.set(4, 3);
  roughMap.anisotropy = maxAniso;

  const uniforms = {
    uTime: { value: 0 },
    uHover: { value: 0 },
    uVelocity: { value: 0 },
    uBrimFlex: { value: 0 },
  };

  // Rich satin-purple physical fabric with shiny iridescent lavender Fresnel edges
  const capMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: colorMap,
      bumpMap,
      bumpScale: 0.024,
      roughnessMap: roughMap,
      roughness: 0.44,
      metalness: 0.22,
      clearcoat: 0.85,
      clearcoatRoughness: 0.18,
      sheen: 1.0,
      sheenRoughness: 0.26,
      sheenColor: new THREE.Color('#d8b4fe'),
      envMapIntensity: 1.85,
    })
  );

  capMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uHover = uniforms.uHover;
    shader.uniforms.uVelocity = uniforms.uVelocity;
    shader.uniforms.uBrimFlex = uniforms.uBrimFlex;

    shader.vertexShader =
      `
      uniform float uTime;
      uniform float uBrimFlex;
      uniform float uVelocity;
      varying vec3 vCapWPos;
      varying vec3 vCapWNorm;
      ` + shader.vertexShader;

    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      float brimMask = smoothstep(0.60, 1.55, position.z);
      float flutter = sin(uTime * 9.5 + position.x * 5.0) * 0.012 * clamp(uVelocity, 0.0, 1.5);
      transformed.y += brimMask * (uBrimFlex * 0.14 + flutter);
      `
    );

    shader.vertexShader = shader.vertexShader.replace(
      '#include <worldpos_vertex>',
      `
      #include <worldpos_vertex>
      vCapWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
      vCapWNorm = normalize(mat3(modelMatrix) * objectNormal);
      `
    );

    shader.fragmentShader =
      `
      uniform float uTime;
      uniform float uHover;
      uniform float uVelocity;
      varying vec3 vCapWPos;
      varying vec3 vCapWNorm;
      ` + shader.fragmentShader;

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <color_fragment>',
      `
      #include <color_fragment>
      vec3 vDir = normalize(cameraPosition - vCapWPos);
      float ndv = clamp(dot(normalize(vCapWNorm), vDir), 0.0, 1.0);
      // Shiny royal-violet to luminous lavender-white edge highlight
      float edgeFresnel = pow(1.0 - ndv, 2.6);
      vec3 violetEdge = vec3(0.58, 0.28, 0.98);
      vec3 lavenderShine = vec3(0.92, 0.84, 1.00);
      vec3 edgeGlow = mix(violetEdge, lavenderShine, pow(1.0 - ndv, 4.5));
      float shimmer = 0.88 + 0.12 * sin(uTime * 1.4 + vCapWPos.x * 1.5);
      diffuseColor.rgb += edgeGlow * edgeFresnel * (0.62 + uHover * 0.35 + clamp(uVelocity * 0.28, 0.0, 0.4)) * shimmer;
      `
    );
  };
  capMat.customProgramCacheKey = () => 'purple-shiny-no-logo-cap-v1';

  const shinyEdgeMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#c084fc'),
      metalness: 0.92,
      roughness: 0.14,
      clearcoat: 1.0,
      emissive: new THREE.Color('#6d28d9'),
      emissiveIntensity: 0.38,
    })
  );

  const seamMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#4c1d95'),
      roughness: 0.36,
      metalness: 0.42,
      clearcoat: 0.6,
    })
  );

  const innerMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#0c0618'),
      roughness: 0.92,
      metalness: 0.05,
      side: THREE.BackSide,
    })
  );

  const group = new THREE.Group();

  // 1. Clean 6-panel domed crown — NO logo or patch
  const crownGeo = track(buildCapCrownGeometry(1.0, 0.92, 1.08));
  const crown = new THREE.Mesh(crownGeo, capMat);
  group.add(crown);

  const innerCrown = new THREE.Mesh(crownGeo, innerMat);
  innerCrown.scale.setScalar(0.968);
  group.add(innerCrown);

  // Inner sweatband rim
  const sweatband = new THREE.Mesh(track(new THREE.TorusGeometry(0.96, 0.048, 12, 48)), innerMat);
  sweatband.rotation.x = Math.PI / 2;
  sweatband.scale.set(1.0, 1.08, 1.0);
  sweatband.position.y = 0.025;
  group.add(sweatband);

  // 2. Curved duck-bill visor / brim (anchored cleanly at outer front crown edge)
  const { visorGeo, rimCurve } = buildCurvedVisorGeometry(0.86, 0.78, 34, 18);
  track(visorGeo);
  const visor = new THREE.Mesh(visorGeo, capMat);
  visor.position.y = 0.075;
  group.add(visor);

  // 3. Shiny metallic violet-lavender rim piping hugging the curved visor edge
  const edgePipeGeo = track(new THREE.TubeGeometry(rimCurve, 48, 0.022, 10, false));
  const edgePipe = new THREE.Mesh(edgePipeGeo, shinyEdgeMat);
  edgePipe.position.y = 0.075;
  group.add(edgePipe);

  // Glossy crown-to-visor contour seam trim (outside forehead)
  const seamCurveFront = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.88, 0.08, 0.56),
    new THREE.Vector3(-0.56, 0.095, 0.94),
    new THREE.Vector3(0, 0.105, 1.09),
    new THREE.Vector3(0.56, 0.095, 0.94),
    new THREE.Vector3(0.88, 0.08, 0.56),
  ]);
  group.add(new THREE.Mesh(track(new THREE.TubeGeometry(seamCurveFront, 30, 0.015, 8, false)), shinyEdgeMat));

  // 4. 6 raised radial panel seam pipes
  for (let i = 0; i < 6; i++) {
    const theta = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const pts: THREE.Vector3[] = [];
    for (let s = 0; s <= 12; s++) {
      const phi = (s / 12) * (Math.PI * 0.52);
      pts.push(
        new THREE.Vector3(
          Math.sin(phi) * Math.sin(theta) * 1.01,
          Math.cos(phi) * 0.928,
          Math.sin(phi) * Math.cos(theta) * 1.09
        )
      );
    }
    group.add(new THREE.Mesh(track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.014, 6, false)), seamMat));
  }

  // 5. Top fabric squatchee button + shiny violet ring
  const topBtn = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 22, 14)), capMat);
  topBtn.scale.set(1.0, 0.44, 1.0);
  topBtn.position.set(0, 0.935, 0);
  group.add(topBtn);

  const btnRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.118, 0.013, 8, 24)), shinyEdgeMat);
  btnRing.rotation.x = Math.PI / 2;
  btnRing.position.set(0, 0.915, 0);
  group.add(btnRing);

  // 6. Six brushed violet-chrome ventilation eyelets
  const eyeletGeo = track(new THREE.TorusGeometry(0.038, 0.011, 10, 18));
  for (let i = 0; i < 6; i++) {
    const theta = (i / 6) * Math.PI * 2;
    const phi = Math.PI * 0.255;
    const ex = Math.sin(phi) * Math.sin(theta) * 1.02;
    const ez = Math.sin(phi) * Math.cos(theta) * 1.1;
    const ey = Math.cos(phi) * 0.935;
    const eyelet = new THREE.Mesh(eyeletGeo, shinyEdgeMat);
    eyelet.position.set(ex, ey, ez);
    eyelet.lookAt(ex * 2.2, ey * 2.2, ez * 2.2);
    group.add(eyelet);
  }

  // 7. Rear snapback strap & shiny violet-chrome slide buckle
  const strapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.38, 0.06, -1.03),
    new THREE.Vector3(-0.18, 0.06, -1.11),
    new THREE.Vector3(0.18, 0.06, -1.11),
    new THREE.Vector3(0.38, 0.06, -1.03),
  ]);
  group.add(new THREE.Mesh(track(new THREE.TubeGeometry(strapCurve, 18, 0.042, 8, false)), seamMat));

  const buckle = new THREE.Mesh(track(new THREE.BoxGeometry(0.15, 0.11, 0.05)), shinyEdgeMat);
  buckle.position.set(0, 0.06, -1.125);
  group.add(buckle);

  const hitMeshes: THREE.Object3D[] = [crown, visor];
  hitMeshes.forEach((m) => m.layers.enable(1));

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
  };

  return { group, uniforms, hitMeshes, dispose };
}
