import { useEffect, useRef, type ReactNode } from 'react';
import type { Tones } from './createTones';
import type { DialpadKey } from './keys';
import {
  THEMES,
  type DialPadColors,
  type DialPadStyles,
  type DialPadTheme,
} from './theme';

export type DialPadProps = {
  /** Called once per press, as soon as the key goes down. */
  onKeyPress?: (key: DialpadKey) => void;
  /** Called when a key has been held for half a second. */
  onKeyLongPress?: (key: DialpadKey) => void;
  /** Set to false to keep the keys silent. Defaults to true. */
  playTones?: boolean;
  /** Loudness from 0 to 1. Defaults to 0.8. */
  volume?: number;
  disabled?: boolean;

  /** The colors to start from. Defaults to 'light'. */
  theme?: DialPadTheme;
  colors?: Partial<DialPadColors>;
  styles?: DialPadStyles;
  /** Diameter of a key. Defaults to 79. */
  keySize?: number;
  /** Space between the columns. Defaults to 23. */
  columnGap?: number;
  /** Space between the rows. Defaults to 17. */
  rowGap?: number;
  /** Shows the letters under the digits. Defaults to true. */
  showLetters?: boolean;
  /** Replaces the text under some keys, for example `{ '1': 'VM' }`. */
  letters?: Partial<Record<DialpadKey, string>>;
  /** Draws the content of a key yourself. Presses and tones keep working. */
  renderKey?: (key: DialpadKey, state: { pressed: boolean }) => ReactNode;
};

/** Values that both dial pads derive from the props in the same way. */
export function getLayout(props: DialPadProps) {
  const keySize = props.keySize ?? 79;
  return {
    keySize,
    columnGap: props.columnGap ?? 23,
    rowGap: props.rowGap ?? 17,
    colors: { ...THEMES[props.theme ?? 'light'], ...props.colors },
    digitSize: keySize * 0.47,
    lettersSize: keySize * 0.135,
    lettersSpacing: keySize * 0.03,
  };
}

export function getLetters(key: DialpadKey, props: DialPadProps) {
  if (props.showLetters === false) return undefined;
  const letters = props.letters?.[key] ?? LETTERS[key];
  // An empty line keeps the 1 level with the 2 and the 3.
  return letters ?? (key === '1' ? ' ' : undefined);
}

/** The + under the 0 is a symbol, so it is drawn larger than letters. */
export function getLettersScale(letters: string) {
  return letters === '+' ? 1.6 : 1;
}

/** Fonts draw * small and high up, so it is enlarged and moved down. */
export const STAR_SCALE = 1.3;
export const STAR_OFFSET = 0.17;

export const ROWS: readonly (readonly DialpadKey[])[] = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['*', '0', '#'],
];

export const LETTERS: Partial<Record<DialpadKey, string>> = {
  '2': 'ABC',
  '3': 'DEF',
  '4': 'GHI',
  '5': 'JKL',
  '6': 'MNO',
  '7': 'PQRS',
  '8': 'TUV',
  '9': 'WXYZ',
  '0': '+',
};

export function getKeyLabel(key: DialpadKey) {
  return key === '*' ? 'star' : key === '#' ? 'pound' : key;
}

/** Quick taps still sound for this long, so that they are audible. */
export const MIN_TONE_MS = 100;
export const CLICK_AFTER_PRESS_MS = 500;
export const LONG_PRESS_MS = 500;

/**
 * Press handling shared by the native and web dial pads. The tone lasts as long
 * as the key is held. `click` covers screen readers, which activate a key
 * without a press in and a press out.
 */
export function useKeyHandlers(
  tones: Tones,
  {
    onKeyPress,
    onKeyLongPress,
    playTones = true,
    volume,
    disabled = false,
  }: DialPadProps
) {
  const active = useRef<{ key: DialpadKey; since: number } | null>(null);
  const stopTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  );
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  );
  const lastRelease = useRef(-Infinity);

  // The timer has to call the handler of the latest render.
  const onLongPress = useRef(onKeyLongPress);
  useEffect(() => {
    onLongPress.current = onKeyLongPress;
  });

  function cancelPendingStop() {
    clearTimeout(stopTimer.current);
    stopTimer.current = undefined;
  }

  // Never leave a tone running after the pad is removed or disabled.
  useEffect(() => {
    return () => {
      clearTimeout(longPressTimer.current);
      if (active.current || stopTimer.current !== undefined) {
        cancelPendingStop();
        active.current = null;
        tones.stopTone();
      }
    };
  }, [tones, disabled, playTones]);

  return {
    pressIn(key: DialpadKey) {
      if (disabled) return;
      cancelPendingStop();
      active.current = { key, since: Date.now() };
      if (playTones) tones.startTone(key, { volume });
      onKeyPress?.(key);
      clearTimeout(longPressTimer.current);
      longPressTimer.current = setTimeout(
        () => onLongPress.current?.(key),
        LONG_PRESS_MS
      );
    },
    pressOut(key: DialpadKey) {
      // With two fingers down, only the most recent key controls the tone.
      if (active.current?.key !== key) return;
      clearTimeout(longPressTimer.current);
      const now = Date.now();
      const remaining = MIN_TONE_MS - (now - active.current.since);
      active.current = null;
      lastRelease.current = now;
      if (!playTones) return;
      if (remaining <= 0) {
        tones.stopTone();
      } else {
        stopTimer.current = setTimeout(() => {
          stopTimer.current = undefined;
          tones.stopTone();
        }, remaining);
      }
    },
    click(key: DialpadKey) {
      if (disabled || active.current) return;
      if (Date.now() - lastRelease.current < CLICK_AFTER_PRESS_MS) return;
      if (playTones) tones.playTone(key, { volume });
      onKeyPress?.(key);
    },
  };
}
