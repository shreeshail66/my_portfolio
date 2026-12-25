import * as THREE from 'three';

/**
 * Geometry contract of public/assets/keyboard/keycaps.glb (in key-width units),
 * derived from Naresh-Khatri/3d-portfolio's keyboard scene kit.
 */
export const KEYBOARD_KIT = {
  pitch: 1.04468,
  keyY: 1.21117,
  keyHeight: 0.7629,
  logoY: 0.13985,
  keyTop: 0.13102987408638,
  cutX: 3.189,
  cutZ: 2.053,
  halfW: 3.67448,
  halfD: 2.57744,
} as const;

interface Contour {
  halfWidth: number;
  halfDepth: number;
  radius: number;
  y: number;
}

const CORNER_SEGMENTS = 16;

function roundedContour({ halfWidth, halfDepth, radius, y }: Contour): number[] {
  const positions: number[] = [];
  for (let corner = 0; corner < 4; corner++) {
    const angle = (corner * Math.PI) / 2;
    const cx = (corner === 0 || corner === 3 ? 1 : -1) * (halfWidth - radius);
    const cz = (corner < 2 ? 1 : -1) * (halfDepth - radius);
    for (let step = 0; step <= CORNER_SEGMENTS; step++) {
      const theta = angle + (step / CORNER_SEGMENTS) * (Math.PI / 2);
      positions.push(cx + Math.cos(theta) * radius, y, cz + Math.sin(theta) * radius);
    }
  }
  return positions;
}

function buildIndexedMesh(rawPositions: number[], quads: number[][]): THREE.BufferGeometry {
  const indices: number[] = [];
  for (const face of quads) {
    for (let i = 1; i < face.length - 1; i++) {
      indices.push(face[0], face[i], face[i + 1]);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(rawPositions, 3));
  geometry.setIndex(indices);
  // Compute clean hard/beveled normals by duplicating vertices per triangle when sharp
  const smooth = geometry.toNonIndexed();
  smooth.computeVertexNormals();
  geometry.dispose();
  return smooth;
}

/**
 * Pure port of Naresh-Khatri/3d-portfolio's createKeyWell geometry:
 * builds the beveled outer keyboard chassis shell and recessed switch plate
 * sized exactly to frame `cols x rows` cloned keycaps from keycaps.glb.
 */
export function buildKeyboardChassis(cols: number, rows: number) {
  const innerX = KEYBOARD_KIT.cutX + ((cols - 6) * KEYBOARD_KIT.pitch) / 2;
  const innerZ = KEYBOARD_KIT.cutZ + ((rows - 4) * KEYBOARD_KIT.pitch) / 2;
  const outerX = innerX + KEYBOARD_KIT.halfW - KEYBOARD_KIT.cutX;
  const outerZ = innerZ + KEYBOARD_KIT.halfD - KEYBOARD_KIT.cutZ;

  const keysWidth = (cols - 1) * KEYBOARD_KIT.pitch + 1;
  const keysDepth = (rows - 1) * KEYBOARD_KIT.pitch + 1;

  const opening = {
    halfWidth: keysWidth / 2 + 0.075,
    halfDepth: keysDepth / 2 + 0.075,
    radius: 0.14,
  };

  const profiles: Contour[] = [
    { halfWidth: outerX - 0.08, halfDepth: outerZ - 0.08, radius: 0.28, y: 0 },
    { halfWidth: outerX, halfDepth: outerZ, radius: 0.36, y: 0.08 },
    { halfWidth: outerX, halfDepth: outerZ, radius: 0.36, y: 0.65 },
    { halfWidth: outerX - 0.018, halfDepth: outerZ - 0.018, radius: 0.34, y: 0.73 },
    { halfWidth: outerX - 0.055, halfDepth: outerZ - 0.055, radius: 0.3, y: 0.77 },
    {
      halfWidth: opening.halfWidth + 0.025,
      halfDepth: opening.halfDepth + 0.025,
      radius: opening.radius + 0.025,
      y: 0.77,
    },
    { ...opening, y: 0.745 },
    { ...opening, y: 0.6 },
  ];

  const shellPositions = profiles.flatMap(roundedContour);
  const shellFaces: number[][] = [];
  const count = (CORNER_SEGMENTS + 1) * 4;

  for (let level = 0; level < profiles.length - 1; level++) {
    for (let vertex = 0; vertex < count; vertex++) {
      const next = (vertex + 1) % count;
      shellFaces.push([
        level * count + vertex,
        (level + 1) * count + vertex,
        (level + 1) * count + next,
        level * count + next,
      ]);
    }
  }
  // Bottom cap (reversed so normal faces -Y)
  shellFaces.push(Array.from({ length: count }, (_, i) => count - 1 - i));

  // Recessed switch plate sitting cleanly under the keycaps at y = 0.6
  const plateContour = roundedContour({ ...opening, y: 0.6 });
  const platePositions = [0, 0.6, 0, ...plateContour];
  const plateFaces = Array.from({ length: count }, (_, index) => [
    0,
    ((index + 1) % count) + 1,
    index + 1,
  ]);

  // Subtle glowing accent strip rim running cleanly above the inner bevel lip
  const accentStrip = buildTrimRing(
    opening.halfWidth + 0.014,
    opening.halfDepth + 0.014,
    opening.radius + 0.014,
    0.773,
    0.032
  );

  const shellGeometry = buildIndexedMesh(shellPositions, shellFaces);
  const plateGeometry = buildIndexedMesh(platePositions, plateFaces);

  return {
    shellGeometry,
    plateGeometry,
    accentStrip,
    outerX,
    outerZ,
  };
}

function buildTrimRing(
  halfWidth: number,
  halfDepth: number,
  radius: number,
  y: number,
  thickness: number
): THREE.BufferGeometry {
  const outer = roundedContour({
    halfWidth: halfWidth + thickness,
    halfDepth: halfDepth + thickness,
    radius: radius + thickness,
    y,
  });
  const inner = roundedContour({ halfWidth, halfDepth, radius, y });
  const count = (CORNER_SEGMENTS + 1) * 4;
  const positions = [...outer, ...inner];
  const faces: number[][] = [];
  for (let i = 0; i < count; i++) {
    const next = (i + 1) % count;
    faces.push([i, count + i, count + next, next]);
  }
  return buildIndexedMesh(positions, faces);
}
