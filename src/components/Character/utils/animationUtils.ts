import * as THREE from 'three';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { eyebrowBoneNames, typingBoneNames } from '../data/boneData';

const filterAnimationTracks = (
  clip: THREE.AnimationClip,
  boneNames: string[]
): THREE.AnimationClip => {
  const filteredTracks = clip.tracks.filter((track) =>
    boneNames.some((boneName) => track.name.includes(boneName))
  );
  return new THREE.AnimationClip(
    `${clip.name}_filtered`,
    clip.duration,
    filteredTracks
  );
};

const createBoneAction = (
  gltf: GLTF,
  mixer: THREE.AnimationMixer,
  clipName: string,
  boneNames: string[]
): THREE.AnimationAction | null => {
  const clip = THREE.AnimationClip.findByName(gltf.animations, clipName);
  if (!clip) return null;
  const filteredClip = filterAnimationTracks(clip, boneNames);
  return mixer.clipAction(filteredClip);
};

export const setAnimations = (gltf: GLTF) => {
  const character = gltf.scene;
  const mixer = new THREE.AnimationMixer(character);

  if (gltf.animations && gltf.animations.length > 0) {
    const introClip = gltf.animations.find((clip) => clip.name === 'introAnimation');
    if (introClip) {
      const introAction = mixer.clipAction(introClip);
      introAction.setLoop(THREE.LoopOnce, 1);
      introAction.clampWhenFinished = true;
      introAction.play();
      introAction.time = Math.max(0, introClip.duration - 0.01);
    }

    ['key1', 'key2', 'key5', 'key6'].forEach((name) => {
      const clip = THREE.AnimationClip.findByName(gltf.animations, name);
      if (clip) {
        const action = mixer.clipAction(clip);
        action.play();
        action.timeScale = 1.2;
      }
    });

    const typingAction = createBoneAction(gltf, mixer, 'typing', typingBoneNames);
    if (typingAction) {
      typingAction.enabled = true;
      typingAction.play();
      typingAction.timeScale = 1.2;
    }
  }

  function startIntro() {
    const introClip = gltf.animations.find((clip) => clip.name === 'introAnimation');
    if (introClip) {
      const introAction = mixer.clipAction(introClip);
      introAction.clampWhenFinished = true;
      introAction.setLoop(THREE.LoopOnce, 1);
      introAction.play();
      introAction.time = Math.max(0, introClip.duration - 0.01);
    }
    window.setTimeout(() => {
      const blink = gltf.animations.find((clip) => clip.name === 'Blink');
      if (blink) {
        mixer.clipAction(blink).play().fadeIn(0.5);
      }
    }, 900);
  }

  function triggerBrowRaise(active: boolean) {
    const eyeBrowUpAction = createBoneAction(gltf, mixer, 'browup', eyebrowBoneNames);
    if (!eyeBrowUpAction) return;
    eyeBrowUpAction.setLoop(THREE.LoopOnce, 1);
    eyeBrowUpAction.clampWhenFinished = true;
    eyeBrowUpAction.enabled = true;
    if (active) {
      eyeBrowUpAction.reset();
      eyeBrowUpAction.setEffectiveWeight(4);
      eyeBrowUpAction.fadeIn(0.4).play();
    } else {
      eyeBrowUpAction.fadeOut(0.5);
    }
  }

  return { mixer, startIntro, triggerBrowRaise };
};

export default setAnimations;
