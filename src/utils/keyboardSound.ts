const KEYBOARD_SFX_URL =
  '/assets/aistudio/lightningbulb-spacebar-click-keyboard-199448_9d2ad727.mp3';

let sharedAudioCtx: AudioContext | null = null;
let rawAudioBytes: ArrayBuffer | null = null;
let decodedBuffer: AudioBuffer | null = null;
let fetchPromise: Promise<ArrayBuffer | null> | null = null;
let decodePromise: Promise<AudioBuffer | null> | null = null;
let fallbackAudio: HTMLAudioElement | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function ensureDecoded(ctx: AudioContext): void {
  if (decodedBuffer || decodePromise || !rawAudioBytes) return;
  const bytesCopy = rawAudioBytes.slice(0);
  decodePromise = ctx
    .decodeAudioData(bytesCopy)
    .then((buf) => {
      decodedBuffer = buf;
      return buf;
    })
    .catch(() => {
      decodePromise = null;
      return null;
    });
}

/**
 * Preloads the uploaded keyboard click SFX bytes without starting an AudioContext
 * before the user's first gesture (avoids browser autoplay warnings).
 */
export function preloadKeyClickSound(): void {
  if (typeof window === 'undefined') return;

  if (!fallbackAudio) {
    try {
      fallbackAudio = new Audio(KEYBOARD_SFX_URL);
      fallbackAudio.preload = 'auto';
      fallbackAudio.volume = 0.65;
    } catch {
      fallbackAudio = null;
    }
  }

  if (rawAudioBytes || fetchPromise) return;

  fetchPromise = fetch(KEYBOARD_SFX_URL)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.arrayBuffer();
    })
    .then((buf) => {
      rawAudioBytes = buf;
      return buf;
    })
    .catch(() => {
      fetchPromise = null;
      return null;
    });
}

/**
 * Plays the uploaded mechanical keyboard click MP3 SFX
 * with subtle per-key playback-rate variation and zero-latency overlap.
 */
export function playKeyClickSound(keyIndex = 0): void {
  try {
    const pitchRatio = 0.94 + ((keyIndex % 8) / 7) * 0.12;
    const ctx = getAudioContext();

    if (ctx && decodedBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = decodedBuffer;
      src.playbackRate.value = pitchRatio;

      const gain = ctx.createGain();
      gain.gain.value = 0.72;

      src.connect(gain);
      gain.connect(ctx.destination);
      src.start(0);
      return;
    }

    if (ctx) {
      preloadKeyClickSound();
      if (rawAudioBytes) {
        ensureDecoded(ctx);
      }
    }

    if (fallbackAudio) {
      const clone = fallbackAudio.cloneNode() as HTMLAudioElement;
      clone.volume = 0.65;
      clone.playbackRate = pitchRatio;
      clone.play().catch(() => {});
    } else {
      const audio = new Audio(KEYBOARD_SFX_URL);
      audio.volume = 0.65;
      audio.playbackRate = pitchRatio;
      audio.play().catch(() => {});
    }
  } catch {
    // Ignore audio errors on restricted environments
  }
}
