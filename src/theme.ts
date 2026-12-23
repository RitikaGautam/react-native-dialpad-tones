export type DialPadColors = {
  key: string;
  keyPressed: string;
  keyBorder: string;
  digit: string;
  letters: string;
};

export type DialerColors = DialPadColors & {
  /** The number at the top. */
  number: string;
  deleteButton: string;
  deleteIcon: string;
};

export type DialPadTheme = 'light' | 'dark';

export const THEMES: Readonly<Record<DialPadTheme, DialerColors>> = {
  light: {
    key: '#fdfdfd',
    keyPressed: '#e3e3e6',
    keyBorder: '#cfcfd2',
    digit: '#000000',
    letters: '#000000',
    number: '#000000',
    deleteButton: '#e4e4e6',
    deleteIcon: '#000000',
  },
  dark: {
    key: '#1f1f21',
    keyPressed: '#4a4a4e',
    keyBorder: '#3d3d41',
    digit: '#ffffff',
    letters: '#ffffff',
    number: '#ffffff',
    deleteButton: '#3a3a3d',
    deleteIcon: '#ffffff',
  },
};

/** Style properties that work the same in React Native and in CSS. */
export type DialPadBoxStyle = {
  backgroundColor?: string;
  borderColor?: string;
  borderRadius?: number;
  borderWidth?: number;
  boxShadow?: string;
  height?: number;
  margin?: number;
  marginBottom?: number;
  marginTop?: number;
  opacity?: number;
  padding?: number;
  width?: number;
};

export type DialPadTextStyle = {
  color?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?:
    | 'normal'
    | 'bold'
    | '100'
    | '200'
    | '300'
    | '400'
    | '500'
    | '600'
    | '700'
    | '800'
    | '900';
  letterSpacing?: number;
  marginBottom?: number;
  marginTop?: number;
  opacity?: number;
};

export type DialPadStyles = {
  /** Around all the keys. */
  pad?: DialPadBoxStyle;
  key?: DialPadBoxStyle;
  /** Added to `key` while it is pressed. */
  keyPressed?: DialPadBoxStyle;
  digit?: DialPadTextStyle;
  letters?: DialPadTextStyle;
};

export type DialerStyles = DialPadStyles & {
  /** Around the whole dialer. */
  container?: DialPadBoxStyle;
  number?: DialPadTextStyle;
};

/** A soft shade inside the top edge and a faint shadow below the key. */
export const KEY_SHADOW =
  'inset 0px 5px 9px rgba(0, 0, 0, 0.035), 0px 5px 10px rgba(0, 0, 0, 0.035)';
