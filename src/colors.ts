import { processColor, type ColorValue } from 'react-native';

import type { DynamicColorSpec, GradientColor } from './LinearGradient.nitro';

const toUnsignedArgb = (value: number): number => {
  // eslint-disable-next-line no-bitwise
  return value >>> 0;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(item => typeof item === 'string');

const resolveDynamicComponent = (
  value: unknown,
  field: keyof DynamicColorSpec,
): number | undefined => {
  if (value === undefined || value === null) {
    return undefined;
  }

  // On iOS, processColor() already converted dynamic sub-colors into ARGB ints.
  // Passing a number back into processColor() would rotate its channels again.
  if (typeof value === 'number') {
    if (Number.isFinite(value)) {
      return toUnsignedArgb(value);
    }
    if (__DEV__) {
      console.warn(
        `LinearGradient: invalid numeric dynamic color '${field}' (${value}).`,
      );
    }
    return undefined;
  }

  const processed = processColor(value as ColorValue);
  if (typeof processed === 'number' && Number.isFinite(processed)) {
    return toUnsignedArgb(processed);
  }

  if (__DEV__) {
    console.warn(
      `LinearGradient: unsupported dynamic color '${field}' value. ` +
        'Expected a color resolving to a numeric ARGB value.',
    );
  }
  return undefined;
};

export const normalizeColor = (color: ColorValue): GradientColor => {
  const processed = processColor(color);

  if (typeof processed === 'number') {
    if (Number.isFinite(processed)) {
      return { argb: toUnsignedArgb(processed) };
    }
    if (__DEV__) {
      console.warn(`LinearGradient: invalid numeric color (${processed}).`);
    }
    return { argb: 0 };
  }

  if (isRecord(processed)) {
    if (isStringArray(processed.semantic)) {
      return { semantic: processed.semantic };
    }

    if (isStringArray(processed.resource_paths)) {
      return { resourcePaths: processed.resource_paths };
    }

    if (isRecord(processed.dynamic)) {
      const light = resolveDynamicComponent(processed.dynamic.light, 'light');
      const dark = resolveDynamicComponent(processed.dynamic.dark, 'dark');

      if (light === undefined || dark === undefined) {
        if (__DEV__) {
          console.warn(
            "LinearGradient: 'dynamic' color requires valid 'light' and 'dark' colors.",
          );
        }
        return { argb: 0 };
      }

      const dynamic: DynamicColorSpec = { light, dark };

      const highContrastLight = resolveDynamicComponent(
        processed.dynamic.highContrastLight,
        'highContrastLight',
      );
      if (highContrastLight !== undefined) {
        dynamic.highContrastLight = highContrastLight;
      }

      const highContrastDark = resolveDynamicComponent(
        processed.dynamic.highContrastDark,
        'highContrastDark',
      );
      if (highContrastDark !== undefined) {
        dynamic.highContrastDark = highContrastDark;
      }

      return { dynamic };
    }
  }

  if (__DEV__) {
    console.warn(
      `LinearGradient: unable to normalize color value (${String(color)}). ` +
        'Falling back to transparent.',
    );
  }
  return { argb: 0 };
};

export const normalizeColors = (
  colors: readonly ColorValue[],
): GradientColor[] => {
  if (!Array.isArray(colors)) {
    if (__DEV__) {
      console.error(
        "LinearGradient: 'colors' prop must be an array of color values. " +
          `Received: ${
            typeof colors === 'object' ? JSON.stringify(colors) : String(colors)
          } (${typeof colors})`,
      );
    }
    return [];
  }

  if (__DEV__ && colors.length < 2) {
    console.warn(
      "LinearGradient: 'colors' prop should contain at least 2 colors. " +
        `Received ${colors.length} color(s).`,
    );
  }

  return colors.map(normalizeColor);
};
