import { createTones } from '../createTones';
import DialpadTones from '../NativeDialpadTones';

export const tones = createTones({
  start: (key, durationMs, volume) =>
    DialpadTones.startTone(key, durationMs, volume),
  stop: () => DialpadTones.stopTone(),
});
