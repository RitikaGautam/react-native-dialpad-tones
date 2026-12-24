# react-native-dialpad-tones

Play DTMF (dial pad) tones when a number is pressed, like the phone's default dialer.

<img src="docs/dialer.png" width="600" alt="The dialer in its default light design, and customized with dark, rounded square keys" />

## Demo

<a href="docs/demo.mp4"><img src="docs/demo.gif" width="280" alt="Numbers being typed and deleted on the dialer" /></a>

[Watch the demo with sound](docs/demo.mp4)

## Platforms

One package and one API for:

| Platform | How the tone is made |
| --- | --- |
| React Native on Android | `ToneGenerator`, on the system's DTMF volume |
| React Native on iOS | Generated with `AVAudioEngine` |
| React Native Web | Web Audio |
| React (without React Native) | Web Audio |

There are no audio files to bundle, and it works offline. It only plays the sound: it does not place calls or send tones into a call.

## Installation

```sh
npm install react-native-dialpad-tones
```

**React Native:** rebuild the app after installing. On iOS, this depends on what your app uses:

- Swift Package Manager (the default for new apps): the next build picks up the library. To refresh it by hand, run `npx react-native spm update`.
- CocoaPods: run `npx pod-install` before you rebuild.

The library contains native code, so it does not run in Expo Go; use a development build. It needs React Native's New Architecture and is developed against React Native 0.89.

**React:** nothing else to do. `react-native` is an optional dependency and is not needed on the web.

## Usage

### Complete dialer

The number, the keys and a delete button:

```jsx
import { Dialer } from 'react-native-dialpad-tones';

<Dialer onChangeNumber={(number) => console.log(number)} />;
```

Hold `0` to type `+`, and hold the delete button to keep deleting.

It takes every `DialPad` prop below, and:

| Prop | Default | |
| --- | --- | --- |
| `number`, `onChangeNumber` | | Keep the number in your own state, for example to limit its length |
| `defaultNumber` | `''` | The number to start with |
| `formatNumber` | | Changes how the number is shown, for example to add spaces |
| `showNumber`, `showDeleteButton` | `true` | |
| `deleteIcon` | | Your own icon element |

### Only the keys

```jsx
import { DialPad } from 'react-native-dialpad-tones';

<DialPad onKeyPress={(key) => console.log(key)} />;
```

| Prop | Default | |
| --- | --- | --- |
| `onKeyPress` | | Called with the key, once per press |
| `onKeyLongPress` | | Called when a key is held for half a second |
| `playTones` | `true` | Set to `false` for silent keys |
| `volume` | `0.8` | From 0 to 1 |
| `disabled` | `false` | |
| `theme` | `'light'` | `'light'` or `'dark'`. The background is up to you |
| `colors` | | Overrides colors of the theme |
| `styles` | | Overrides styles of single parts |
| `keySize` | `79` | Diameter of a key. Texts and icons scale with it |
| `columnGap`, `rowGap` | `23`, `17` | Space between the keys |
| `showLetters` | `true` | Shows ABC, DEF, ... |
| `letters` | | Replaces the text under some keys: `{ '1': 'VM' }` |
| `renderKey` | | Draws the content of a key: `(key, { pressed }) => ...` |

### Customizing the look

The same props work on every platform:

```jsx
<Dialer
  theme="dark"
  keySize={84}
  colors={{ key: '#251d4a', keyPressed: '#5b45c9' }}
  styles={{
    key: { borderRadius: 24 },
    digit: { fontWeight: '300' },
  }}
  deleteIcon={<MyIcon />}
/>
```

- `colors`: `key`, `keyPressed`, `keyBorder`, `digit`, `letters`. For `Dialer` also `number`, `deleteButton`, `deleteIcon`.
- `styles`: `pad`, `key`, `keyPressed`, `digit`, `letters`. For `Dialer` also `container`, `number`.

For a completely different design, use your own buttons.

### Your own buttons

Play a short tone on a tap:

```jsx
import { playTone } from 'react-native-dialpad-tones';

// React Native
<Pressable onPress={() => playTone('5')} />

// React
<button onClick={() => playTone('5')}>5</button>
```

Or play it for as long as the button is held:

```jsx
import { startTone, stopTone } from 'react-native-dialpad-tones';

// React Native
<Pressable onPressIn={() => startTone('5')} onPressOut={stopTone} />

// React
<button
  onPointerDown={() => startTone('5')}
  onPointerUp={stopTone}
  onPointerLeave={stopTone}
>
  5
</button>
```

### Functions

- `playTone(key, { durationMs = 150, volume = 0.8 })`
- `startTone(key, { volume = 0.8 })`: plays until `stopTone()`
- `stopTone()`
- `isDialpadKey(value)`: checks whether a value is a valid key
- `DIALPAD_KEYS` and `DTMF_FREQUENCIES`

A key is one of `'0'` to `'9'`, `'*'` or `'#'`, always as a string. Any other key throws a `TypeError`. One tone plays at a time, so a new tone replaces the current one.

## Good to know

- **Silent mode:** like the default dialer, phones can mute the tones in silent mode. On iOS this follows the silent switch, unless your app has set its own audio session category.
- **Browsers** only allow sound after the user interacts with the page, so call these functions from a press or click.
- **Background:** on iOS and Android, a held tone stops when the app leaves the foreground.

## Example app

You need [Node.js](https://nodejs.org/) 22.11 or newer.

```sh
git clone https://github.com/RitikaGautam/react-native-dialpad-tones.git
cd react-native-dialpad-tones
corepack enable
yarn
```

| Platform | Command | You also need |
| --- | --- | --- |
| Web | `yarn example web` | A browser |
| Android | `yarn example android` | Android Studio, and a phone or emulator |
| iOS | `yarn example ios` | A Mac with Xcode. CocoaPods is not needed |

The web example has three pages: React Native Web at `/`, plain React at `/react.html` and a customized design at `/custom.html`.

The first Android and iOS builds download React Native's native code, so they can take several minutes. Later builds are much faster.

## Contributing

- [Development workflow](CONTRIBUTING.md#development-workflow)
- [Sending a pull request](CONTRIBUTING.md#sending-a-pull-request)
- [Code of conduct](CODE_OF_CONDUCT.md)

## License

MIT

---

Made with [create-react-native-library](https://github.com/callstack/react-native-builder-bob)
