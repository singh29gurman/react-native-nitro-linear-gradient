# ChangeLog

## [1.0.3](https://github.com/singh29gurman/react-native-nitro-linear-gradient/compare/v1.0.2...v1.0.3) (2027-01-02)


### Bug Fixes

* **android:** match CSS and iOS for locations outside [0, 1] ([527b496](https://github.com/singh29gurman/react-native-nitro-linear-gradient/commit/527b496677d87d8e7e557141223c47e9337ca5ac))
* **android:** support gradient locations outside [0, 1] ([dc47d4f](https://github.com/singh29gurman/react-native-nitro-linear-gradient/commit/dc47d4f32425c34c3de79743d8805cb6976a7caf))
* **ios:** map CAGradientLayer endpoints to pixel-space interpolation ([cca66ef](https://github.com/singh29gurman/react-native-nitro-linear-gradient/commit/cca66ef2bdc57180a041a5103197379150a3306c))
* **ios:** match Android pixel-space interpolation on non-square views ([fe5baba](https://github.com/singh29gurman/react-native-nitro-linear-gradient/commit/fe5baba27621e82fbc175aefa19f9facf58e60c5))

## [1.0.2](https://github.com/singh29gurman/react-native-nitro-linear-gradient/compare/v1.0.1...v1.0.2) (2027-01-02)


### Bug Fixes

* **android:** enable Paint.DITHER_FLAG to reduce gradient banding ([react-native-linear-gradient#433](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/433)) ([c9ae604](https://github.com/singh29gurman/react-native-nitro-linear-gradient/commit/c9ae604d57418b9b5178eb545123f99921a38a43))
* resolve logical border radii and border widths ([react-native-linear-gradient#579](https://github.com/react-native-linear-gradient/react-native-linear-gradient/issues/579)) ([e4d8f10](https://github.com/singh29gurman/react-native-nitro-linear-gradient/commit/e4d8f100e86ee56192d2b73826f7a16a42861e63))

## [1.0.1](https://github.com/singh29gurman/react-native-nitro-linear-gradient/compare/v1.0.0...v1.0.1) (2027-01-02)


### Bug Fixes

* keep HybridLinearGradientView internal for Xcode 16.4 C++ interop ([b6dd02f](https://github.com/singh29gurman/react-native-nitro-linear-gradient/commit/b6dd02fc15af549fc69b4a74be5ec0eb6bac2ea9))

## [1.0.0](https://github.com/singh29gurman/react-native-nitro-linear-gradient/compare/v1.0.0-beta.2...v1.0.0) (2026-12-27)


### Miscellaneous Chores

* graduate to stable 1.0.0 release config ([8e6c4fd](https://github.com/singh29gurman/react-native-nitro-linear-gradient/commit/8e6c4fd94cf8cf4d534dcfe20c254788e5c254b8))

## 1.0.0-beta.2 - 2026-12-27

### Fixed

- Qualified `abs()` as `Swift.abs()` in `ios/LinearGradientMath.swift` to fix compilation ambiguity with C++ `std_math_h` on Xcode 16.4 / iOS 18.5 SDK.
- Moved the 172-row upstream open issues table from `README.md` to `UPSTREAM_ISSUES.md` (linked from `README.md` with the summary table retained) so `README.md` stays well under npm's 64 KB truncation limit.
- Removed `fbactions/git-diff-check@v1` from `.github/workflows/ci.yml` because generated files under `nitrogen/generated/` contain trailing whitespace.

## 1.0.0-beta.1 - 2026-12-26

Community-maintained rewrite of `react-native-linear-gradient` powered by **Nitro Modules (`HybridView`)** under the existing MIT License (`Copyright (c) 2016 React Native Community`). Credits to Brent Vatne, React Native Community, and original `react-native-linear-gradient` contributors.

### Added / Changed

- Rewrote the library as a Nitro `HybridView` (`nitrogen@0.37.2`, `react-native-nitro-modules@0.37.2`) with generated C++/Swift/Kotlin bindings and autolinking (`NitroLinearGradient`).
- Reimplemented iOS in Swift using GPU-backed `CAGradientLayer` (`HybridLinearGradientView`, `LinearGradientLayerView`, `ColorResolver`, `LinearGradientMath`) with `CATransaction.setDisableActions(true)`, targeting iOS `15.1+`.
- Reimplemented Android in Kotlin with batched `LinearGradient` shader updates (`HybridLinearGradientView`, `LinearGradientView`, `ColorResolver`, `LinearGradientMath`) and CMake/Prefab C++20 autolinking (`minSdk 24+`).
- Added `RecyclableView` (`prepareForRecycle()`) support on both platforms.
- Exported both default and named `LinearGradient` exports plus `LinearGradientProps` and `Point` TypeScript types, built with `react-native-builder-bob@0.44.2` (CJS, ESM, `.d.ts`).
- Updated `README.md` with compatibility matrix, installation, examples, props reference, migration guide, Jest setup, troubleshooting, and development scripts.

### Fixed

- Added equality guards in Swift and Kotlin `HybridView` setters to eliminate redundant layer/shader redraws.
- Batched multi-prop updates through Nitro `beforeUpdate()` / `afterUpdate()` so the gradient updates once per commit.
- Fixed Android `locations` reset when cleared back to `undefined`/`null`, and passed a stable empty array (`[]`) for unset/cleared optional array props (`locations`, `borderRadii`) to avoid Fabric's `null` serialization rejecting Nitro's `std::optional<std::vector<double>>` converter.
- Wrapped the Nitro host view in `<View>` on iOS as well as Android so children render above `CAGradientLayer` instead of behind `RCTViewComponentView`'s `setContentView:` z-order, and enabled `overflow: 'hidden'` on the inner iOS gradient view so asymmetric `borderRadius` corners preserve outer borders while keeping outer drop shadows unclipped.
- Stabilized normalized `colors`, `locations`, `borderRadii`, and iOS inner border style references by value to keep Nitro's `ReactProp` cache warm on inline arrays/styles.
- Aligned non-finite (`NaN` / `±Infinity`) angle/point handling on iOS with Android by clearing the gradient (and prevented dark-mode trait refreshes from resurrecting cleared gradients).
- Guarded `org.jetbrains.kotlin.android` application in `android/build.gradle` for AGP 9 built-in Kotlin compatibility alongside AGP 8.
- Fixed iOS division-by-zero when `colors.length === 1` and prevented nil-color crashes by falling back to `.clear`.
- Fixed `DynamicColorIOS` handling in JS by avoiding double `processColor()` calls on already-converted numeric ARGB sub-colors, and added trait/configuration change observers for adaptive colors.
- Converted JS unsigned 32-bit ARGB numbers safely on Android (`argb.toLong().toInt()`) so alpha values `>= 0x80` are not clamped to `Int.MAX_VALUE`.
- Switched angle math to `Double` precision with cardinal-angle snapping (`1e-6` epsilon) on both platforms to avoid `tan()` asymptotes.
- Subtracted per-axis `borderWidth` values from corner radii on Android so inner rounded corners stay tangent to the border box.

### Breaking Changes

- Requires **React Native `>= 0.84.0`** (New Architecture / Fabric only) and **`react-native-nitro-modules >= 0.37.0`**.
- Drops support for **Old Architecture (Paper)**, **`tvOS`**, **Windows**, and **Web** (use `react-native-web-linear-gradient` for Web and `react-native-linear-gradient` for legacy/tvOS/Windows/Old Arch).
- Minimum platform versions: **iOS `15.1+`** and **Android `minSdk 24+`**.
- Removed `setNativeProps` (deprecated in Fabric).
- Deprecated `[x, y]` array points for `start`, `end`, and `angleCenter` now warn once per prop in `__DEV__` (same `__DEV__`-only behavior for `< 2` colors and mismatched `colors`/`locations` lengths).

## 2.8.3 - 2023-09-06

- Modernize BVLinearGradientLayer to use UIGraphicsImageRenderer

## 2.8.2 - 2023-08-07

- Remove compileOptions from build.gradle

## 2.8.1 - 2023-07-28

- Re-add missing generic type argument for Java 7

## 2.8.0 - 2023-07-23

- Update example to react-native 0.70.12
- Update react-native to 0.70.12
- Update mkdirp to 0.5.6
- Export LinearGradient as named export in index.js
- Upgrade ref registration to createRef
- Short circuit from CGContext if height/width are 0

## 2.7.3 - 2023-06-19

- Revert start/end point parameter type change (Android)

## 2.7.2 - 2023-06-15

- Fix missing types in package

## 2.7.1 - 2023-06-15

- Update Node test matrix on GitHub Actions
- Update react-native to 0.67.5
- Fix PBXGroup and remove tvOS references (pbxproj)
- Fix GitHub Actions version flow
- Fix whitespace errors
- Fix start/end point/position naming inconsistency

## 2.7.0 - 2023-06-15

- Update GitHub Actions
- Update react-native to 0.63.5
- Add PlatformColor support to Android
- Add style and children to Windows
- Update and sort package.json
- Update readme to display the correct values syntax
- Consolidate and update example projects

## 2.6.2 - 2022-07-03

- Relax peerDependencies restrictions

## 2.6.1 - 2022-07-01

- Allow react 17 as a peer dependency

## 2.6.0 - 2022-07-01

- Update react-native to 0.60.5
- podspec target ios 9.0
- Adjust AnimatedGradient path on README.md
- Update Android Gradle plugin to 3.5.1
- Update Android Gradle plugin to 3.5.2
- docs || RN ==> 0.60 support autolinking
- Correct structure for Android installation
- Update Android Gradle plugin to 3.5.3
- Add Troubleshooting section to README
- Add transparent color example to README
- Format README
- Update README.md
- Update React dependency in podspec
- Improve flow types
- Adds missing quotes in README
- Update broken links in README
- remove buildToolsVersion
- Re-implement Windows support using C++
- Adding mavenCentral() as jcenter() is shutting
- Enable basic GitHub Actions CI
- Apply default Android Studio formatter
- Fix useAngle logic to accurately render the angle
- Add current latest release (2.5.6) in changelog
- Update CI Node.js test matrix
- Add GitHub Actions publish workflow

## 2.5.6 - 2019-07-25

- Just a re-release, because 2.5.5 installation was broken because of an npm bug

## 2.5.5 - 2019-07-22

- Change Flow types to work with newer versions of Flow.

## 2.5.4 - 2019-03-18

- Fix flow definition for LinearGradient prop types
- Fix tvOS

## 2.5.3 - 2018-12-03

- Fix angled gradient on Android
- fix podspec
- Fixed tvOS Target Membership for BVLinearGradientLayer.m

## 2.5.2 - 2018-11-26

- Remove PropTypes + update Flow types

## 2.4.4 - 2018-11-16

- Added support for angled gradient (iOS and Android)

## 2.4.3 - 2018-10-30

- Rename start & end properties to fix conflict with RN 51
- Check for ext property on Android gradle module
- Setup dynamic version for Android SDK
- Bump Android build tools and SDK version
- Added TypeScript Typings
- Bump target sdk
- Use react native version that parent specifies
- fixed lint
- bump Android libs
