import { tones } from './native/tones';

export const { playTone, startTone, stopTone } = tones;
export { DialPad } from './native/DialPad';
export { Dialer } from './native/Dialer';
export { DIALPAD_KEYS, DTMF_FREQUENCIES, isDialpadKey } from './keys';
export type { DialpadKey } from './keys';
export type { PlayToneOptions, ToneOptions } from './createTones';
export type { DialPadProps } from './dialPadShared';
export type { DialerProps } from './dialerShared';
export type {
  DialerColors,
  DialerStyles,
  DialPadBoxStyle,
  DialPadColors,
  DialPadStyles,
  DialPadTextStyle,
  DialPadTheme,
} from './theme';
