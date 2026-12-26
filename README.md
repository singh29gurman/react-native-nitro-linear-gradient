# react-native-nitro-linear-gradient

A community-maintained upgrade of [`react-native-linear-gradient`](https://github.com/react-native-linear-gradient/react-native-linear-gradient) rebuilt on [Nitro Modules](https://nitro.margelo.com/) (`HybridView`) with drop-in API parity, native Swift `CAGradientLayer` rendering on iOS, batched Kotlin `LinearGradient` shader updates on Android, and long-standing bug fixes.

## Table of Contents

- [Why This Package Exists](#why-this-package-exists)
- [Compatibility](#compatibility)
- [Installation](#installation)
- [Usage and Examples](#usage-and-examples)
- [Props](#props)
- [Migrating from `react-native-linear-gradient`](#migrating-from-react-native-linear-gradient)
- [Upstream Open Issues Status (172 Issues)](#upstream-open-issues-status-172-issues)
- [Testing with Jest](#testing-with-jest)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License and Attribution](#license-and-attribution)

## Why This Package Exists

`react-native-nitro-linear-gradient` is a **community-maintained fork** of [`react-native-linear-gradient`](https://github.com/react-native-linear-gradient/react-native-linear-gradient) (forked from `v3.0.0-beta.3`).

The original package is widely used across React Native, but it has accumulated **172 open issues** (plus 10 open PRs as of `2026-12-26`) with slow release cadence and legacy architecture debt:

- **Stuck on old dual Paper + Fabric code:** Objective-C/ObjC++ on iOS (targeting iOS `9.0` + `tvOS`) and Java on Android with separate `oldarch` / `newarch` source sets.
- **Serious New Architecture bugs in `v3.0.0-beta.x`:**
  - Unconditional `colors`/`locations` reassignment on iOS Fabric commits causing main-thread CPU bitmap re-rasterization (`#723`).
  - `RCTComponentViewRegistry` recycling crashes (`#721`).
  - Raw color string crashes on Android Fabric (`#720`), invalid color string crashes (`#656`), null `Double` crashes (`#653`), and zero-width iOS crashes (`#652`).
- **Redundant native work:** Android re-allocated a new `LinearGradient` shader and invalidated the view on _every single prop setter_, and iOS drew CPU bitmaps via `UIGraphicsImageRenderer` instead of using GPU-composited `CAGradientLayer`.

This fork keeps the **exact `<LinearGradient>` API** teams already use, while rebuilding the native layer from scratch on **Nitro Modules (`HybridView`)**, **Swift (`CAGradientLayer`)**, and **Kotlin** with batched updates, equality guards, `RecyclableView`, automated tests, and active maintenance — completely free and open source under the original MIT License.

> **When to use something else:** For simple static gradients on modern React Native, React Native's built-in CSS `backgroundImage: 'linear-gradient(...)'` avoids an extra native view entirely. For Legacy Architecture (Paper), Windows, or `tvOS`, stay on [`react-native-linear-gradient`](https://github.com/react-native-linear-gradient/react-native-linear-gradient). For Web, use [`react-native-web-linear-gradient`](https://github.com/react-native-web-community/react-native-web-linear-gradient).

## Compatibility

| Requirement / Platform                        | Support                                                                                                                                  |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **React Native**                              | `>= 0.84.0` (New Architecture / Fabric only)                                                                                             |
| **`react-native-nitro-modules`**              | `>= 0.37.0` (tested against `0.37.2`)                                                                                                    |
| **iOS**                                       | `15.1+` (Swift, CocoaPods, `CAGradientLayer`) — **no `tvOS` or SwiftPM yet**                                                             |
| **Android**                                   | `minSdk 24+` (Kotlin, CMake/Prefab, C++20; AGP `8` & `9` compatible)                                                                     |
| **Web**                                       | Not supported — use [`react-native-web-linear-gradient`](https://github.com/react-native-web-community/react-native-web-linear-gradient) |
| **Windows / tvOS / Old Architecture (Paper)** | Not supported — use [`react-native-linear-gradient`](https://github.com/react-native-linear-gradient/react-native-linear-gradient)       |
| **Contributor / Build Node version**          | `>= 22.22.2` (`react-native-builder-bob@0.44.2`)                                                                                         |

> **Note:** On iOS, `NitroLinearGradient.podspec` reads `min_ios_version_supported` from React Native and falls back to `15.1`. Because `react-native-nitro-modules@0.37.2` ships CocoaPods only (no `Package.swift`), new apps on **React Native `0.89+`** must opt into CocoaPods (e.g., `--skip-spm`). On Android, `compileSdkVersion` and `targetSdkVersion` default to `36` with Java/Kotlin target `17` (overridable via `rootProject.ext`), and `android/build.gradle` only applies `org.jetbrains.kotlin.android` when AGP built-in Kotlin is absent.

## Installation

Install both `react-native-nitro-linear-gradient` and its peer dependency `react-native-nitro-modules`:

> **Note:** During the `1.0.0-beta.x` prerelease, append `@next` to `react-native-nitro-linear-gradient` (for example, `react-native-nitro-linear-gradient@next`).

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

| Prop          | Type                                 | Default              | Description                                                                                                                         |
| ------------- | ------------------------------------ | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `colors`      | `readonly ColorValue[]`              | **required**         | Array of at least two color values (hex, `rgb`/`rgba`, named colors, `PlatformColor`, `DynamicColorIOS`).                           |
| `start`       | `Point` (`{ x: number; y: number }`) | `{ x: 0.5, y: 0.0 }` | Start position as a fraction of the view size from the top-left corner.                                                             |
| `end`         | `Point` (`{ x: number; y: number }`) | `{ x: 0.5, y: 1.0 }` | End position as a fraction of the view size from the top-left corner.                                                               |
| `locations`   | `readonly number[]`                  | `undefined`          | Optional color stop positions (`0` to `1`). Should match the length of `colors`; when omitted, stops are evenly distributed.        |
| `useAngle`    | `boolean`                            | `false`              | When `true`, computes the gradient direction from `angle` and `angleCenter` instead of `start` and `end`.                           |
| `angleCenter` | `Point` (`{ x: number; y: number }`) | `{ x: 0.5, y: 0.5 }` | Center point of the angled gradient as a fraction of the view size.                                                                 |
| `angle`       | `number`                             | `45`                 | Angle in bearing degrees (`0` = bottom→top, `90` = left→right, `180` = top→bottom, `270` = right→left). Requires `useAngle={true}`. |
| `children`    | `ReactNode`                          | `undefined`          | Optional child elements rendered over the gradient.                                                                                 |
| `style`       | `StyleProp<ViewStyle>`               | `undefined`          | Standard React Native view styles (including `borderRadius` and per-corner radii / border widths).                                  |

> **Deprecated tuple format:** Passing `[x, y]` arrays for `start`, `end`, or `angleCenter` still converts at runtime but logs a deprecation warning in `__DEV__` (once per prop). Use `{ x, y }` objects instead.

## Migrating from `react-native-linear-gradient`

### 1. Swap Packages

```sh
npm uninstall react-native-linear-gradient
npm install react-native-nitro-linear-gradient react-native-nitro-modules
cd ios && pod install
```

_(Use `yarn remove`/`yarn add`, `pnpm remove`/`pnpm add`, or `bun remove`/`bun add` as appropriate.)_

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
  - Passes a stable empty array (`[]`) for unset/cleared `locations` and `borderRadii` so Fabric's `undefined` → `null` serialization does not fail Nitro's `std::optional<std::vector<double>>` converter, and treats empty `locations` as even stops on both platforms.
  - Wraps the native Nitro gradient view inside a standard `<View>` on **both** Android and iOS so children always render above the opaque `CAGradientLayer` on iOS (avoiding `RCTViewComponentView` `setContentView:` z-order hiding) and applies `overflow: 'hidden'` on the inner iOS gradient view so asymmetric `borderRadius` corners never cover outer borders while keeping outer shadows unclipped.
  - Stabilizes normalized `colors`, `locations`, `borderRadii`, and iOS inner border style references by value so inline arrays/styles continue hitting Nitro's `ReactProp` cache.
  - Aligns non-finite (`NaN` / `±Infinity`) angle/point handling on iOS with Android by clearing the gradient (including guarding trait-change refreshes so cleared gradients stay clear across dark-mode toggles).
  - Guards `apply plugin: "org.jetbrains.kotlin.android"` in `android/build.gradle` for AGP 9 built-in Kotlin compatibility alongside AGP 8.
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

## Upstream Open Issues Status (172 Issues)

Every open issue from [`react-native-linear-gradient/react-native-linear-gradient`](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues) was reviewed against this rewrite. Issues marked **Partial / Unverified** or **Not Solved** are called out honestly — PRs and modern RN `0.84+` repros are welcome!

Total open issues audited: **172** (PRs excluded; fetched from the upstream GitHub API on `2026-12-26`).

| Status                  | Count | Meaning                                                                                        |
| ----------------------- | ----: | ---------------------------------------------------------------------------------------------- |
| ✅ Solved               |    64 | Addressed directly by this rewrite and verified in code/tests                                  |
| ⚠️ Partial / Unverified |    23 | Likely fixed or changed, but original repro/feature was not separately verified                |
| ❌ Not Solved           |    22 | Feature request, platform removal, or enhancement not implemented in v1.0                      |
| ➖ N/A / Out of Scope   |    63 | Usage question, unrelated library, duplicate/empty report, or legacy pre-RN-0.70 / Paper issue |

<details>
<summary>View complete list of all 172 upstream open issues</summary>

| Issue                                                                                           | Title                                                                                                                                                                                            | Status                  | Notes                                                                                                                            |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| [#723](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/723) | iOS: gradients re-rasterize on every Fabric commit (New Arch) — main-thread hangs                                                                                                                | ✅ Solved               | iOS uses GPU `CAGradientLayer`, equality guards, `useStableValue`, and `beforeUpdate`/`afterUpdate` batching                     |
| [#721](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/721) | Fabric crashed report BVLinearGradient                                                                                                                                                           | ✅ Solved               | Replaced Fabric `RNLinearGradient` with Nitro `HybridView`, `RecyclableView`, and `_didDropView` guard                           |
| [#720](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/720) | [v3 / New Architecture] Unexpected color type at index 0: String. Expected Map (PlatformColor) or Number (processed color).                                                                      | ✅ Solved               | `src/colors.ts` normalizes all color strings via `processColor()` in JS before sending `argb`                                    |
| [#719](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/719) | Invariant Violation: requireNativeComponent: "LinearGradientView" was not found in the UIManager.                                                                                                | ➖ N/A / Out of Scope   | Unrelated component name (`LinearGradientView` / different library or stale linking)                                             |
| [#713](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/713) | Why not exist the radial gradient?                                                                                                                                                               | ❌ Not Solved           | Only linear gradients are implemented; radial gradients are out of scope for v1.0                                                |
| [#706](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/706) | Publishing to NPM?                                                                                                                                                                               | ➖ N/A / Out of Scope   | Upstream npm publish question; this fork targets its own `react-native-nitro-linear-gradient` package                            |
| [#691](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/691) | Gradient from transparent to white shows as grey                                                                                                                                                 | ➖ N/A / Out of Scope   | Expected `transparent` (`rgba(0,0,0,0)`) interpolation behavior; documented in Transparent Fading section                        |
| [#689](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/689) | @3.0.0-alpha.1 unexpected Gradient vector When i want gradient from top to bottom or bottom to top                                                                                               | ⚠️ Partial / Unverified | Needs user repro; default/angle vector math uses `Double` precision and matches Android/iOS in example tests                     |
| [#688](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/688) | @3.0.0-alpha.1 applies unexpected default padding on react-native@0.80.0                                                                                                                         | ⚠️ Partial / Unverified | No default padding is added here; not reproduced in example app on RN 0.88.2                                                     |
| [#684](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/684) | Linear gradient doesn't behave the same on iOS as it used to.                                                                                                                                    | ⚠️ Partial / Unverified | Legacy v2.8.3 iOS `UIGraphicsImageRenderer` behavior replaced by `CAGradientLayer`; needs original repro                         |
| [#683](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/683) | View config not found for component 'BVLienearGradient'                                                                                                                                          | ✅ Solved               | Uses Nitro `HybridView` + inlined `NITRO_LINEAR_GRADIENT_CONFIG` (no `BVLinearGradient` view config)                             |
| [#682](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/682) | Nesting child's gradient is broken                                                                                                                                                               | ⚠️ Partial / Unverified | iOS wraps `<NativeLinearGradient>` in `<View>` with sibling children; deeply nested repro not separately tested                  |
| [#677](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/677) | RN0.77.0 paddingHorizontal don't work ，maybe RCTLegacyViewManagerInteropComponentView                                                                                                           | ✅ Solved               | Replaced `RCTLegacyViewManagerInteropComponentView` with native Nitro Fabric view wrapped in `<View>`                            |
| [#676](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/676) | UI changes not reflecting when component is wrapped in LinearGradient component                                                                                                                  | ⚠️ Partial / Unverified | Children render as siblings inside `<View>` above gradient; specific app repro not tested                                        |
| [#674](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/674) | (NOBRIDGE) ERROR Warning: TypeError: Cannot read property 'bubblingEventTypes' of null                                                                                                           | ✅ Solved               | Inlined `NITRO_LINEAR_GRADIENT_CONFIG` defines `bubblingEventTypes: {}` (parity-tested in Jest)                                  |
| [#672](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/672) | Issue with Location Props After SDK Update                                                                                                                                                       | ⚠️ Partial / Unverified | Kotlin `LinearGradientView` handles `locations` cleanly and resets on empty; needs original SDK repro                            |
| [#670](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/670) | When the pageView child element of react-native-pager-view is DraggableFlatList, it causes the pageView to be unable to scroll                                                                   | ➖ N/A / Out of Scope   | Unrelated `react-native-pager-view` / `DraggableFlatList` issue                                                                  |
| [#669](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/669) | Are the results of start and end angle calculations equivalent to those calculated using useAngle?                                                                                               | ➖ N/A / Out of Scope   | Question about `start`/`end` vs `useAngle` math (angle uses bearing degrees with corner projection)                              |
| [#668](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/668) | RN 0.75 ios new arch padding issue                                                                                                                                                               | ✅ Solved               | Outer `<View>` wrapper + `StyleSheet.absoluteFill` fills the full padding box on iOS Fabric                                      |
| [#667](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/667) | ios not rendering svg with a gradient                                                                                                                                                            | ➖ N/A / Out of Scope   | Unrelated `react-native-svg` issue                                                                                               |
| [#663](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/663) | Adjust ReadMe                                                                                                                                                                                    | ✅ Solved               | README installation steps explicitly include `cd ios && pod install`                                                             |
| [#662](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/662) | onPress is not working with liner gradient text                                                                                                                                                  | ➖ N/A / Out of Scope   | Usage question about `onPress` with masked gradient text                                                                         |
| [#660](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/660) | storybook run time facing issue: (0 , _index.requireNativeComponent) is not a function                                                                                                           | ➖ N/A / Out of Scope   | Storybook/Web `requireNativeComponent` error; Web is unsupported in v1.0                                                         |
| [#659](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/659) | LinearGradient colors and locations props should be arrays of the same length - WARNING                                                                                                          | ⚠️ Partial / Unverified | JS still warns in `__DEV__` when `colors.length !== locations.length` and slices to `colors.length`                              |
| [#658](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/658) | "BVLinearGradient" was not found in the UIManager                                                                                                                                                | ✅ Solved               | No `BVLinearGradient` UIManager lookup; uses Nitro autolinking                                                                   |
| [#657](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/657) | Why do you implement background color gradients by adding new components?                                                                                                                        | ➖ N/A / Out of Scope   | Architecture question; this package stays a dedicated component rather than patching `ReactViewGroup`                            |
| [#656](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/656) | App Crashes Due to Unhandled Invalid Color String passed to LinearGradient Component                                                                                                             | ✅ Solved               | Invalid color strings warn in `__DEV__` and fall back to transparent (`{ argb: 0 }`) without crashing                            |
| [#654](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/654) | 'BVLinearGradient' not found Linker command failed with exit code 1 (use -v to see invocation)                                                                                                   | ✅ Solved               | Legacy `BVLinearGradient` ObjC linker issue removed (Swift Nitro pod + autolinking)                                              |
| [#653](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/653) | Crash on Android: Attempt to invoke virtual method 'int java.lang.Double.intValue()' on a null object reference                                                                                  | ✅ Solved               | Java `LinearGradientView` replaced with null-safe Kotlin + `EMPTY_NUMBERS = []`                                                  |
| [#652](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/652) | crash on iOS 17+ when using a LinearGradient with width = 0                                                                                                                                      | ✅ Solved               | `CAGradientLayer` + `bounds.width > 0 && bounds.height > 0` guard replaces `UIGraphicsImageRenderer`                             |
| [#649](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/649) | report hint error in typescript                                                                                                                                                                  | ⚠️ Partial / Unverified | Screenshot-only TypeScript report; `LinearGradientProps` now extends `ViewProps` with strict TS 5.9                              |
| [#648](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/648) | Border gradient support                                                                                                                                                                          | ❌ Not Solved           | Dedicated gradient-border prop is not implemented (wrapper workaround only)                                                      |
| [#647](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/647) | Type 'OpaqueColorValue' is not assignable to type 'string \| number'                                                                                                                             | ✅ Solved               | `colors` is typed as `readonly ColorValue[]` (accepts `PlatformColor` / `OpaqueColorValue`)                                      |
| [#646](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/646) | Can't use the library _I'm new_                                                                                                                                                                  | ❌ Not Solved           | Web (`react-native-web`) is not supported in v1.0                                                                                |
| [#645](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/645) | Overflow ellipsis invalid?                                                                                                                                                                       | ➖ N/A / Out of Scope   | Unrelated third-party `LinearGradientText` wrapper issue                                                                         |
| [#642](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/642) | X axis label not showing                                                                                                                                                                         | ➖ N/A / Out of Scope   | Empty/unrelated chart X-axis label issue                                                                                         |
| [#641](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/641) | LinearGradient looks off on physical android devices                                                                                                                                             | ⚠️ Partial / Unverified | Rewritten Kotlin `LinearGradientView`; physical-device repro not verified                                                        |
| [#640](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/640) | not working with new architecture                                                                                                                                                                | ✅ Solved               | Native Nitro `HybridView` built exclusively for New Architecture / Fabric                                                        |
| [#639](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/639) | Gradient not being updated with initial props when {x=0, y=0}                                                                                                                                    | ✅ Solved               | Nitro `ReactProp::isProvided()` tracks explicit props independently of `{ x: 0, y: 0 }` values                                   |
| [#628](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/628) | It looks wrong in emulator (android)                                                                                                                                                             | ⚠️ Partial / Unverified | Hardware-accelerated `LinearGradient` shader on Android; specific emulator repro not tested                                      |
| [#622](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/622) | react-native-linear-gradient is not fabric compatible yet                                                                                                                                        | ✅ Solved               | Native Fabric compatibility via Nitro `HybridView`                                                                               |
| [#612](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/612) | Error while updating property 'endPoint' of a view managed by: BVLinearGradient                                                                                                                  | ✅ Solved               | `convertPoint()` falls back to default points when `start`/`end` is `null`/`undefined`                                           |
| [#593](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/593) | can anyone provide fix for fabric support for new architecture for react native 0.70+ version.                                                                                                   | ✅ Solved               | Fabric / New Architecture support via Nitro `HybridView` (RN `>= 0.84.0`)                                                        |
| [#592](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/592) | Add Support for React Native MACOS                                                                                                                                                               | ❌ Not Solved           | macOS is not supported in v1.0 (iOS + Android only)                                                                              |
| [#591](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/591) | The `locations` prop does not accept value > 1 on iOS                                                                                                                                            | ⚠️ Partial / Unverified | `CAGradientLayer` replaces `CGContextDrawLinearGradient`; `locations > 1` on iOS not yet device-tested                           |
| [#589](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/589) | same error                                                                                                                                                                                       | ➖ N/A / Out of Scope   | Duplicate/missing-context Windows/environment report                                                                             |
| [#584](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/584) | "'React/RCTViewComponentView.h' file not found" in react 0.71.2 with İOS run                                                                                                                     | ✅ Solved               | Old RN 0.71 ObjC++ header issue eliminated; requires RN `>= 0.84.0` + Nitro                                                      |
| [#582](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/582) | Taking to much time to load ("react-native-linear-gradient": "2.6.2")                                                                                                                            | ✅ Solved               | Eliminated redundant redraws/allocations via equality guards, batching, and `useStableValue`                                     |
| [#581](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/581) | Does this package supports react-native-web ?                                                                                                                                                    | ❌ Not Solved           | Web (`react-native-web`) is not supported in v1.0                                                                                |
| [#579](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/579) | Support borderTopStartRadius,borderBottomStartRadius,borderTopEndRadius,borderBottomEndRadius                                                                                                    | ❌ Not Solved           | Logical radii (`borderTopStartRadius`/`EndRadius`, etc.) are not mapped yet in `getAndroidBorderRadii`                           |
| [#578](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/578) | Error: error while updating property 'startpoint' of a view managed by bvlineargradient. Null                                                                                                    | ✅ Solved               | `convertPoint()` guards `null`/`undefined` for `startPoint`/`endPoint`/`angleCenter`                                             |
| [#577](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/577) | Library not found for -lBVLinearGradient with Mac M1 and Xcode 13                                                                                                                                | ✅ Solved               | Legacy `-lBVLinearGradient` static lib removed; uses Swift Nitro CocoaPod                                                        |
| [#576](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/576) | angel not working with version 2.6.2                                                                                                                                                             | ⚠️ Partial / Unverified | `useAngle={true}` is required (matches original API) and tested across cardinal/diagonal/wrapped angles                          |
| [#575](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/575) | react-native-linear-gradient is not fabric compatible yet                                                                                                                                        | ✅ Solved               | Native Fabric compatibility via Nitro `HybridView`                                                                               |
| [#574](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/574) | Noisy Gradient                                                                                                                                                                                   | ❌ Not Solved           | Noise/grain shader effect is not implemented                                                                                     |
| [#573](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/573) | Unimplemented component <BVLinearGradient>                                                                                                                                                       | ✅ Solved               | Replaced `BVLinearGradient` with autolinked Nitro `HybridView`                                                                   |
| [#572](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/572) | Color picker render                                                                                                                                                                              | ➖ N/A / Out of Scope   | Usage question about building a color picker UI                                                                                  |
| [#570](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/570) | This package is unmaintained and causes significant degradation in app start up time.                                                                                                            | ➖ N/A / Out of Scope   | Meta issue flagging upstream as unmaintained; this fork actively upgrades it to Nitro                                            |
| [#559](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/559) | BVLinearGradient.o ld: symbol(s) not found for architecture x86_64                                                                                                                               | ✅ Solved               | Legacy `BVLinearGradient` ObjC pod removed; Swift `NitroLinearGradient` pod builds cleanly with `DEFINES_MODULE=YES`             |
| [#554](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/554) | Library not found for -lBVLinearGradient after upgrading my Xcode                                                                                                                                | ✅ Solved               | Legacy `-lBVLinearGradient` static lib removed                                                                                   |
| [#553](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/553) | "react-native-linear-gradient": "^2.5.6", throwing error after upgrading React Native 0.67.3 in iOS                                                                                              | ✅ Solved               | Legacy `RCTViewManager`/`RCTView` ObjC classes removed                                                                           |
| [#552](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/552) | Fabric Support                                                                                                                                                                                   | ✅ Solved               | Fabric support implemented via Nitro `HybridView`                                                                                |
| [#551](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/551) | Invariant Violation: requireNativeComponent: "BVLinearGradient" was not found in the UIManager.                                                                                                  | ✅ Solved               | Legacy `BVLinearGradient` UIManager registration removed                                                                         |
| [#550](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/550) | How can implement dark mode in this? I mean to say is there any way i can switch the gradient colors using button?                                                                               | ➖ N/A / Out of Scope   | Usage question; adaptive `PlatformColor` / `DynamicColorIOS` is supported and documented                                         |
| [#546](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/546) | nsnull                                                                                                                                                                                           | ➖ N/A / Out of Scope   | Empty issue (`nsnull`) with no details                                                                                           |
| [#545](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/545) | 'React/RCTBridgeModule.h' file not found                                                                                                                                                         | ✅ Solved               | Legacy `RCTBridgeModule.h` ObjC imports removed                                                                                  |
| [#544](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/544) | Gradient drops colors with `react-native-reanimated` v2 animated props                                                                                                                           | ⚠️ Partial / Unverified | `react-native-reanimated` `useAnimatedProps` color animation is not yet verified in this repo                                    |
| [#543](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/543) | Location values less than 0 and greater than 1 work on Android but not iOS                                                                                                                       | ⚠️ Partial / Unverified | `CAGradientLayer` replaces `CGContextDrawLinearGradient`; `locations` outside `[0, 1]` on iOS not yet device-tested              |
| [#542](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/542) | Unable to replicate css gradients                                                                                                                                                                | ➖ N/A / Out of Scope   | Usage question about layering multiple CSS gradients                                                                             |
| [#541](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/541) | Lack of Documention on start, end and Location                                                                                                                                                   | ✅ Solved               | README documents `start`, `end`, `locations`, `useAngle`, `angle`, and `angleCenter`                                             |
| [#538](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/538) | Invariant Violation: View config getter callback for component `BVLinearGradient` must be a function (received `undefined`).                                                                     | ✅ Solved               | Uses inlined `NITRO_LINEAR_GRADIENT_CONFIG` with `getHostComponent` (no `BVLinearGradient` view config)                          |
| [#537](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/537) | Styles in props gives typescript error                                                                                                                                                           | ✅ Solved               | `LinearGradientProps` explicitly extends `ViewProps` and includes `style?: StyleProp<ViewStyle>`                                 |
| [#535](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/535) | CocoaPods Install Error                                                                                                                                                                          | ➖ N/A / Out of Scope   | Legacy RN/CocoaPods environment setup question                                                                                   |
| [#533](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/533) | /node_modules/react-native-linear-gradient/android/build/intermediates/compiled_local_resources/release/out' is not a readable directory.                                                        | ➖ N/A / Out of Scope   | Legacy RN 0.63.4 Android Gradle build issue; requires RN `>= 0.84.0`                                                             |
| [#530](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/530) | Macbook M1 archive for test flight error: architecture armv7                                                                                                                                     | ➖ N/A / Out of Scope   | Legacy Xcode/M1 `armv7` archive issue                                                                                            |
| [#526](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/526) | Gradients sometimes interfering with child component rendering on Android                                                                                                                        | ✅ Solved               | Android wraps `<NativeLinearGradient>` in `<View>` and renders children after it as siblings                                     |
| [#525](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/525) | Gradient on border color                                                                                                                                                                         | ❌ Not Solved           | Border-only gradient prop is not implemented                                                                                     |
| [#523](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/523) | not working in web                                                                                                                                                                               | ❌ Not Solved           | Web (`react-native-web`) is not supported in v1.0                                                                                |
| [#522](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/522) | width property throws error                                                                                                                                                                      | ✅ Solved               | `style?: StyleProp<ViewStyle>` supports `width` and all `ViewStyle` properties                                                   |
| [#521](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/521) | -native link                                                                                                                                                                                     | ➖ N/A / Out of Scope   | Empty issue (`-native link`)                                                                                                     |
| [#520](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/520) | This error is showing on my device which is connected through USB on android please help....                                                                                                     | ➖ N/A / Out of Scope   | Screenshot-only legacy Android USB device question                                                                               |
| [#518](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/518) | borderRadius does not work when overflow: visible on iOS                                                                                                                                         | ✅ Solved               | Inner iOS `<NativeLinearGradient>` applies corner radii + `overflow: "hidden"` independently of outer `<View>`                   |
| [#517](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/517) | Dynamic colors in linear gradient not working.                                                                                                                                                   | ➖ N/A / Out of Scope   | Usage question; dynamic `colors` array updates are supported and stress-tested                                                   |
| [#514](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/514) | gradlew assembleRelease failed for task ':app:checkReleaseDuplicateClasses'                                                                                                                      | ➖ N/A / Out of Scope   | Legacy Android Gradle duplicate-class issue                                                                                      |
| [#513](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/513) | How to change the gradient color on press                                                                                                                                                        | ➖ N/A / Out of Scope   | Usage question about changing colors on press                                                                                    |
| [#512](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/512) | four or more than four colours not working on andoird, on iOS working fine                                                                                                                       | ⚠️ Partial / Unverified | Kotlin view supports arbitrary stop counts (tested with 5, 8, and 20 stops in example stress test); original repro not tested    |
| [#511](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/511) | in project build with react-native 0.63.2 cannot build success                                                                                                                                   | ➖ N/A / Out of Scope   | Legacy RN 0.63.2 podspec `React-Core` issue                                                                                      |
| [#508](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/508) | Opacity stops                                                                                                                                                                                    | ❌ Not Solved           | Separate `opacity` stop array prop is not implemented                                                                            |
| [#506](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/506) | Add support for react-native-macos                                                                                                                                                               | ❌ Not Solved           | macOS is not supported in v1.0 (iOS + Android only)                                                                              |
| [#504](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/504) | Use a Gradient on top of an image                                                                                                                                                                | ➖ N/A / Out of Scope   | Usage question about overlaying a gradient on an `<Image>`                                                                       |
| [#503](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/503) | requireNativeComponent: "BVLinearGradient" was not found in the UIManager.                                                                                                                       | ✅ Solved               | Legacy `BVLinearGradient` UIManager registration removed                                                                         |
| [#502](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/502) | PlatformColor support                                                                                                                                                                            | ✅ Solved               | `PlatformColor` supported on iOS (39-color allowlist + `UIColor(named:)`) and Android (`ColorPropConverter.resolveResourcePath`) |
| [#499](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/499) | iOS14, xCode 12 beta: Showing Recent Errors Only Library not found for -lBVLinearGradient                                                                                                        | ✅ Solved               | Legacy `-lBVLinearGradient` static lib removed                                                                                   |
| [#497](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/497) | 'react-native-linear-gradient' doesn't work on windows. "BVLinerGrdient" was not found in the UIManager.                                                                                         | ❌ Not Solved           | Windows is not supported in v1.0 (iOS + Android only)                                                                            |
| [#496](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/496) | New Release Tag Needed - Current Tag 2.5.6 includes outdated deployment_target that is not accepted by App Store                                                                                 | ➖ N/A / Out of Scope   | Upstream v2.5.6 deployment target release-tag request; iOS floor is now `15.1+`                                                  |
| [#495](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/495) | Ripple effect does not work on button in android                                                                                                                                                 | ➖ N/A / Out of Scope   | Android ripple belongs on `Pressable`/`TouchableNativeFeedback` above/around the gradient view                                   |
| [#494](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/494) | It builds the application but gives an error when I want to archive it.                                                                                                                          | ✅ Solved               | Legacy `-lBVLinearGradient` static lib removed                                                                                   |
| [#490](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/490) | Fix README                                                                                                                                                                                       | ✅ Solved               | README CocoaPods cleanup command is updated to `rm -rf Pods && pod install`                                                      |
| [#487](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/487) | invariant violation: text string must be rendered within a <Text> component                                                                                                                      | ➖ N/A / Out of Scope   | Unrelated `expo-linear-gradient` / Vue Native issue                                                                              |
| [#486](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/486) | error when trying to build a release                                                                                                                                                             | ➖ N/A / Out of Scope   | Legacy `com.BV.LinearGradient.BuildConfig` duplicate error; namespace is now `com.margelo.nitro.nitrolineargradient`             |
| [#483](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/483) | react-native-linear-gradient does not work on expo-cli                                                                                                                                           | ➖ N/A / Out of Scope   | Legacy Expo Go / `expo-cli` incompatibility; Nitro requires dev builds / prebuild                                                |
| [#482](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/482) | Error build Android                                                                                                                                                                              | ✅ Solved               | Android namespace changed from `com.BV.LinearGradient` to `com.margelo.nitro.nitrolineargradient`                                |
| [#481](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/481) | Why iOS set masksToBounds = YES; the shadow didn't work                                                                                                                                          | ✅ Solved               | Outer `<View>` has no `masksToBounds`; shadows stay unclipped while inner gradient clips corners                                 |
| [#477](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/477) | LinearGradient doesnot work on UWP                                                                                                                                                               | ❌ Not Solved           | Windows UWP is not supported in v1.0                                                                                             |
| [#476](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/476) | iOS build: command ld failed with a nozero exit code                                                                                                                                             | ✅ Solved               | Legacy Xcode/DerivedData `BVLinearGradient` build error removed                                                                  |
| [#475](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/475) | setNativeProps() not working in android                                                                                                                                                          | ❌ Not Solved           | `setNativeProps()` was intentionally removed (deprecated in Fabric)                                                              |
| [#474](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/474) | white turns black on IOS                                                                                                                                                                         | ⚠️ Partial / Unverified | iOS rewritten with `CAGradientLayer` and `argb >>> 0`; original repro not tested                                                 |
| [#473](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/473) | LinearGradient does not work on Android.                                                                                                                                                         | ➖ N/A / Out of Scope   | Legacy RN/Android environment issue from 2020                                                                                    |
| [#471](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/471) | library not found for -lBVLinearGradient RN0.59.10                                                                                                                                               | ✅ Solved               | Legacy `-lBVLinearGradient` RN 0.59 issue removed                                                                                |
| [#469](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/469) | when i install the linear gradient library my app crashes with the response undefined is not an object(evaluating 'colors.map') this happens in android                                          | ✅ Solved               | `normalizeColors()` guards non-array `colors` without calling `.map` on `undefined`                                              |
| [#467](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/467) | Overlay with React Navigation                                                                                                                                                                    | ➖ N/A / Out of Scope   | Usage question about React Navigation background gradients                                                                       |
| [#466](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/466) | linker command failed with exit code 1                                                                                                                                                           | ➖ N/A / Out of Scope   | Legacy screenshot-only linker error                                                                                              |
| [#465](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/465) | Build input file cannot be found                                                                                                                                                                 | ➖ N/A / Out of Scope   | Legacy `BVLinearGradient` Xcode build path error                                                                                 |
| [#463](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/463) | Locations don't seem to be even                                                                                                                                                                  | ➖ N/A / Out of Scope   | Usage question about `locations` spacing                                                                                         |
| [#462](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/462) | When size too large gradient will not work in iOS                                                                                                                                                | ✅ Solved               | iOS uses GPU-composited `CAGradientLayer` (no giant CPU bitmap backing image)                                                    |
| [#459](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/459) | crash when i install library in new version                                                                                                                                                      | ➖ N/A / Out of Scope   | Legacy RN 0.61.5 crash report with no details                                                                                    |
| [#458](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/458) | Does it is supported repeating-linear-gradient()                                                                                                                                                 | ❌ Not Solved           | `repeating-linear-gradient()` is not implemented                                                                                 |
| [#457](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/457) | Is there any way to add ripple effect like TouchableOpacity using onPress?                                                                                                                       | ➖ N/A / Out of Scope   | Usage question about ripple feedback                                                                                             |
| [#455](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/455) | App Crashes after installing library react-native-linear-gradient                                                                                                                                | ➖ N/A / Out of Scope   | Legacy RN 0.61.5 crash report with no details                                                                                    |
| [#454](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/454) | library not found for -LBVLinearGradient                                                                                                                                                         | ✅ Solved               | Legacy `-lBVLinearGradient` static lib removed                                                                                   |
| [#453](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/453) | Gradient or text within gradient does not render                                                                                                                                                 | ➖ N/A / Out of Scope   | Legacy RN `< 0.60` manual linking issue                                                                                          |
| [#451](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/451) | Task :react-native-linear-gradient:compileDebugJavaWithJavac FAILED                                                                                                                              | ➖ N/A / Out of Scope   | Legacy RN `< 0.60` → `0.60` migration Gradle failure                                                                             |
| [#448](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/448) | React/RCTView.h' file not found                                                                                                                                                                  | ➖ N/A / Out of Scope   | Legacy Xcode 11 `React/RCTView.h` header issue                                                                                   |
| [#442](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/442) | Invariant Violation: [67,"RCTView",51,{"position":"absolute","bottom":0,"left":0,"right":0,"height":3,"width":"<<NaN>>","backgroundColor":1299890618}] is not usable as a native method argument | ➖ N/A / Out of Scope   | Unrelated `RCTView` `width: "<<NaN>>"` layout error                                                                              |
| [#440](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/440) | Using colors with percent throws error                                                                                                                                                           | ➖ N/A / Out of Scope   | CSS percentage stop syntax (`"50%"`) is not supported; `locations` expects `0`–`1` numbers                                       |
| [#433](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/433) | color banding on android                                                                                                                                                                         | ❌ Not Solved           | Android `Paint.isDither` option is not yet implemented                                                                           |
| [#432](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/432) | Can we make square timer using this                                                                                                                                                              | ➖ N/A / Out of Scope   | Unrelated feature question (square timer UI)                                                                                     |
| [#431](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/431) | react-native-linear-gradient:generateDebugRFile FAILED                                                                                                                                           | ➖ N/A / Out of Scope   | Legacy RN 2019 `generateDebugRFile` Gradle failure                                                                               |
| [#428](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/428) | Enable Autolinking                                                                                                                                                                               | ✅ Solved               | Autolinking enabled for both React Native and Nitro Modules                                                                      |
| [#425](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/425) | How to use useAngle                                                                                                                                                                              | ✅ Solved               | README documents `useAngle`, `angle`, and `angleCenter` with examples                                                            |
| [#424](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/424) | App crashes returns error                                                                                                                                                                        | ⚠️ Partial / Unverified | No stack details beyond generic HostFunction error; full Nitro rewrite passes fuzz/stress tests                                  |
| [#421](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/421) | 6.6.1 crashed when connect to peripheral device on real phone                                                                                                                                    | ➖ N/A / Out of Scope   | Unrelated `react-native-ble-manager` issue                                                                                       |
| [#420](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/420) | FAILURE: Build failed with an exception. Changing the value for a property with a final value has been deprecated                                                                                | ➖ N/A / Out of Scope   | Legacy 2019 Gradle property deprecation issue                                                                                    |
| [#416](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/416) | Diagonal gradients are not working                                                                                                                                                               | ➖ N/A / Out of Scope   | Usage question about diagonal `start`/`end` coordinates                                                                          |
| [#415](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/415) | Bundle Error after installing the package                                                                                                                                                        | ➖ N/A / Out of Scope   | Legacy 2019 bundler error screenshot                                                                                             |
| [#413](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/413) | Fetch gradient color at specific position                                                                                                                                                        | ❌ Not Solved           | Color sampling API (`fetch color at position`) is not implemented                                                                |
| [#412](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/412) | IOS Lexical or preprocessor issue                                                                                                                                                                | ➖ N/A / Out of Scope   | Legacy 2019 iOS lexical/preprocessor conflict                                                                                    |
| [#410](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/410) | AnimatedGradientTransition is not working as expected                                                                                                                                            | ➖ N/A / Out of Scope   | Example `AnimatedGradientTransition` demo issue; not part of library API                                                         |
| [#409](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/409) | Can't find libBVLinearGradient.a (PODS) when installing                                                                                                                                          | ✅ Solved               | Legacy `libBVLinearGradient.a` manual linking removed                                                                            |
| [#406](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/406) | 'folly/Portability.h' file not found in JSBundleType.h                                                                                                                                           | ➖ N/A / Out of Scope   | Legacy RN 2019 `folly/Portability.h` header error                                                                                |
| [#402](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/402) | Can't use lineargradient in react native web app                                                                                                                                                 | ❌ Not Solved           | Web (`react-native-web`) is not supported in v1.0                                                                                |
| [#394](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/394) | Not working on Android if flex style is float.                                                                                                                                                   | ⚠️ Partial / Unverified | Kotlin view uses standard Yoga layout dimensions; float `flex` repro not specifically tested                                     |
| [#387](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/387) | Update README or react-native link                                                                                                                                                               | ✅ Solved               | README updated for modern autolinking (removes legacy `react-native link` / `BVLinearGradient` Pod instructions)                 |
| [#386](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/386) | Slow performance on IOS inside list                                                                                                                                                              | ✅ Solved               | iOS uses `CAGradientLayer` + `RecyclableView` + `useStableValue` (200-card `FlatList` demo included; visual check pending)       |
| [#383](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/383) | How to add complex mix/multi liner-gradient?                                                                                                                                                     | ➖ N/A / Out of Scope   | Usage question about stacking multiple CSS linear gradients                                                                      |
| [#374](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/374) | TouchableOpacity Using this method, you can click on the top half of the insensitive image and then click on the bottom half                                                                     | ➖ N/A / Out of Scope   | Usage question about `TouchableOpacity` layout                                                                                   |
| [#370](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/370) | pointerEvents="box-none" not working on Android                                                                                                                                                  | ⚠️ Partial / Unverified | `ViewProps` (including `pointerEvents`) forward directly to the outer `<View>`; Android repro not separately verified            |
| [#360](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/360) | Help clean up the README!                                                                                                                                                                        | ✅ Solved               | README rewritten cleanly from scratch with up-to-date docs                                                                       |
| [#352](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/352) | Undocumented dot release changed to Gradle 3.0                                                                                                                                                   | ➖ N/A / Out of Scope   | Historical v2.4.1 Gradle 3.0 release issue                                                                                       |
| [#345](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/345) | Gradient Y value not working anymore                                                                                                                                                             | ✅ Solved               | Both platforms use explicit `startPoint` / `endPoint` coordinates (Jest + screenshots; Kotlin unit tests not yet run)            |
| [#325](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/325) | When size too large gradient will not work in Android                                                                                                                                            | ⚠️ Partial / Unverified | Android draws directly with `LinearGradient` shader (no bitmap), but extreme ScrollView sizes not verified                       |
| [#319](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/319) | borderRadius Left or Right do not supported?                                                                                                                                                     | ✅ Solved               | Per-corner `borderTopLeft/RightRadius` and `borderBottomLeft/RightRadius` work on both Android and iOS                           |
| [#313](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/313) | Silent crash if colors length doesn't match locations length                                                                                                                                     | ✅ Solved               | JS slices `locations` to `colors.length`; native guards mismatched lengths without crashing                                      |
| [#312](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/312) | TypeError: In this environment the sources for assign MUST be an object                                                                                                                          | ➖ N/A / Out of Scope   | Legacy v2.4.0 / RN 0.55 JS `Object.assign` issue                                                                                 |
| [#300](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/300) | suggested rtl support                                                                                                                                                                            | ❌ Not Solved           | RTL `direction` prop is not implemented                                                                                          |
| [#290](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/290) | A problem occurred evaluating project ':react-native-linear-gradient'. > Invalid revision: <Your build tools version>                                                                            | ➖ N/A / Out of Scope   | Legacy 2018 Android buildToolsVersion Gradle issue                                                                               |
| [#288](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/288) | Unable to handle dynamic start & end values                                                                                                                                                      | ✅ Solved               | Dynamic `start`/`end` updates work via React state/props with batched native updates                                             |
| [#283](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/283) | locations prop not calculated correctly on android                                                                                                                                               | ⚠️ Partial / Unverified | Kotlin shader receives exact `locations` floats; original 2018 repro not separately verified                                     |
| [#268](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/268) | Publish to Maven                                                                                                                                                                                 | ❌ Not Solved           | Prebuilt Maven Central AAR publishing is not offered                                                                             |
| [#256](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/256) | Start / End points - Inconsistencies from Android to iOS                                                                                                                                         | ✅ Solved               | Both platforms use identical `Double`-precision math and defaults (`start: {0.5, 0}`, `end: {0.5, 1}`)                           |
| [#239](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/239) | Package compiled aar in NPM lib                                                                                                                                                                  | ❌ Not Solved           | Prebuilt Maven AAR is not bundled in the npm package                                                                             |
| [#200](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/200) | Gradient is not showing when used inside a Modal                                                                                                                                                 | ⚠️ Partial / Unverified | Not separately tested inside `<Modal>` on both platforms                                                                         |
| [#195](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/195) | "Children" of LinearGradient outside of view in iOS, but not Android                                                                                                                             | ✅ Solved               | iOS wraps `<NativeLinearGradient>` in `<View>` and renders children after it as siblings                                         |
| [#156](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/156) | RN 0.42 bug borderWidth and borderRadius                                                                                                                                                         | ✅ Solved               | Inset corner radii tested in Jest and verified on Android; iOS visual re-check pending after inner `overflow: "hidden"` fix      |
| [#154](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/154) | Border Radius on only one side does not work                                                                                                                                                     | ✅ Solved               | Single-side/asymmetric `borderRadius` via Android `Path.addRoundRect` and iOS inner `overflow: "hidden"` (iOS re-check pending)  |
| [#124](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/124) | Gradient is not working with the wix/navigation component                                                                                                                                        | ➖ N/A / Out of Scope   | Legacy 2016 `react-native-navigation` v1 Android issue                                                                           |
| [#102](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/102) | Gradient not working as expected                                                                                                                                                                 | ➖ N/A / Out of Scope   | Legacy 2016 RN 0.28 / Node 6 setup issue                                                                                         |
| [#97](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/97)   | Not working with perspective                                                                                                                                                                     | ➖ N/A / Out of Scope   | Legacy 2016 3D `perspective` z-index issue                                                                                       |
| [#96](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/96)   | Incorporating the Animated API to work with this?                                                                                                                                                | ⚠️ Partial / Unverified | Works with JS `Animated` (`AnimatedGradientTransition` in example); native driver / Reanimated not verified                      |
| [#95](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/95)   | type BVLinearGradient has a shadow set but cannot calculate shadow efficiently                                                                                                                   | ✅ Solved               | Outer `<View>` renders standard RN layer (legacy `BVLinearGradient` shadow warning removed)                                      |
| [#64](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/64)   | TouchableNativeFeedback not work                                                                                                                                                                 | ➖ N/A / Out of Scope   | Legacy 2016 Android 6.0 `TouchableNativeFeedback` issue                                                                          |
| [#56](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/56)   | Text gradient?                                                                                                                                                                                   | ❌ Not Solved           | Text gradient API is not implemented                                                                                             |

</details>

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
- **`borderRadius` and children:** Both Android and iOS wrap the native gradient inside a `<View>` so children always render cleanly above the gradient layer. Android subtracts per-axis `borderWidth` from corner radii for `Path.addRoundRect`; iOS mirrors sanitized corner radii with `overflow: 'hidden'` onto the **inner** gradient view so asymmetric corners preserve the outer border while keeping outer drop shadows unclipped. If clipping does not behave as expected with nested content, apply `overflow: 'hidden'` on the container style.

For general React Native issues, see the [React Native Troubleshooting docs](https://reactnative.dev/docs/troubleshooting).

## Contributing

Requires Node `>= 22.22.2` and Yarn. Available scripts:

| Script                | Description                                                                                   |
| --------------------- | --------------------------------------------------------------------------------------------- |
| `yarn nitrogen`       | Regenerate Nitro C++/Swift/Kotlin bindings from `src/LinearGradient.nitro.ts`                 |
| `yarn nitrogen:check` | Run `nitrogen` and fail if `nitrogen/generated` has uncommitted diffs                         |
| `yarn typecheck`      | Run TypeScript type-checking (`tsc --noEmit`)                                                 |
| `yarn build`          | Build CJS, ESM, and TypeScript declaration outputs into `lib/` via `react-native-builder-bob` |
| `yarn test`           | Run Jest tests                                                                                |
| `yarn lint`           | Lint the repository with ESLint                                                               |

Issues and pull requests are welcome at [github.com/singh29gurman/react-native-nitro-linear-gradient](https://github.com/singh29gurman/react-native-nitro-linear-gradient/issues).

## License and Attribution

This project is completely free and open source under the **MIT License** — see [LICENSE](./LICENSE). No additional copyright is claimed.

Original work: `Copyright (c) 2016 React Native Community`. Huge thanks to Brent Vatne, the React Native Community, and all contributors to [`react-native-linear-gradient`](https://github.com/react-native-linear-gradient/react-native-linear-gradient), on which this Nitro Modules upgrade is built.
