import { beforeEach, expect, it, jest } from '@jest/globals';

const mockNative = { startTone: jest.fn(), stopTone: jest.fn() };

jest.mock('../NativeDialpadTones', () => ({
  __esModule: true,
  default: {
    startTone: (...args: unknown[]) => mockNative.startTone(...args),
    stopTone: () => mockNative.stopTone(),
  },
}));

const library = require('../index.native') as typeof import('../index.native');

beforeEach(() => {
  jest.clearAllMocks();
});

it('passes tones to the native module', () => {
  library.playTone('5');
  library.playTone('#', { durationMs: 300, volume: 0.5 });
  library.startTone('*');
  library.stopTone();

  expect(mockNative.startTone.mock.calls).toEqual([
    ['5', 150, 0.8],
    ['#', 300, 0.5],
    ['*', -1, 0.8],
  ]);
  expect(mockNative.stopTone).toHaveBeenCalledTimes(1);
});

it('keeps the volume between 0 and 1', () => {
  library.playTone('1', { volume: 7 });
  library.playTone('1', { volume: -7 });
  expect(mockNative.startTone.mock.calls.map((call) => call[2])).toEqual([
    1, 0,
  ]);
});

it.each(['', '10', 'A', 5, null, 'toString'])('rejects the key %p', (key) => {
  expect(() => library.playTone(key as never)).toThrow(TypeError);
  expect(() => library.startTone(key as never)).toThrow(TypeError);
  expect(mockNative.startTone).not.toHaveBeenCalled();
});

it.each([0, -1, NaN, Infinity])('rejects a duration of %p', (durationMs) => {
  expect(() => library.playTone('1', { durationMs })).toThrow(TypeError);
});

it('has the same exports on native and web', () => {
  const web = require('../index') as object;
  expect(Object.keys(library).sort()).toEqual(Object.keys(web).sort());
});
