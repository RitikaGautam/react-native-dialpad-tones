'use client';

import type { CSSProperties } from 'react';
import { getLayout } from '../dialPadShared';
import { getNumberSize, useDialer, type DialerProps } from '../dialerShared';
import { THEMES } from '../theme';
import { DialPad } from './DialPad';
import { DeleteIcon } from './icons';

const buttonStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxSizing: 'border-box',
  margin: 0,
  padding: 0,
  border: 'none',
  background: 'none',
  cursor: 'pointer',
  touchAction: 'manipulation',
  userSelect: 'none',
  WebkitUserSelect: 'none',
  WebkitTapHighlightColor: 'transparent',
};

/** A complete dialer: the number, the keys and a delete button. */
export function Dialer(props: DialerProps) {
  const { disabled = false, styles = {} } = props;
  const { keySize, columnGap, rowGap } = getLayout(props);
  const colors = { ...THEMES[props.theme ?? 'light'], ...props.colors };
  const dialer = useDialer(props);
  const { number } = dialer;
  const text = props.formatNumber?.(number) ?? number;
  const iconSize = keySize * 0.42;
  const padWidth = keySize * 3 + columnGap * 2;
  const size: CSSProperties = {
    ...buttonStyle,
    width: keySize,
    height: keySize,
    opacity: disabled ? 0.4 : 1,
  };

  const showDelete = props.showDeleteButton !== false;

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        fontFamily: 'system-ui, sans-serif',
        ...styles.container,
      }}
    >
      {props.showNumber !== false && (
        <output
          aria-label="Number"
          style={{
            width: padWidth,
            height: 50,
            lineHeight: '50px',
            marginBottom: 48,
            textAlign: 'center',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            fontSize: getNumberSize(text),
            color: colors.number,
            ...styles.number,
          }}
        >
          {text}
        </output>
      )}
      <DialPad
        {...props}
        onKeyPress={dialer.onKeyPress}
        onKeyLongPress={dialer.onKeyLongPress}
      />
      {showDelete && (
        // As wide as the keys, so that the button stays under them when the
        // container is stretched by its parent.
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            width: padWidth,
            height: keySize,
            marginTop: rowGap,
          }}
        >
          {number !== '' && (
            <button
              type="button"
              aria-label="Delete"
              disabled={disabled}
              style={size}
              onPointerDown={(event) => {
                if (event.button === 0) dialer.deletePressIn();
              }}
              onPointerUp={dialer.deletePressOut}
              onPointerCancel={dialer.deletePressOut}
              onPointerLeave={dialer.deletePressOut}
              onClick={(event) => {
                // A keyboard or a screen reader clicks without a pointer.
                if (event.detail === 0) dialer.deleteClick();
              }}
              onContextMenu={(event) => event.preventDefault()}
            >
              {props.deleteIcon ?? (
                <DeleteIcon
                  size={iconSize}
                  color={colors.deleteIcon}
                  backgroundColor={colors.deleteButton}
                />
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
