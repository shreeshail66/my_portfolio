import * as THREE from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import gsap from 'gsap';

export const setLighting = (scene: THREE.Scene) => {
  // Balanced studio lighting: natural skin/shirt exposure with royal-violet & lavender rim glow
  const directionalLight = new THREE.DirectionalLight('#efe9fe', 0.25);
  directionalLight.position.set(-0.55, 1.4, 2.6);
  directionalLight.castShadow = false;
  scene.add(directionalLight);

  const keyFill = new THREE.DirectionalLight('#e8e4f3', 0.24);
  keyFill.position.set(1.6, 2.2, 2.8);
  scene.add(keyFill);

  // Back rim lights matching the uploaded royal-violet -> lavender glow template
  const rimVioletLeft = new THREE.DirectionalLight('#7c3aed', 0.85);
  rimVioletLeft.position.set(-3.4, 2.4, -2.2);
  scene.add(rimVioletLeft);

  const rimLavenderRight = new THREE.DirectionalLight('#d8b4fe', 0.65);
  rimLavenderRight.position.set(3.2, 2.0, -2.2);
  scene.add(rimLavenderRight);

  const pointLight = new THREE.PointLight('#a855f7', 0, 100, 3);
  pointLight.position.set(3, 12, 4);
  scene.add(pointLight);

  let envLoaded = false;
  const rgbeLoader = new RGBELoader().setPath('/models/');
  rgbeLoader.load(
    'char_enviorment.hdr',
    (texture) => {
      texture.mapping = THREE.EquirectangularReflectionMapping;
      scene.environment = texture;
      scene.environmentIntensity = 0.36;
      scene.environmentRotation.set(5.76, 85.85, 1);
      envLoaded = true;
    },
    undefined,
    () => {
      envLoaded = false;
    }
  );

  function setPointLight(screenLight: THREE.Mesh | null) {
    if (!screenLight) return;
    const mat = screenLight.material as THREE.MeshStandardMaterial;
    if (mat && typeof mat.opacity === 'number' && mat.opacity > 0.85) {
      pointLight.intensity = (mat.emissiveIntensity || 1.2) * 8;
    } else {
      pointLight.intensity = 0;
    }
  }

  function turnOnLights() {
    if (envLoaded) {
      gsap.to(scene, {
        environmentIntensity: 0.42,
        duration: 1.4,
        ease: 'power2.inOut',
      });
    }
    gsap.to(directionalLight, {
      intensity: 0.66,
      duration: 1.4,
      ease: 'power2.inOut',
    });
  }

  return { setPointLight, turnOnLights };
};

export default setLighting;
