import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { decryptFile } from './decrypt';
import { buildPurpleShinyCap, type PurpleCapRig } from '../../../three/buildPurpleCap';

export interface LoadedCharacterBundle {
  gltf: GLTF;
  headBone: THREE.Object3D | null;
  neckBone: THREE.Object3D | null;
  screenLight: THREE.Mesh | null;
  monitor: THREE.Mesh | null;
  capRig: PurpleCapRig;
  capMount: THREE.Group;
  capRestPos: THREE.Vector3;
  capRestRotX: number;
  blobUrl: string;
}

export const loadEncryptedCharacter = async (
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera
): Promise<LoadedCharacterBundle> => {
  const loader = new GLTFLoader();
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('/draco/');
  loader.setDRACOLoader(dracoLoader);

  const decryptedBuffer = await decryptFile('/models/character.enc', 'Character3D#@');
  const blobUrl = URL.createObjectURL(new Blob([decryptedBuffer]));

  const gltf = await new Promise<GLTF>((resolve, reject) => {
    loader.load(blobUrl, resolve, undefined, reject);
  });

  const character = gltf.scene;
  character.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      mesh.frustumCulled = true;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => {
        if (m && 'envMapIntensity' in m) {
          (m as THREE.MeshStandardMaterial).envMapIntensity = 0.45;
        }
      });
    }
  });

  // Match exact foot grounding from reference character.ts
  const footR = character.getObjectByName('footR');
  const footL = character.getObjectByName('footL');
  if (footR) footR.position.y = 3.36;
  if (footL) footL.position.y = 3.36;

  // Prepare monitor & screen light transparency for scroll-to-desk animation
  let screenLight: THREE.Mesh | null = null;
  let monitor: THREE.Mesh | null = null;
  character.traverse((obj) => {
    if (obj.name === 'Plane004') {
      obj.children.forEach((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const m = child as THREE.Mesh;
          const mat = m.material as THREE.MeshStandardMaterial;
          if (mat) {
            mat.transparent = true;
            mat.opacity = 0;
            if (mat.name === 'Material.027') {
              monitor = m;
              mat.color.set('#f5f3ff');
            }
          }
        }
      });
    }
    if (obj.name === 'screenlight' && (obj as THREE.Mesh).isMesh) {
      screenLight = obj as THREE.Mesh;
      const mat = screenLight.material as THREE.MeshStandardMaterial;
      if (mat) {
        mat.transparent = true;
        mat.opacity = 0;
        mat.emissive.set('#c4b5fd');
        mat.emissiveIntensity = 1.6;
      }
    }
  });

  scene.add(character);
  character.updateMatrixWorld(true);

  const headBone =
    character.getObjectByName('spine006') ||
    character.getObjectByName('spine.006') ||
    null;
  const neckBone =
    character.getObjectByName('spine005') ||
    character.getObjectByName('spine.005') ||
    null;

  // Build realistic no-logo shiny royal purple cap
  const capRig = buildPurpleShinyCap(renderer);
  const capMount = new THREE.Group();
  capMount.add(capRig.group);

  let capRestPos = new THREE.Vector3(0, 1.88, 0.06);
  const capRestRotX = -0.14;

  if (headBone) {
    headBone.updateMatrixWorld(true);
    const hairObj = character.getObjectByName('hair');
    const browL = character.getObjectByName('eyebrow_L');

    if (hairObj) {
      // Measure real hair mesh bounding box in headBone local space
      const worldBox = new THREE.Box3().setFromObject(hairObj);
      const localBox = new THREE.Box3();
      const corners = [
        new THREE.Vector3(worldBox.min.x, worldBox.min.y, worldBox.min.z),
        new THREE.Vector3(worldBox.min.x, worldBox.min.y, worldBox.max.z),
        new THREE.Vector3(worldBox.min.x, worldBox.max.y, worldBox.min.z),
        new THREE.Vector3(worldBox.min.x, worldBox.max.y, worldBox.max.z),
        new THREE.Vector3(worldBox.max.x, worldBox.min.y, worldBox.min.z),
        new THREE.Vector3(worldBox.max.x, worldBox.min.y, worldBox.max.z),
        new THREE.Vector3(worldBox.max.x, worldBox.max.y, worldBox.min.z),
        new THREE.Vector3(worldBox.max.x, worldBox.max.y, worldBox.max.z),
      ];
      corners.forEach((c) => localBox.expandByPoint(headBone.worldToLocal(c)));

      const size = localBox.getSize(new THREE.Vector3());
      const center = localBox.getCenter(new THREE.Vector3());
      const browY = browL ? browL.position.y : center.y - size.y * 0.2;

      // Tuck hair slightly inward on all axes so zero black strands pierce the sides or top of the purple cap
      hairObj.scale.x *= 0.88;
      hairObj.scale.z *= 0.88;
      hairObj.scale.y *= 0.78;
      hairObj.position.y -= 0.09;

      // Seat the cap clearly ABOVE eyebrows with generous radial clearance over the temples & forehead
      const capY = Math.max(browY + 0.22, localBox.max.y - size.y * 0.36);
      capRestPos = new THREE.Vector3(center.x, capY, center.z - 0.02);

      const scaleX = (size.x * 0.5) * 1.11;
      const scaleZ = (size.z * 0.5) * 1.12;
      const scaleY = Math.max(scaleX, scaleZ) * 0.86;
      capRig.group.scale.set(scaleX, scaleY, scaleZ);
    } else {
      capRig.group.scale.setScalar(1.08);
    }

    capMount.position.copy(capRestPos);
    capMount.rotation.x = capRestRotX;
    headBone.add(capMount);
  } else {
    character.add(capMount);
  }

  dracoLoader.dispose();
  try {
    void camera;
  } catch {
    // ignore
  }

  return {
    gltf,
    headBone,
    neckBone,
    screenLight,
    monitor,
    capRig,
    capMount,
    capRestPos,
    capRestRotX,
    blobUrl,
  };
};

export default loadEncryptedCharacter;
