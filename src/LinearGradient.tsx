import React, { forwardRef, useMemo, useRef, type ReactNode } from 'react';
import {
  I18nManager,
  Platform,
  StyleSheet,
  View,
  type ColorValue,
  type StyleProp,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import { getHostComponent, type ViewConfig } from 'react-native-nitro-modules';

import { normalizeColors } from './colors';
import type {
  DynamicColorSpec,
  GradientColor,
  LinearGradientViewMethods,
  LinearGradientViewProps,
  Point,
} from './LinearGradient.nitro';

export type { Point };

export interface LinearGradientProps extends ViewProps {
  /** Array of colors to display, e.g. `['red', '#fff']` or `['#f0f', '#0ff']` */
  colors: readonly ColorValue[];
  /** Start position of the gradient. Default: `{ x: 0.5, y: 0.0 }` (top center) */
  start?: Point;
  /** End position of the gradient. Default: `{ x: 0.5, y: 1.0 }` (bottom center) */
  end?: Point;
  /** Array of color stop positions (0 to 1), must match length of `colors` */
  locations?: readonly number[];
  /** Use `angle` and `angleCenter` instead of `start` and `end` */
  useAngle?: boolean;
  /** Center point for angle-based gradient. Default: `{ x: 0.5, y: 0.5 }` */
  angleCenter?: Point;
  /** Angle in degrees for gradient direction (requires `useAngle: true`) */
  angle?: number;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export const NITRO_LINEAR_GRADIENT_CONFIG: ViewConfig<
  LinearGradientViewProps & { hybridRef?: unknown }
> = {
  uiViewClassName: 'NitroLinearGradient',
  supportsRawText: false,
  bubblingEventTypes: {},
  directEventTypes: {},
  validAttributes: {
    colors: true,
    locations: true,
    startPoint: true,
    endPoint: true,
    useAngle: true,
    angleCenter: true,
    angle: true,
    borderRadii: true,
    hybridRef: true,
  },
};

const NativeLinearGradient = getHostComponent<
  LinearGradientViewProps,
  LinearGradientViewMethods
>('NitroLinearGradient', () => ({
  ...NITRO_LINEAR_GRADIENT_CONFIG,
  validAttributes: { ...NITRO_LINEAR_GRADIENT_CONFIG.validAttributes },
}));

const DEFAULT_START: Point = { x: 0.5, y: 0.0 };
const DEFAULT_END: Point = { x: 0.5, y: 1.0 };
const DEFAULT_ANGLE_CENTER: Point = { x: 0.5, y: 0.5 };
// Fabric serializes explicit `undefined` optional props as `null`, which Nitro's
// JSIConverter<std::optional<std::vector<double>>> rejects on Android/iOS.
// Passing a stable empty array avoids `null` and keeps ReactProp caching intact.
const EMPTY_NUMBERS: number[] = [];

const warnedTupleProps = new Set<string>();

const isPointTuple = (
  point: Point | readonly [number, number],
): point is readonly [number, number] => Array.isArray(point);

const convertPoint = (
  name: string,
  point: Point | readonly [number, number] | undefined,
  fallback: Point,
): Point => {
  if (point == null) {
    return fallback;
  }
  if (isPointTuple(point)) {
    if (__DEV__ && !warnedTupleProps.has(name)) {
      warnedTupleProps.add(name);
      console.warn(
        `LinearGradient '${name}' property should be an object with fields 'x' and 'y', ` +
          'Array type is deprecated.',
      );
    }
    return { x: point[0], y: point[1] };
  }
  return point;
};

const sanitizeNonNegative = (value: unknown, fallback: number): number => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value > 0 ? value : 0;
  }
  return fallback;
};

const pickFirstNonNegative = (
  values: readonly unknown[],
  fallback: number,
): number => {
  for (let i = 0; i < values.length; i += 1) {
    const value = values[i];
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value > 0 ? value : 0;
    }
  }
  return fallback;
};

