/** @jest-environment jsdom */
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import type { DialerProps, DialPadProps } from '../index';
import { Dialer } from '../web/Dialer';
import { DialPad } from '../web/DialPad';
import { tones } from '../web/tones';

let root: Root;
let container: HTMLElement;
let start: ReturnType<typeof jest.spyOn>;
let play: ReturnType<typeof jest.spyOn>;
let stop: ReturnType<typeof jest.spyOn>;

function render(props: DialPadProps = {}) {
  act(() => root.render(<DialPad {...props} />));
}

function fire(label: string, type: string, init: object = {}) {
  const button = container.querySelector(`[aria-label="${label}"]`)!;
  const event = new MouseEvent(type, { bubbles: true, button: 0 });
  act(() => {
    button.dispatchEvent(Object.assign(event, init));
  });
}

beforeEach(() => {
  (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
  jest.useFakeTimers();
  start = jest.spyOn(tones, 'startTone').mockImplementation(() => {});
  play = jest.spyOn(tones, 'playTone').mockImplementation(() => {});
  stop = jest.spyOn(tones, 'stopTone').mockImplementation(() => {});
  container = document.body.appendChild(document.createElement('div'));
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe('DialPad', () => {
  it('plays for as long as the key is held', () => {
    const onKeyPress = jest.fn();
    render({ onKeyPress });

    fire('5', 'pointerdown');
    expect(start).toHaveBeenCalledWith('5', { volume: undefined });
    jest.advanceTimersByTime(1000);
    expect(stop).not.toHaveBeenCalled();

    fire('5', 'pointerup');
    expect(stop).toHaveBeenCalledTimes(1);
    fire('5', 'click');
    expect(play).not.toHaveBeenCalled();
    expect(onKeyPress.mock.calls).toEqual([['5']]);
  });

  it('keeps a quick tap audible', () => {
    render();
    fire('star', 'pointerdown');
    jest.advanceTimersByTime(20);
    fire('star', 'pointerup');
    expect(stop).not.toHaveBeenCalled();
    jest.advanceTimersByTime(80);
    expect(stop).toHaveBeenCalledTimes(1);
  });

  it('does not let an earlier key stop a later one', () => {
    render();
    fire('1', 'pointerdown');
    jest.advanceTimersByTime(20);
    fire('1', 'pointerup');
    fire('2', 'pointerdown');
    jest.advanceTimersByTime(500);
    expect(stop).not.toHaveBeenCalled();

    fire('3', 'pointerdown');
    fire('2', 'pointerup');
    jest.advanceTimersByTime(500);
    expect(stop).not.toHaveBeenCalled();
  });

  it('supports screen reader activation, which only clicks', () => {
    const onKeyPress = jest.fn();
    render({ onKeyPress });
    fire('pound', 'click');
    expect(play).toHaveBeenCalledWith('#', { volume: undefined });
    expect(onKeyPress).toHaveBeenCalledWith('#');
  });

  it('stops the tone when it is removed', () => {
    render();
    fire('7', 'pointerdown');
    act(() => root.render(null));
    expect(stop).toHaveBeenCalledTimes(1);
  });

  it('can be silent or disabled', () => {
    const onKeyPress = jest.fn();
    render({ playTones: false, onKeyPress });
    fire('1', 'pointerdown');
    fire('1', 'pointerup');
    expect(onKeyPress).toHaveBeenCalledTimes(1);

    render({ disabled: true, onKeyPress });
    fire('1', 'pointerdown');
    expect(onKeyPress).toHaveBeenCalledTimes(1);
    expect(start).not.toHaveBeenCalled();
  });
});

describe('Dialer', () => {
  const shown = () => container.querySelector('output')!.textContent;
  const has = (label: string) =>
    container.querySelector(`[aria-label="${label}"]`) !== null;

  function renderDialer(props: DialerProps = {}) {
    act(() => root.render(<Dialer {...props} />));
  }

  function tap(label: string, holdMs = 50) {
    fire(label, 'pointerdown');
    act(() => {
      jest.advanceTimersByTime(holdMs);
    });
    if (has(label)) fire(label, 'pointerup');
  }

  it('collects and deletes a number', () => {
    const onChangeNumber = jest.fn();
    renderDialer({ onChangeNumber });
    expect(has('Delete')).toBe(false);

    ['5', '8', 'pound'].forEach((key) => tap(key));
    expect(shown()).toBe('58#');
    tap('Delete');
    expect(shown()).toBe('58');
    expect(onChangeNumber.mock.calls.flat()).toEqual(['5', '58', '58#', '58']);
  });

  it('types + when 0 is held', () => {
    renderDialer();
    tap('0', 600);
    tap('4', 600);
    expect(shown()).toBe('+4');
  });

  it('keeps deleting while the delete button is held', () => {
    renderDialer({ defaultNumber: '123456' });
    tap('Delete', 650);
    expect(shown()).toBe('123');
    tap('Delete', 5000);
    expect(shown()).toBe('');
    tap('7');
    act(() => {
      jest.advanceTimersByTime(5000);
    });
    expect(shown()).toBe('7');
  });

  it('lets a parent own and limit the number', () => {
    const onChangeNumber = jest.fn();
    renderDialer({ number: '12', onChangeNumber });
    tap('3');
    tap('4');
    expect(shown()).toBe('12');
    expect(onChangeNumber.mock.calls.flat()).toEqual(['123', '124']);
  });

  it('keeps the delete button under the keys in a stretched layout', () => {
    act(() =>
      root.render(<Dialer defaultNumber="1" keySize={60} columnGap={10} />)
    );

    const row = container.querySelector<HTMLElement>(
      '[aria-label="Delete"]'
    )!.parentElement!;
    expect(row.style.width).toBe('200px');
    expect(row.style.justifyContent).toBe('flex-end');
  });

  it('can be customized', () => {
    renderDialer({
      defaultNumber: '1234',
      deleteIcon: 'Undo',
      colors: { key: 'rgb(1, 2, 3)' },
      styles: { key: { borderRadius: 7 } },
      letters: { '1': 'VM' },
      formatNumber: (number) => `<${number}>`,
    });
    const key = container.querySelector<HTMLElement>('[aria-label="1"]')!;
    expect(shown()).toBe('<1234>');
    expect(container.querySelector('[aria-label="Delete"]')!.textContent).toBe(
      'Undo'
    );
    expect(key.style.backgroundColor).toBe('rgb(1, 2, 3)');
    expect(key.style.borderRadius).toBe('7px');
    expect(key.textContent).toBe('1VM');

    renderDialer({ defaultNumber: '1234', showDeleteButton: false });
    expect(has('Delete')).toBe(false);
  });
});

it('does nothing where Web Audio is missing', () => {
  jest.restoreAllMocks();
  expect(() => tones.playTone('1')).not.toThrow();
  expect(() => tones.stopTone()).not.toThrow();
});
