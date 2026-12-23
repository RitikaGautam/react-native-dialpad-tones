export type DialpadKey =
  '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '*' | '#';

/** Every supported key, in dial pad order. */
export const DIALPAD_KEYS: readonly DialpadKey[] = [
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '*',
  '0',
  '#',
];

/** The standard (ITU-T Q.23) low and high frequency of each key, in Hz. */
export const DTMF_FREQUENCIES: Readonly<
  Record<DialpadKey, readonly [low: number, high: number]>
> = {
  '1': [697, 1209],
  '2': [697, 1336],
  '3': [697, 1477],
  '4': [770, 1209],
  '5': [770, 1336],
  '6': [770, 1477],
  '7': [852, 1209],
  '8': [852, 1336],
  '9': [852, 1477],
  '*': [941, 1209],
  '0': [941, 1336],
  '#': [941, 1477],
};

export function isDialpadKey(value: unknown): value is DialpadKey {
  return (
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(DTMF_FREQUENCIES, value)
  );
}