const getResolvedBorderRadii = (
  style: StyleProp<ViewStyle>,
): number[] | undefined => {
  const flatStyle = StyleSheet.flatten(style);
  if (!flatStyle) {
    return undefined;
  }

  const isRtl =
    flatStyle.direction === 'rtl'
      ? true
      : flatStyle.direction === 'ltr'
        ? false
        : Boolean(I18nManager.isRTL);

  const baseRadius = sanitizeNonNegative(flatStyle.borderRadius, 0);
  // Matches React Native's BorderRadiusStyle / BorderInsets precedence (default swap in RTL).
  const topLeft = isRtl
    ? pickFirstNonNegative(
        [
          flatStyle.borderEndStartRadius,
          flatStyle.borderTopEndRadius,
          flatStyle.borderTopRightRadius,
        ],
        baseRadius,
      )
    : pickFirstNonNegative(
        [
          flatStyle.borderStartStartRadius,
          flatStyle.borderTopStartRadius,
          flatStyle.borderTopLeftRadius,
        ],
        baseRadius,
      );
  const topRight = isRtl
    ? pickFirstNonNegative(
        [
          flatStyle.borderStartStartRadius,
          flatStyle.borderTopStartRadius,
          flatStyle.borderTopLeftRadius,
        ],
        baseRadius,
      )
    : pickFirstNonNegative(
        [
          flatStyle.borderEndStartRadius,
          flatStyle.borderTopEndRadius,
          flatStyle.borderTopRightRadius,
        ],
        baseRadius,
      );
  const bottomRight = isRtl
    ? pickFirstNonNegative(
        [
          flatStyle.borderStartEndRadius,
          flatStyle.borderBottomStartRadius,
          flatStyle.borderBottomLeftRadius,
        ],
        baseRadius,
      )
    : pickFirstNonNegative(
        [
          flatStyle.borderEndEndRadius,
          flatStyle.borderBottomEndRadius,
          flatStyle.borderBottomRightRadius,
        ],
        baseRadius,
      );
  const bottomLeft = isRtl
    ? pickFirstNonNegative(
        [
          flatStyle.borderEndEndRadius,
          flatStyle.borderBottomEndRadius,
          flatStyle.borderBottomRightRadius,
        ],
        baseRadius,
      )
    : pickFirstNonNegative(
        [
          flatStyle.borderStartEndRadius,
          flatStyle.borderBottomStartRadius,
          flatStyle.borderBottomLeftRadius,
        ],
        baseRadius,
      );

  const baseBorderWidth = sanitizeNonNegative(flatStyle.borderWidth, 0);
  const topWidth = sanitizeNonNegative(
    flatStyle.borderTopWidth,
    baseBorderWidth,
  );
  const rightWidth = isRtl
    ? pickFirstNonNegative(
        [flatStyle.borderStartWidth, flatStyle.borderLeftWidth],
        baseBorderWidth,
      )
    : pickFirstNonNegative(
        [flatStyle.borderEndWidth, flatStyle.borderRightWidth],
        baseBorderWidth,
      );
  const bottomWidth = sanitizeNonNegative(
    flatStyle.borderBottomWidth,
    baseBorderWidth,
  );
  const leftWidth = isRtl
    ? pickFirstNonNegative(
        [flatStyle.borderEndWidth, flatStyle.borderRightWidth],
        baseBorderWidth,
      )
    : pickFirstNonNegative(
        [flatStyle.borderStartWidth, flatStyle.borderLeftWidth],
        baseBorderWidth,
      );

  // Format for Android's Path.addRoundRect():
  // [TLx, TLy, TRx, TRy, BRx, BRy, BLx, BLy]
  // Subtract per-axis border widths so inner corners stay tangent to the border box.
  const radii = [
    Math.max(0, topLeft - leftWidth),
    Math.max(0, topLeft - topWidth),
    Math.max(0, topRight - rightWidth),
    Math.max(0, topRight - topWidth),
    Math.max(0, bottomRight - rightWidth),
    Math.max(0, bottomRight - bottomWidth),
    Math.max(0, bottomLeft - leftWidth),
    Math.max(0, bottomLeft - bottomWidth),
  ];

  return radii.some(r => r > 0) ? radii : undefined;
};

const areNumbersEqual = (
  a: readonly number[] | undefined,
  b: readonly number[] | undefined,
): boolean => {
  if (a === b) {
    return true;
  }
  if (!a || !b || a.length !== b.length) {
    return false;
  }
  for (let i = 0; i < a.length; i += 1) {
    if (!Object.is(a[i], b[i])) {
      return false;
    }
  }
  return true;
};

const areStringsEqual = (
  a: readonly string[] | undefined,
  b: readonly string[] | undefined,
): boolean => {
  if (a === b) {
    return true;
  }
  if (!a || !b || a.length !== b.length) {
    return false;
  }
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) {
      return false;
    }
  }
  return true;
};

const areDynamicColorsEqual = (
  a: DynamicColorSpec | undefined,
  b: DynamicColorSpec | undefined,
): boolean => {
  if (a === b) {
    return true;
  }
  if (!a || !b) {
    return false;
  }
  return (
    Object.is(a.light, b.light) &&
    Object.is(a.dark, b.dark) &&
    Object.is(a.highContrastLight, b.highContrastLight) &&
    Object.is(a.highContrastDark, b.highContrastDark)
  );
};

