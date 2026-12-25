# react-native-nitro-linear-gradient

A community-maintained upgrade of [`react-native-linear-gradient`](https://github.com/react-native-linear-gradient/react-native-linear-gradient) rebuilt on [Nitro Modules](https://nitro.margelo.com/) (`HybridView`) with drop-in API parity, native Swift `CAGradientLayer` rendering on iOS, batched Kotlin `LinearGradient` shader updates on Android, and long-standing bug fixes.

## Table of Contents

- [Compatibility](#compatibility)
- [Installation](#installation)
- [Usage and Examples](#usage-and-examples)
- [Props](#props)
- [Migrating from `react-native-linear-gradient`](#migrating-from-react-native-linear-gradient)
- [Testing with Jest](#testing-with-jest)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License and Attribution](#license-and-attribution)

## Compatibility

| Requirement / Platform | Support |
| --- | --- |
| **React Native** | `>= 0.84.0` (New Architecture / Fabric only) |
| **`react-native-nitro-modules`** | `>= 0.37.0` (tested against `0.37.2`) |
| **iOS** | `15.1+` (Swift, CocoaPods, `CAGradientLayer`) — **no `tvOS`** |
| **Android** | `minSdk 24+` (Kotlin, CMake/Prefab, C++20) |
| **Web** | Not supported — use [`react-native-web-linear-gradient`](https://github.com/react-native-web-community/react-native-web-linear-gradient) |
| **Windows / tvOS / Old Architecture (Paper)** | Not supported — use [`react-native-linear-gradient`](https://github.com/react-native-linear-gradient/react-native-linear-gradient) |
| **Contributor / Build Node version** | `>= 22.22.2` (`react-native-builder-bob@0.44.2`) |

> **Note:** On iOS, `NitroLinearGradient.podspec` reads `min_ios_version_supported` from React Native and falls back to `15.1`. On Android, `compileSdkVersion` and `targetSdkVersion` default to `36` with Java/Kotlin target `17` (overridable via `rootProject.ext`).

## Installation

Install both `react-native-nitro-linear-gradient` and its peer dependency `react-native-nitro-modules`:

> **Note:** `react-native-nitro-linear-gradient` v1.0.0 is not yet published to npm. The commands below show the standard v1.0.0 installation flow.

**npm**

```sh
npm install react-native-nitro-linear-gradient react-native-nitro-modules
```

**Yarn**

```sh
yarn add react-native-nitro-linear-gradient react-native-nitro-modules
```

**pnpm**

```sh
pnpm add react-native-nitro-linear-gradient react-native-nitro-modules
```

**Bun**

```sh
bun add react-native-nitro-linear-gradient react-native-nitro-modules
```

Then install iOS CocoaPods:

```sh
cd ios && pod install
```

Android autolinks automatically via React Native and Nitro Modules (CMake/Prefab, C++20). No manual Gradle or `MainApplication` edits are required.

## Usage and Examples

Both default and named imports are supported, along with TypeScript types `LinearGradientProps` and `Point`:

```tsx
import LinearGradient, {
  LinearGradient as NamedLinearGradient,
  type LinearGradientProps,
  type Point,
} from 'react-native-nitro-linear-gradient';
```

### Basic Vertical Gradient

```tsx
import React from 'react';
import { StyleSheet, Text } from 'react-native';
import LinearGradient from 'react-native-nitro-linear-gradient';

export function VerticalExample() {
  return (
    <LinearGradient
      colors={['#4c669f', '#3b5998', '#192f6a']}
      style={styles.linearGradient}
    >
      <Text style={styles.buttonText}>Sign in</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  linearGradient: {
    flex: 1,
    paddingHorizontal: 15,
    borderRadius: 5,
  },
  buttonText: {
    fontSize: 18,
    textAlign: 'center',
    margin: 10,
    color: '#ffffff',
    backgroundColor: 'transparent',
  },
});
```

### Horizontal Gradient

```tsx
<LinearGradient
  start={{ x: 0, y: 0 }}
  end={{ x: 1, y: 0 }}
  colors={['#4c669f', '#3b5998', '#192f6a']}
  style={styles.linearGradient}
>
  <Text style={styles.buttonText}>Left to right</Text>
</LinearGradient>
```

### Custom Color Stops (`locations`)

```tsx
<LinearGradient
  start={{ x: 0.0, y: 0.25 }}
  end={{ x: 0.5, y: 1.0 }}
  locations={[0, 0.5, 0.6]}
  colors={['#4c669f', '#3b5998', '#192f6a']}
  style={styles.linearGradient}
/>
```

### Angled Gradient (`useAngle`, `angle`, `angleCenter`)

`angle` uses bearing degrees (`0` = bottom to top, `90` = left to right, `180` = top to bottom, `270` = right to left) and requires `useAngle={true}`:

```tsx
<LinearGradient
  useAngle
  angle={45}
  angleCenter={{ x: 0.5, y: 0.5 }}
  colors={['#4c669f', '#3b5998', '#192f6a']}
  style={styles.linearGradient}
/>
```

### Transparent Fading Gradient

Avoid the keyword `'transparent'`, which equals transparent black (`rgba(0, 0, 0, 0)`) and fades through gray/black. Match the RGB channels with alpha `0` instead:

```tsx
// Hex with alpha
<LinearGradient colors={['#FFFFFF00', '#FFFFFF']} style={styles.linearGradient} />

// RGBA
<LinearGradient
  colors={['rgba(255, 255, 255, 0)', 'rgba(255, 255, 255, 1)']}
  style={styles.linearGradient}
/>
```

### `PlatformColor` and `DynamicColorIOS`

Colors are automatically resolved and updated when the system appearance or accessibility contrast changes (iOS traits via `registerForTraitChanges` / `traitCollectionDidChange`; Android resource colors via `onConfigurationChanged`):

```tsx
import React from 'react';
import { DynamicColorIOS, Platform, PlatformColor } from 'react-native';
import { LinearGradient } from 'react-native-nitro-linear-gradient';

const gradientColors = Platform.select({
  ios: [
    PlatformColor('systemBlue'),
    DynamicColorIOS({ light: '#ffffff', dark: '#000000' }),
  ],
  android: [
    PlatformColor('@android:color/holo_blue_light'),
    PlatformColor('@android:color/holo_blue_dark'),
  ],
  default: ['#4c669f', '#192f6a'],
});

export function AdaptiveGradient() {
  return <LinearGradient colors={gradientColors} style={{ flex: 1 }} />;
}
```

## Props

`LinearGradient` accepts all standard React Native `ViewProps` in addition to the following props:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `colors` | `readonly ColorValue[]` | **required** | Array of at least two color values (hex, `rgb`/`rgba`, named colors, `PlatformColor`, `DynamicColorIOS`). |
| `start` | `Point` (`{ x: number; y: number }`) | `{ x: 0.5, y: 0.0 }` | Start position as a fraction of the view size from the top-left corner. |
| `end` | `Point` (`{ x: number; y: number }`) | `{ x: 0.5, y: 1.0 }` | End position as a fraction of the view size from the top-left corner. |
| `locations` | `readonly number[]` | `undefined` | Optional color stop positions (`0` to `1`). Should match the length of `colors`; when omitted, stops are evenly distributed. |
| `useAngle` | `boolean` | `false` | When `true`, computes the gradient direction from `angle` and `angleCenter` instead of `start` and `end`. |
| `angleCenter` | `Point` (`{ x: number; y: number }`) | `{ x: 0.5, y: 0.5 }` | Center point of the angled gradient as a fraction of the view size. |
| `angle` | `number` | `45` | Angle in bearing degrees (`0` = bottom→top, `90` = left→right, `180` = top→bottom, `270` = right→left). Requires `useAngle={true}`. |
| `children` | `ReactNode` | `undefined` | Optional child elements rendered over the gradient. |
| `style` | `StyleProp<ViewStyle>` | `undefined` | Standard React Native view styles (including `borderRadius` and per-corner radii / border widths). |

> **Deprecated tuple format:** Passing `[x, y]` arrays for `start`, `end`, or `angleCenter` still converts at runtime but logs a deprecation warning in `__DEV__` (once per prop). Use `{ x, y }` objects instead.

## Migrating from `react-native-linear-gradient`

### 1. Swap Packages

```sh
npm uninstall react-native-linear-gradient
npm install react-native-nitro-linear-gradient react-native-nitro-modules
cd ios && pod install
```

*(Use `yarn remove`/`yarn add`, `pnpm remove`/`pnpm add`, or `bun remove`/`bun add` as appropriate.)*

### 2. Update Imports

```diff
- import LinearGradient from 'react-native-linear-gradient';
+ import LinearGradient from 'react-native-nitro-linear-gradient';
```

Named imports (`import { LinearGradient } from 'react-native-nitro-linear-gradient'`) continue to work identically.

### Key Differences and Improvements

- **GPU-backed iOS rendering (`CAGradientLayer`):** Replaces CPU bitmap rasterization (`UIGraphicsImageRenderer` / `drawInContext:`) with a native `CAGradientLayer` and disabled implicit animations (`CATransaction.setDisableActions(true)`).
- **Equality guards:** Both Swift and Kotlin `HybridView` implementations skip redundant updates when incoming props match cached values.
- **Batched updates and recycling:** Implements Nitro's `beforeUpdate()` / `afterUpdate()` lifecycle so multi-prop updates rebuild the iOS layer or Android `LinearGradient` shader once per commit, and implements `RecyclableView` (`prepareForRecycle()`) for safe view recycling.
- **Bug fixes:**
  - Resets `locations` cleanly when removed or changed to `undefined` on Android (previously stuck on old stops).
  - Eliminates the iOS division-by-zero when `colors.length === 1` and prevents nil-color crashes by falling back to transparent (`.clear`).
  - Handles `DynamicColorIOS` safely without passing already-processed numeric ARGB sub-colors back through `processColor()` (which previously rotated color channels).
  - Converts JS unsigned 32-bit ARGB numbers on Android via `argb.toLong().toInt()` so colors with alpha `>= 0x80` are not clamped to `Int.MAX_VALUE`.
  - Uses `Double`-precision angle math with cardinal-angle snapping (`1e-6` epsilon) on both platforms to avoid `tan()` asymptotes.
  - Subtracts per-axis `borderWidth` values from corner radii on Android so inner rounded corners stay tangent to the border box.
  - Refreshes adaptive colors automatically on appearance/contrast changes on iOS and configuration changes on Android.

### Breaking Changes

- **New Architecture (Fabric) & React Native `>= 0.84.0` only.** Old Architecture (Paper) is not supported.
- **Requires `react-native-nitro-modules >= 0.37.0`** as a peer dependency.
- **Platform removals:** No `tvOS`, Windows, or Web support. (iOS `15.1+`, Android `minSdk 24+`.)
- **`setNativeProps` removed:** Deprecated in Fabric; use React state or props instead.
- **Stricter `__DEV__` warnings:** Deprecated `[x, y]` array points for `start`, `end`, and `angleCenter` warn in `__DEV__` (once per prop), as do `< 2` colors and mismatched `colors`/`locations` lengths.

## Testing with Jest

If you do not already have a Jest setup file, add one to your Jest config:

```js
setupFiles: ['<rootDir>/jest.setup.js'],
```

Then mock `react-native-nitro-linear-gradient` in `jest.setup.js` using the bundled mock, which renders a `<LinearGradient>` host element with forwarded props and children and supports both default and named imports:

```js
jest.mock('react-native-nitro-linear-gradient', () =>
  require('react-native-nitro-linear-gradient/jest/linear-gradient-mock'),
);
```

## Troubleshooting

- **iOS build errors or missing native view:** Run `cd ios && pod install` after installing both packages, and make sure you open `ios/*.xcworkspace` rather than `ios/*.xcodeproj`.
- **Clean build caches:** If stale artifacts cause linker, CMake, or JS bundling errors:
  1. Reinstall JS dependencies: `rm -rf node_modules && yarn` (or your package manager equivalent)
  2. Clean Android build cache: `(cd android && ./gradlew clean)`
  3. Reinstall Pods: `(cd ios && rm -rf Pods && pod install)`
  4. Clean Xcode build folder: **Product → Clean Build Folder** (`Shift + Cmd + K`)
- **Node version when building the library:** `react-native-builder-bob@0.44.2` requires Node `>= 22.22.2` (also supports `^24.15.0` or `>= 26.0.0`).
- **Nitro Modules peer dependency mismatch:** Ensure `react-native-nitro-modules` is `>= 0.37.0` (tested against `0.37.2`). Mismatched versions between `nitrogen`-generated bindings and the installed `react-native-nitro-modules` runtime can cause compile or runtime errors.
- **`borderRadius` on Android:** Android wraps the native gradient inside a `<View>` and subtracts per-axis `borderWidth` from corner radii to match the inner border box. If clipping does not behave as expected with nested content, apply `overflow: 'hidden'` on the container style.

For general React Native issues, see the [React Native Troubleshooting docs](https://reactnative.dev/docs/troubleshooting).

## Contributing

Requires Node `>= 22.22.2` and Yarn. Available scripts:

| Script | Description |
| --- | --- |
| `yarn nitrogen` | Regenerate Nitro C++/Swift/Kotlin bindings from `src/LinearGradient.nitro.ts` |
| `yarn nitrogen:check` | Run `nitrogen` and fail if `nitrogen/generated` has uncommitted diffs |
| `yarn typecheck` | Run TypeScript type-checking (`tsc --noEmit`) |
| `yarn build` | Build CJS, ESM, and TypeScript declaration outputs into `lib/` via `react-native-builder-bob` |
| `yarn test` | Run Jest tests |
| `yarn lint` | Lint the repository with ESLint |

Issues and pull requests are welcome at [github.com/singh29gurman/react-native-nitro-linear-gradient](https://github.com/singh29gurman/react-native-nitro-linear-gradient/issues).

## License and Attribution

This project is completely free and open source under the **MIT License** — see [LICENSE](./LICENSE). No additional copyright is claimed.

Original work: `Copyright (c) 2016 React Native Community`. Huge thanks to Brent Vatne, the React Native Community, and all contributors to [`react-native-linear-gradient`](https://github.com/react-native-linear-gradient/react-native-linear-gradient), on which this Nitro Modules upgrade is built.
