import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
} from 'react-native';
import { getLayout } from '../dialPadShared';
import { getNumberSize, useDialer, type DialerProps } from '../dialerShared';
import { THEMES } from '../theme';
import { DialPad } from './DialPad';

// Images with a tint, so that apps do not need an SVG library.
const icons = {
  deleteShape: require('./icons/delete-shape.png') as ImageSourcePropType,
  deleteCross: require('./icons/delete-cross.png') as ImageSourcePropType,
};

/** A complete dialer: the number, the keys and a delete button. */
export function Dialer(props: DialerProps) {
  const { disabled = false, styles: custom = {} } = props;
  const { keySize, columnGap, rowGap } = getLayout(props);
  const colors = { ...THEMES[props.theme ?? 'light'], ...props.colors };
  const dialer = useDialer(props);
  const { number } = dialer;
  const text = props.formatNumber?.(number) ?? number;
  const iconSize = keySize * 0.42;
  const deleteSize = { width: iconSize, height: iconSize * 0.75 };
  const size = { width: keySize, height: keySize };
  const padWidth = keySize * 3 + columnGap * 2;

  const showDelete = props.showDeleteButton !== false;

  return (
    <View style={[styles.container, custom.container]}>
      {props.showNumber !== false && (
        <Text
          numberOfLines={1}
          ellipsizeMode="head"
          allowFontScaling={false}
          accessibilityLiveRegion="polite"
          style={[
            styles.number,
            {
              width: padWidth,
              fontSize: getNumberSize(text),
              color: colors.number,
            },
            custom.number,
          ]}
        >
          {text}
        </Text>
      )}
      <DialPad
        {...props}
        onKeyPress={dialer.onKeyPress}
        onKeyLongPress={dialer.onKeyLongPress}
      />
      {showDelete && (
        // As wide as the keys, so that the button stays under them when the
        // container is stretched by its parent.
        <View
          style={[
            styles.actions,
            { width: padWidth, height: keySize, marginTop: rowGap },
          ]}
        >
          {number !== '' && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Delete"
              disabled={disabled}
              onPressIn={dialer.deletePressIn}
              onPressOut={dialer.deletePressOut}
              onPress={dialer.deleteClick}
              style={({ pressed }) => [
                styles.button,
                size,
                (pressed || disabled) && styles.dimmed,
              ]}
            >
              {props.deleteIcon ?? (
                <View>
                  <Image
                    source={icons.deleteShape}
                    tintColor={colors.deleteButton}
                    style={deleteSize}
                  />
                  <Image
                    source={icons.deleteCross}
                    tintColor={colors.deleteIcon}
                    style={[styles.overlay, deleteSize]}
                  />
                </View>
              )}
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center' },
  number: {
    height: 50,
    lineHeight: 50,
    marginBottom: 48,
    textAlign: 'center',
  },
  actions: { alignItems: 'flex-end' },
  button: { alignItems: 'center', justifyContent: 'center' },
  dimmed: { opacity: 0.5 },
  overlay: { position: 'absolute' },
});