const areGradientColorsEqual = (
  a: GradientColor[],
  b: GradientColor[],
): boolean => {
  if (a === b) {
    return true;
  }
  if (a.length !== b.length) {
    return false;
  }
  for (let i = 0; i < a.length; i += 1) {
    const ca = a[i];
    const cb = b[i];
    if (ca === cb) {
      continue;
    }
    if (
      !Object.is(ca.argb, cb.argb) ||
      !areStringsEqual(ca.semantic, cb.semantic) ||
      !areStringsEqual(ca.resourcePaths, cb.resourcePaths) ||
      !areDynamicColorsEqual(ca.dynamic, cb.dynamic)
    ) {
      return false;
    }
  }
  return true;
};

const useStableValue = <T,>(
  value: T,
  isEqual: (prev: T, next: T) => boolean,
): T => {
  const ref = useRef<T>(value);
  if (!isEqual(ref.current, value)) {
    ref.current = value;
  }
  return ref.current;
};

const getIosInnerBorderStyle = (
  radii: number[] | undefined,
): ViewStyle | undefined => {
  if (!radii) {
    return undefined;
  }
  return {
    borderTopLeftRadius: Math.min(radii[0], radii[1]),
    borderTopRightRadius: Math.min(radii[2], radii[3]),
    borderBottomRightRadius: Math.min(radii[4], radii[5]),
    borderBottomLeftRadius: Math.min(radii[6], radii[7]),
    overflow: 'hidden',
  };
};

export const LinearGradient = forwardRef<View, LinearGradientProps>(
  function LinearGradientImpl(
    {
      children,
      colors,
      end = DEFAULT_END,
      locations,
      useAngle = false,
      angleCenter = DEFAULT_ANGLE_CENTER,
      angle = 45,
      start = DEFAULT_START,
      style,
      ...otherProps
    },
    ref,
  ) {
    const rawNormalizedColors = useMemo(
      () => normalizeColors(colors),
      [colors],
    );
    const normalizedColors = useStableValue(
      rawNormalizedColors,
      areGradientColorsEqual,
    );

    const rawNormalizedLocations = useMemo(() => {
      if (!locations || !Array.isArray(colors)) {
        return undefined;
      }
      if (__DEV__ && colors.length !== locations.length) {
        console.warn(
          'LinearGradient colors and locations props should be arrays of the same length',
        );
      }
      return locations.slice(0, colors.length);
    }, [colors, locations]);
    const normalizedLocations = useStableValue(
      rawNormalizedLocations,
      areNumbersEqual,
    );

    const rawBorderRadii = useMemo(
      () => getResolvedBorderRadii(style),
      [style],
    );
    const borderRadii = useStableValue(rawBorderRadii, areNumbersEqual);
    const iosInnerBorderStyle = useMemo(
      () =>
        Platform.OS === 'ios' ? getIosInnerBorderStyle(borderRadii) : undefined,
      [borderRadii],
    );
    const iosGradientStyle = useMemo(
      () =>
        iosInnerBorderStyle
          ? [StyleSheet.absoluteFill, iosInnerBorderStyle]
          : StyleSheet.absoluteFill,
      [iosInnerBorderStyle],
    );

    const startPoint = convertPoint('start', start, DEFAULT_START);
    const endPoint = convertPoint('end', end, DEFAULT_END);
    const resolvedAngleCenter = convertPoint(
      'angleCenter',
      angleCenter,
      DEFAULT_ANGLE_CENTER,
    );

    // Wrap the Nitro host view in a standard View on both platforms:
    // - Android: supports asymmetric borderRadius clipping (facebook/react-native#3198).
    // - iOS: Nitro's RCTViewComponentView calls `[self setContentView:view]` after mounting
    //   children via `insertSubview:atIndex:`, which places children behind the opaque
    //   CAGradientLayer. Rendering children as siblings above the gradient guarantees
    //   proper z-ordering while preserving outer drop shadows unclipped.
    if (Platform.OS === 'android') {
      return (
        <View ref={ref} {...otherProps} style={style}>
          <NativeLinearGradient
            style={StyleSheet.absoluteFill}
            colors={normalizedColors}
            locations={normalizedLocations ?? EMPTY_NUMBERS}
            startPoint={startPoint}
            endPoint={endPoint}
            useAngle={useAngle}
            angleCenter={resolvedAngleCenter}
            angle={angle}
            borderRadii={borderRadii ?? EMPTY_NUMBERS}
          />
          {children}
        </View>
      );
    }

    return (
      <View ref={ref} {...otherProps} style={style}>
        <NativeLinearGradient
          style={iosGradientStyle}
          colors={normalizedColors}
          locations={normalizedLocations ?? EMPTY_NUMBERS}
          startPoint={startPoint}
          endPoint={endPoint}
          useAngle={useAngle}
          angleCenter={resolvedAngleCenter}
          angle={angle}
        />
        {children}
      </View>
    );
  },
);

LinearGradient.displayName = 'LinearGradient';

export default LinearGradient;
