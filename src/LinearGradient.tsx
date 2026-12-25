import React, {
  forwardRef,
  useMemo,
  type ComponentRef,
  type ReactNode,
  type Ref,
} from 'react';
import {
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

const getAndroidBorderRadii = (
  style: StyleProp<ViewStyle>,
): number[] | undefined => {
  const flatStyle = StyleSheet.flatten(style);
  if (!flatStyle) {
    return undefined;
  }

  const baseRadius = sanitizeNonNegative(flatStyle.borderRadius, 0);
  const topLeft = sanitizeNonNegative(
    flatStyle.borderTopLeftRadius,
    baseRadius,
  );
  const topRight = sanitizeNonNegative(
    flatStyle.borderTopRightRadius,
    baseRadius,
  );
  const bottomRight = sanitizeNonNegative(
    flatStyle.borderBottomRightRadius,
    baseRadius,
  );
  const bottomLeft = sanitizeNonNegative(
    flatStyle.borderBottomLeftRadius,
    baseRadius,
  );

  const baseBorderWidth = sanitizeNonNegative(flatStyle.borderWidth, 0);
  const topWidth = sanitizeNonNegative(
    flatStyle.borderTopWidth,
    baseBorderWidth,
  );
  const rightWidth = sanitizeNonNegative(
    flatStyle.borderRightWidth,
    baseBorderWidth,
  );
  const bottomWidth = sanitizeNonNegative(
    flatStyle.borderBottomWidth,
    baseBorderWidth,
  );
  const leftWidth = sanitizeNonNegative(
    flatStyle.borderLeftWidth,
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
    const normalizedColors = useMemo(() => normalizeColors(colors), [colors]);

    const normalizedLocations = useMemo(() => {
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

    const borderRadii = useMemo(
      () =>
        Platform.OS === 'android' ? getAndroidBorderRadii(style) : undefined,
      [style],
    );

    const startPoint = convertPoint('start', start, DEFAULT_START);
    const endPoint = convertPoint('end', end, DEFAULT_END);
    const resolvedAngleCenter = convertPoint(
      'angleCenter',
      angleCenter,
      DEFAULT_ANGLE_CENTER,
    );

    // Android requires a View wrapper to support borderRadius and clipping
    // https://github.com/facebook/react-native/issues/3198
    if (Platform.OS === 'android') {
      return (
        <View ref={ref} {...otherProps} style={style}>
          <NativeLinearGradient
            style={StyleSheet.absoluteFill}
            colors={normalizedColors}
            locations={normalizedLocations}
            startPoint={startPoint}
            endPoint={endPoint}
            useAngle={useAngle}
            angleCenter={resolvedAngleCenter}
            angle={angle}
            borderRadii={borderRadii}
          />
          {children}
        </View>
      );
    }

    // iOS renders the native gradient directly.
    // Both View and NativeLinearGradient expose ReactNativeElement host refs.
    return (
      <NativeLinearGradient
        ref={ref as unknown as Ref<ComponentRef<typeof NativeLinearGradient>>}
        {...otherProps}
        style={style}
        colors={normalizedColors}
        locations={normalizedLocations}
        startPoint={startPoint}
        endPoint={endPoint}
        useAngle={useAngle}
        angleCenter={resolvedAngleCenter}
        angle={angle}
      >
        {children}
      </NativeLinearGradient>
    );
  },
);

LinearGradient.displayName = 'LinearGradient';

export default LinearGradient;
