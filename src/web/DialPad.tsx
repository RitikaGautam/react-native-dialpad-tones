'use client';

import { useState, type CSSProperties } from 'react';
import {
  getKeyLabel,
  getLayout,
  getLetters,
  getLettersScale,
  ROWS,
  STAR_OFFSET,
  STAR_SCALE,
  useKeyHandlers,
  type DialPadProps,
} from '../dialPadShared';
import type { DialpadKey } from '../keys';
import { KEY_SHADOW } from '../theme';
import { unlockAudio } from './engine';
import { tones } from './tones';

/** A phone-style keypad. Uses plain HTML, so it needs no React Native. */
export function DialPad(props: DialPadProps) {
  const { disabled = false, renderKey, styles = {} } = props;
  const layout = getLayout(props);
  const { colors, keySize } = layout;
  const handlers = useKeyHandlers(tones, props);
  const [pressed, setPressed] = useState<DialpadKey | null>(null);

  function press(key: DialpadKey) {
    setPressed(key);
    handlers.pressIn(key);
  }

  function release(key: DialpadKey) {
    setPressed((value) => (value === key ? null : value));
    handlers.pressOut(key);
  }

  const keyStyle: CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    boxSizing: 'border-box',
    width: keySize,
    height: keySize,
    margin: 0,
    padding: 0,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: colors.keyBorder,
    borderRadius: keySize / 2,
    boxShadow: KEY_SHADOW,
    color: colors.digit,
    fontFamily: 'system-ui, sans-serif',
    cursor: disabled ? 'default' : 'pointer',
    opacity: disabled ? 0.4 : 1,
    touchAction: 'manipulation',
    userSelect: 'none',
    WebkitUserSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
  };

  function renderLabel(key: DialpadKey) {
    const letters = getLetters(key, props);
    const star = key === '*';
    return (
      <>
        <span
          style={{
            fontSize: layout.digitSize * (star ? STAR_SCALE : 1),
            lineHeight: 1.05,
            transform: star ? `translateY(${STAR_OFFSET}em)` : undefined,
            ...styles.digit,
          }}
        >
          {key}
        </span>
        {letters !== undefined && (
          <span
            style={{
              fontSize: layout.lettersSize * getLettersScale(letters),
              fontWeight: 700,
              lineHeight: `${layout.lettersSize * 1.2}px`,
              minHeight: layout.lettersSize * 1.2,
              letterSpacing: layout.lettersSpacing,
              // Letter spacing is also added after the last letter.
              marginRight: -layout.lettersSpacing,
              color: colors.letters,
              ...styles.letters,
            }}
          >
            {letters}
          </span>
        )}
      </>
    );
  }

  return (
    <div
      role="group"
      aria-label="Dial pad"
      style={{
        display: 'inline-grid',
        gridTemplateColumns: `repeat(3, ${keySize}px)`,
        columnGap: layout.columnGap,
        rowGap: layout.rowGap,
        ...styles.pad,
      }}
    >
      {ROWS.flat().map((key) => (
        <button
          key={key}
          type="button"
          aria-label={getKeyLabel(key)}
          disabled={disabled}
          style={{
            ...keyStyle,
            backgroundColor: pressed === key ? colors.keyPressed : colors.key,
            ...styles.key,
            ...(pressed === key && styles.keyPressed),
          }}
          onPointerDown={(event) => {
            if (event.button === 0) press(key);
          }}
          onPointerUp={() => {
            unlockAudio();
            release(key);
          }}
          onPointerCancel={() => release(key)}
          onPointerLeave={() => release(key)}
          onKeyDown={(event) => {
            if ((event.key === 'Enter' || event.key === ' ') && !event.repeat) {
              press(key);
            }
          }}
          onKeyUp={(event) => {
            if (event.key === 'Enter' || event.key === ' ') release(key);
          }}
          onBlur={() => release(key)}
          onClick={() => handlers.click(key)}
          onContextMenu={(event) => event.preventDefault()}
        >
          {renderKey
            ? renderKey(key, { pressed: pressed === key })
            : renderLabel(key)}
        </button>
      ))}
    </div>
  );
}
