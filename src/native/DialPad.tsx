import { Pressable, StyleSheet, Text, View } from 'react-native';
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
import { tones } from './tones';

/** A phone-style keypad. */
export function DialPad(props: DialPadProps) {
  const { disabled = false, renderKey, styles: custom = {} } = props;
  const layout = getLayout(props);
  const { colors, keySize } = layout;
  const handlers = useKeyHandlers(tones, props);

  function renderLabel(key: DialpadKey) {
    const letters = getLetters(key, props);
    const star = key === '*';
    const digitSize = layout.digitSize * (star ? STAR_SCALE : 1);
    return (
      <>
        <Text
          allowFontScaling={false}
          style={[
            {
              color: colors.digit,
              fontSize: digitSize,
              lineHeight: digitSize * 1.1,
            },
            star && { transform: [{ translateY: digitSize * STAR_OFFSET }] },
            custom.digit,
          ]}
        >
          {key}
        </Text>
        {letters !== undefined && (
          <Text
            allowFontScaling={false}
            style={[
              styles.letters,
              {
                color: colors.letters,
                fontSize: layout.lettersSize * getLettersScale(letters),
                lineHeight: layout.lettersSize * 1.2,
                letterSpacing: layout.lettersSpacing,
                // Letter spacing is also added after the last letter.
                marginRight: -layout.lettersSpacing,
              },
              custom.letters,
            ]}
          >
            {letters}
          </Text>
        )}
      </>
    );
  }

  return (
    <View style={[styles.pad, { gap: layout.rowGap }, custom.pad]}>
      {ROWS.map((row) => (
        <View
          key={row[0]}
          style={[styles.row, { columnGap: layout.columnGap }]}
        >
          {row.map((key) => (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={getKeyLabel(key)}
              disabled={disabled}
              // The tone is the feedback, so skip Android's own click sound.
              android_disableSound
              onPressIn={() => handlers.pressIn(key)}
              onPressOut={() => handlers.pressOut(key)}
              onPress={() => handlers.click(key)}
              style={({ pressed }) => [
                styles.key,
                {
                  width: keySize,
                  height: keySize,
                  borderRadius: keySize / 2,
                  borderColor: colors.keyBorder,
                  backgroundColor: pressed ? colors.keyPressed : colors.key,
                },
                disabled && styles.disabled,
                custom.key,
                pressed && custom.keyPressed,
              ]}
            >
              {({ pressed }) =>
                renderKey ? renderKey(key, { pressed }) : renderLabel(key)
              }
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { alignItems: 'center' },
  row: { flexDirection: 'row' },
  key: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    boxShadow: KEY_SHADOW,
  },
  letters: { fontWeight: '700' },
  disabled: { opacity: 0.4 },
});
