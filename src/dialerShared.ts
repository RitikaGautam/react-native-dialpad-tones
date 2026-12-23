import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  CLICK_AFTER_PRESS_MS,
  LONG_PRESS_MS,
  type DialPadProps,
} from './dialPadShared';
import type { DialpadKey } from './keys';
import type { DialerColors, DialerStyles } from './theme';

export type DialerProps = Omit<DialPadProps, 'colors' | 'styles'> & {
  /** The number to show. Leave it out to let the dialer keep it. */
  number?: string;
  /** The number to start with when `number` is left out. */
  defaultNumber?: string;
  onChangeNumber?: (number: string) => void;

  colors?: Partial<DialerColors>;
  styles?: DialerStyles;
  /** Changes how the number is shown, for example to add spaces. */
  formatNumber?: (number: string) => string;
  /** Defaults to true. */
  showNumber?: boolean;
  /** Defaults to true. The button appears once there is a number. */
  showDeleteButton?: boolean;
  deleteIcon?: ReactNode;
};

const REPEAT_MS = 100;
const NUMBER_SIZE = 38;
/** Longer numbers get a smaller font. */
const FULL_SIZE_LENGTH = 13;
const MIN_NUMBER_SIZE = 20;

export function getNumberSize(text: string) {
  const size = (NUMBER_SIZE * FULL_SIZE_LENGTH) / Math.max(1, text.length);
  return Math.min(NUMBER_SIZE, Math.max(MIN_NUMBER_SIZE, size));
}

/** The number and the behavior of its buttons, shared by both dialers. */
export function useDialer(props: DialerProps) {
  const { onKeyPress, onKeyLongPress, onChangeNumber } = props;
  const [ownNumber, setOwnNumber] = useState(props.defaultNumber ?? '');
  const isControlled = props.number !== undefined;
  const number = props.number ?? ownNumber;

  const latest = useRef(number);
  const remove = useRef(() => {});
  useEffect(() => {
    latest.current = number;
    remove.current = () => update(latest.current.slice(0, -1));
  });

  function update(next: string) {
    if (next === latest.current) return;
    // A parent that owns the number may also refuse the change.
    if (!isControlled) {
      latest.current = next;
      setOwnNumber(next);
    }
    onChangeNumber?.(next);
  }

  // Holding the delete button keeps deleting.
  const deleteTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  );
  const lastDelete = useRef(-Infinity);

  function stopDeleting() {
    clearTimeout(deleteTimer.current);
  }

  // The button goes away with the last digit, so it may never be released.
  const isEmpty = number === '';
  useEffect(() => stopDeleting, [isEmpty]);

  return {
    number,
    onKeyPress(key: DialpadKey) {
      update(latest.current + key);
      onKeyPress?.(key);
    },
    onKeyLongPress(key: DialpadKey) {
      if (key === '0' && latest.current.endsWith('0')) {
        update(latest.current.slice(0, -1) + '+');
      }
      onKeyLongPress?.(key);
    },
    deletePressIn() {
      const repeat = () => {
        lastDelete.current = Date.now();
        remove.current();
        deleteTimer.current = setTimeout(repeat, REPEAT_MS);
      };
      stopDeleting();
      lastDelete.current = Date.now();
      deleteTimer.current = setTimeout(repeat, LONG_PRESS_MS);
      remove.current();
    },
    deletePressOut() {
      lastDelete.current = Date.now();
      stopDeleting();
    },
    /** For screen readers, which only click. */
    deleteClick() {
      if (Date.now() - lastDelete.current >= CLICK_AFTER_PRESS_MS) {
        remove.current();
      }
    },
  };
}
