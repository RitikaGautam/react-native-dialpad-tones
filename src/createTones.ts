import { isDialpadKey, type DialpadKey } from './keys';

export type ToneOptions = {
  /** Loudness from 0 (silent) to 1 (loudest). Defaults to 0.8. */
  volume?: number;
};

export type PlayToneOptions = ToneOptions & {
  /** How long the tone lasts, in milliseconds. Defaults to 150. */
  durationMs?: number;
};

/** What each platform has to provide. */
export type ToneEngine = {
  /** Replaces any current tone. A `durationMs` of -1 plays until `stop()`. */
  start(key: DialpadKey, durationMs: number, volume: number): void;
  stop(): void;
};

export type Tones = {
  /** Plays the key's tone for a fixed time. Use it for simple taps. */
  playTone(key: DialpadKey, options?: PlayToneOptions): void;
  /** Plays the key's tone until `stopTone()`. Use it for press and hold. */
  startTone(key: DialpadKey, options?: ToneOptions): void;
  /** Stops the current tone, if there is one. */
  stopTone(): void;
};

const DEFAULT_DURATION_MS = 150;
const DEFAULT_VOLUME = 0.8;

function checkKey(key: DialpadKey) {
  if (!isDialpadKey(key)) {
    throw new TypeError(
      `Unknown dial pad key: ${JSON.stringify(key)}. Use '0' to '9', '*' or '#' (as a string).`
    );
  }
}

function getVolume({ volume = DEFAULT_VOLUME }: ToneOptions) {
  if (!Number.isFinite(volume)) {
    throw new TypeError('volume must be a number from 0 to 1.');
  }
  return Math.min(1, Math.max(0, volume));
}

export function createTones(engine: ToneEngine): Tones {
  return {
    playTone(key, options = {}) {
      checkKey(key);
      const { durationMs = DEFAULT_DURATION_MS } = options;
      if (!Number.isFinite(durationMs) || durationMs <= 0) {
        throw new TypeError('durationMs must be a number greater than 0.');
      }
      engine.start(key, durationMs, getVolume(options));
    },
    startTone(key, options = {}) {
      checkKey(key);
      engine.start(key, -1, getVolume(options));
    },
    stopTone() {
      engine.stop();
    },
  };
}
