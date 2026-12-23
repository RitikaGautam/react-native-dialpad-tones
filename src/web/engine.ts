import type { ToneEngine } from '../createTones';
import { DTMF_FREQUENCIES } from '../keys';

/** Fade time that avoids clicks at the start and end of a tone. */
const FADE_S = 0.005;
/** Each tone is two sine waves, so this keeps their sum below clipping. */
const PEAK_GAIN = 0.3;
/** Length of a tone that was released before the browser unlocked audio. */
const UNLOCKED_TONE_S = 0.1;

type Voice = { gain: GainNode; oscillators: OscillatorNode[]; level: number };

let context: AudioContext | undefined;
let current: Voice | undefined;

// Created on first use: this file is also loaded on servers, and browsers only
// allow sound after the user interacts with the page.
function getContext(): AudioContext | undefined {
  if (!context && typeof window !== 'undefined') {
    const Context =
      window.AudioContext ??
      (window as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    context = Context ? new Context() : undefined;
  }
  return context;
}

function unlock(ctx: AudioContext) {
  if (ctx.state !== 'running') {
    ctx.resume().catch(() => {});
  }
}

function endVoice(voice: Voice, at: number, fadeFrom: number) {
  voice.gain.gain.cancelScheduledValues(at);
  voice.gain.gain.setValueAtTime(fadeFrom, at);
  voice.gain.gain.linearRampToValueAtTime(0, at + FADE_S);
  voice.oscillators.forEach((oscillator) => oscillator.stop(at + FADE_S));
}

function silence(ctx: AudioContext) {
  if (!current) return;
  const voice = current;
  current = undefined;
  if (ctx.state === 'running') {
    endVoice(voice, ctx.currentTime, voice.gain.gain.value);
  } else {
    // The clock is paused, so a scheduled stop would only run later.
    voice.gain.disconnect();
  }
}

export const engine: ToneEngine = {
  start(key, durationMs, volume) {
    const ctx = getContext();
    if (!ctx) return;
    unlock(ctx);
    silence(ctx);

    const now = ctx.currentTime;
    const level = volume * PEAK_GAIN;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(level, now + FADE_S);
    gain.connect(ctx.destination);

    const oscillators = DTMF_FREQUENCIES[key].map((frequency) => {
      const oscillator = ctx.createOscillator();
      oscillator.frequency.value = frequency;
      oscillator.connect(gain);
      oscillator.start(now);
      return oscillator;
    });

    const voice: Voice = { gain, oscillators, level };
    current = voice;
    oscillators[0]!.onended = () => {
      gain.disconnect();
      if (current === voice) current = undefined;
    };
    if (durationMs >= 0) {
      endVoice(voice, now + Math.max(durationMs / 1000, FADE_S), level);
    }
  },

  stop() {
    if (!context || !current) return;
    if (context.state === 'running') {
      silence(context);
      return;
    }
    // Touch browsers may unlock audio only when the finger lifts. Without this,
    // the first key press on a page would be silent.
    endVoice(current, context.currentTime + UNLOCKED_TONE_S, current.level);
    unlock(context);
  },
};

/** Call this from the event handler of a release, see `stop()` above. */
export function unlockAudio() {
  if (context) unlock(context);
}
